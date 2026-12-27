// WebGL2 earth: one full-canvas quad and an analytic sphere, so there is no mesh and no 3D library.
// The surface is baked once from the same Natural Earth outline as the flat map; each frame is a handful of texture reads.
import {WORLD_LAND} from './data/world-land.js';
import {toVector} from './globe-math.js';

const QUAD = `#version 300 es
in vec2 p; out vec2 uv; void main(){ uv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;

const NOISE = `
float hash(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
 return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
            mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z); }
float fbm(vec3 p){ float v = 0., a = .5; for(int i = 0; i < 6; i++){ v += a * noise(p); p = p * 2.03 + 7.1; a *= .5; } return v; }`;

// rgb: land colour by latitude, dryness and relief. a: cloud cover.
const BAKE = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; ${NOISE}
vec3 at(vec2 q){ float lon = (q.x * 2. - 1.) * 3.14159265, lat = (q.y - .5) * 3.14159265; return vec3(cos(lat) * sin(lon), sin(lat), cos(lat) * cos(lon)); }
void main(){
 vec3 w = at(uv); float lat = abs(asin(w.y)) * 57.2958;
 float dry = fbm(w * 3.1 + 4.), rough = fbm(w * 17.), slope = fbm(at(uv + vec2(.0016, .0011)) * 17.) - rough;
 float desert = smoothstep(9., 20., lat) * (1. - smoothstep(31., 43., lat)) * smoothstep(.36, .56, dry);
 vec3 land = mix(vec3(.13,.36,.22), vec3(.29,.46,.25), smoothstep(.3, .65, dry));
 land = mix(land, vec3(.78,.65,.43), desert);
 land = mix(land, vec3(.40,.45,.33), smoothstep(48., 62., lat));
 land = mix(land, vec3(.93,.96,.99), smoothstep(64., 73., lat + rough * 9. - 4.));
 land *= .86 + rough * .32; land += slope * 1.5;
 float c = fbm(w * vec3(2.6, 5.2, 2.6) + fbm(w * 4.2) * 1.5);
 o = vec4(land, smoothstep(.5, .78, c));
}`;

const EARTH = `#version 300 es
precision highp float; in vec2 uv; out vec4 o;
uniform vec2 size, centre; uniform float radius, drift; uniform vec3 right, up, fwd, sun; uniform sampler2D mask, surface, lights;
// Longitude wraps at the antimeridian; pick the parameterisation with the smaller derivative so no mip seam shows.
vec2 wrap(vec2 q){ float a = fract(q.x), b = fract(q.x + .5) - .5; return vec2(fwidth(a) <= fwidth(b) + 1e-6 ? a : b, q.y); }
void main(){
 vec2 px = uv * size, p = (px - centre) / radius; float r = length(p), edge = 1.5 / radius;
 float z = sqrt(max(0., 1. - r * r));
 vec3 w = p.x * right + p.y * up + z * fwd;
 vec3 lit = normalize(p.x * right + p.y * up + max(z, .05) * fwd);
 float light = dot(lit, sun), day = smoothstep(-.12, .22, light);
 vec2 q = wrap(vec2(atan(w.x, w.z) / 6.2831853 + .5, asin(clamp(w.y, -1., 1.)) / 3.14159265 + .5));
 float m = texture(mask, q).r, coast = textureLod(mask, q, 5.5).r, land = smoothstep(.42, .58, m);
 vec4 s = texture(surface, q);
 vec3 sea = mix(vec3(.02,.13,.33), vec3(.07,.42,.62), smoothstep(0., .55, coast));
 vec3 half_ = normalize(sun + fwd); float glint = pow(max(dot(w, half_), 0.), 60.) * .55;
 vec3 base = mix(sea + glint * vec3(1.,.9,.72), s.rgb, land);
 float cloud = texture(surface, wrap(q + vec2(drift, 0.))).a;
 base = mix(base, vec3(1.), cloud * .62);
 vec3 dayColour = base * (.34 + .86 * clamp(light * 1.15 + .12, 0., 1.));
 vec3 dusk = vec3(1.,.45,.18) * smoothstep(.2, 0., abs(light - .03)) * .16;
 float glow = texture(lights, q).r;
 vec3 nightColour = mix(vec3(.012,.03,.075), vec3(.035,.06,.115), land) + cloud * .018 + vec3(1.,.74,.38) * glow * 1.25 * (1. - cloud * .6);
 vec3 c = mix(nightColour, dayColour, day) + dusk;
 float rim = pow(1. - z, 2.6), lean = .22 + .95 * smoothstep(-.35, .45, light);
 c = mix(c, vec3(.36,.68,1.), rim * .74 * lean);
 float disc = 1. - smoothstep(1. - edge, 1. + edge, r);
 float halo = exp(-max(r - 1., 0.) * 17.) * .62 * lean;
 vec3 haze = mix(vec3(1.,.55,.3), vec3(.32,.62,1.), smoothstep(-.1, .32, light)) * halo;
 float grain = (fract(sin(dot(px, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 255.;
 o = vec4(mix(haze, c, disc) + grain, mix(halo, 1., disc));
}`;

function program(gl, fragment) {
  const p = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, QUAD], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader) || 'shader');
    gl.attachShader(p, shader);
  }
  gl.bindAttribLocation(p, 0, 'p');
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p) || 'link');
  return p;
}

// Both source images are painted once and shared by every globe in the session.
let sources = null;
function paintSources(cities) {
  if (sources) return sources;
  const canvas = (w, h) => Object.assign(document.createElement('canvas'), {width: w, height: h});
  const mask = canvas(4096, 2048), m = mask.getContext('2d');
  m.fillStyle = '#000';
  m.fillRect(0, 0, 4096, 2048);
  m.scale(4.096, 4.096);
  m.fillStyle = '#fff';
  const land = new Path2D();
  for (const d of WORLD_LAND) land.addPath(new Path2D(d));
  // Outlines that cross the antimeridian run past the edge, so paint the neighbouring copies too.
  for (const shift of [-1000, 0, 1000]) {
    m.setTransform(4.096, 0, 0, 4.096, shift * 4.096, 0);
    m.fill(land, 'evenodd');
  }
  const lights = canvas(2048, 1024), l = lights.getContext('2d');
  l.fillStyle = '#000';
  l.fillRect(0, 0, 2048, 1024);
  l.globalCompositeOperation = 'lighter';
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const city of cities) {
    const x = (city.lon + 180) / 360 * 2048, y = (90 - city.lat) / 180 * 1024;
    // A bright core plus scattered suburbs reads as a metropolitan area rather than a dot.
    for (let i = 0; i < 9; i++) {
      const spread = i ? 7 : 0, cx = x + (random() - .5) * spread * 2, cy = y + (random() - .5) * spread, r = i ? 1 + random() * 1.4 : 3.4;
      const g = l.createRadialGradient(cx, cy, 0, cx, cy, r);
      g.addColorStop(0, i ? 'rgba(255,255,255,.5)' : 'rgba(255,255,255,.85)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      l.fillStyle = g;
      l.fillRect(cx - r, cy - r, r * 2, r * 2);
    }
  }
  sources = {mask, lights};
  return sources;
}

/** Returns null when WebGL2 is missing or fails, so callers can fall back to the flat map. */
export function createGlobeRenderer(canvas, cities) {
  let gl;
  try {
    gl = canvas.getContext('webgl2', {alpha: true, antialias: false, premultipliedAlpha: true, preserveDrawingBuffer: false, powerPreference: 'low-power'});
    if (!gl) return null;
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const texture = (unit, upload) => {
      const t = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, t);
      upload();
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      return t;
    };
    const images = paintSources(cities);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    texture(0, () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, images.mask));
    gl.generateMipmap(gl.TEXTURE_2D);
    texture(2, () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, images.lights));
    gl.generateMipmap(gl.TEXTURE_2D);
    const baked = texture(1, () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 2048, 1024, 0, gl.RGBA, gl.UNSIGNED_BYTE, null));
    const bake = program(gl, BAKE), target = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, target);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, baked, 0);
    gl.viewport(0, 0, 2048, 1024);
    gl.useProgram(bake);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.deleteFramebuffer(target);
    gl.deleteProgram(bake);
    gl.activeTexture(gl.TEXTURE1);
    gl.generateMipmap(gl.TEXTURE_2D);
    const earth = program(gl, EARTH), at = Object.fromEntries(['size', 'centre', 'radius', 'drift', 'right', 'up', 'fwd', 'sun', 'mask', 'surface', 'lights'].map(n => [n, gl.getUniformLocation(earth, n)]));
    gl.useProgram(earth);
    gl.uniform1i(at.mask, 0);
    gl.uniform1i(at.surface, 1);
    gl.uniform1i(at.lights, 2);
    return {
      /** `view` is in canvas pixels with y down; `sun` is the sub-solar point. */
      draw(view, basis, sun, drift) {
        const {width, height} = canvas;
        gl.viewport(0, 0, width, height);
        gl.uniform2f(at.size, width, height);
        gl.uniform2f(at.centre, view.cx, height - view.cy);
        gl.uniform1f(at.radius, view.r);
        gl.uniform1f(at.drift, drift);
        gl.uniform3fv(at.right, basis.right);
        gl.uniform3fv(at.up, basis.up);
        gl.uniform3fv(at.fwd, basis.forward);
        gl.uniform3fv(at.sun, toVector(sun));
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      },
      dispose() {
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      },
    };
  } catch (error) {
    console.info('3D globe unavailable:', error.message);
    return null;
  }
}
