import{WORLD_LAND as e}from"./world-land-Y9qInxbP.js";import{t}from"./index-_BYgFjBP.js";var n=`#version 300 es
in vec2 p; out vec2 uv; void main(){ uv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`,r=`#version 300 es
precision highp float; in vec2 uv; out vec4 o; 
float hash(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
 return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
            mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z); }
float fbm(vec3 p){ float v = 0., a = .5; for(int i = 0; i < 6; i++){ v += a * noise(p); p = p * 2.03 + 7.1; a *= .5; } return v; }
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
}`,i=`#version 300 es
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
}`;function a(e,t){let r=e.createProgram();for(let[i,a]of[[e.VERTEX_SHADER,n],[e.FRAGMENT_SHADER,t]]){let t=e.createShader(i);if(e.shaderSource(t,a),e.compileShader(t),!e.getShaderParameter(t,e.COMPILE_STATUS))throw Error(e.getShaderInfoLog(t)||`shader`);e.attachShader(r,t)}if(e.bindAttribLocation(r,0,`p`),e.linkProgram(r),!e.getProgramParameter(r,e.LINK_STATUS))throw Error(e.getProgramInfoLog(r)||`link`);return r}var o=null;function s(t){if(o)return o;let n=(e,t)=>Object.assign(document.createElement(`canvas`),{width:e,height:t}),r=n(4096,2048),i=r.getContext(`2d`);i.fillStyle=`#000`,i.fillRect(0,0,4096,2048),i.scale(4.096,4.096),i.fillStyle=`#fff`;let a=new Path2D;for(let t of e)a.addPath(new Path2D(t));for(let e of[-1e3,0,1e3])i.setTransform(4.096,0,0,4.096,e*4.096,0),i.fill(a,`evenodd`);let s=n(2048,1024),c=s.getContext(`2d`);c.fillStyle=`#000`,c.fillRect(0,0,2048,1024),c.globalCompositeOperation=`lighter`;let l=7,u=()=>(l=l*16807%0x7fffffff)/0x7fffffff;for(let e of t){let t=(e.lon+180)/360*2048,n=(90-e.lat)/180*1024;for(let e=0;e<9;e++){let r=e?7:0,i=t+(u()-.5)*r*2,a=n+(u()-.5)*r,o=e?1+u()*1.4:3.4,s=c.createRadialGradient(i,a,0,i,a,o);s.addColorStop(0,e?`rgba(255,255,255,.5)`:`rgba(255,255,255,.85)`),s.addColorStop(1,`rgba(255,255,255,0)`),c.fillStyle=s,c.fillRect(i-o,a-o,o*2,o*2)}}return o={mask:r,lights:s}}function c(e,n){let o;try{if(o=e.getContext(`webgl2`,{alpha:!0,antialias:!1,premultipliedAlpha:!0,preserveDrawingBuffer:!1,powerPreference:`low-power`}),!o)return null;let c=o.createBuffer();o.bindBuffer(o.ARRAY_BUFFER,c),o.bufferData(o.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),o.STATIC_DRAW),o.enableVertexAttribArray(0),o.vertexAttribPointer(0,2,o.FLOAT,!1,0,0);let l=(e,t)=>{let n=o.createTexture();return o.activeTexture(o.TEXTURE0+e),o.bindTexture(o.TEXTURE_2D,n),t(),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_S,o.REPEAT),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_T,o.CLAMP_TO_EDGE),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MIN_FILTER,o.LINEAR_MIPMAP_LINEAR),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MAG_FILTER,o.LINEAR),n},u=s(n);o.pixelStorei(o.UNPACK_FLIP_Y_WEBGL,!0),l(0,()=>o.texImage2D(o.TEXTURE_2D,0,o.R8,o.RED,o.UNSIGNED_BYTE,u.mask)),o.generateMipmap(o.TEXTURE_2D),l(2,()=>o.texImage2D(o.TEXTURE_2D,0,o.R8,o.RED,o.UNSIGNED_BYTE,u.lights)),o.generateMipmap(o.TEXTURE_2D);let d=l(1,()=>o.texImage2D(o.TEXTURE_2D,0,o.RGBA8,2048,1024,0,o.RGBA,o.UNSIGNED_BYTE,null)),f=a(o,r),p=o.createFramebuffer();o.bindFramebuffer(o.FRAMEBUFFER,p),o.framebufferTexture2D(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.TEXTURE_2D,d,0),o.viewport(0,0,2048,1024),o.useProgram(f),o.drawArrays(o.TRIANGLES,0,3),o.bindFramebuffer(o.FRAMEBUFFER,null),o.deleteFramebuffer(p),o.deleteProgram(f),o.activeTexture(o.TEXTURE1),o.generateMipmap(o.TEXTURE_2D);let m=a(o,i),h=Object.fromEntries([`size`,`centre`,`radius`,`drift`,`right`,`up`,`fwd`,`sun`,`mask`,`surface`,`lights`].map(e=>[e,o.getUniformLocation(m,e)]));return o.useProgram(m),o.uniform1i(h.mask,0),o.uniform1i(h.surface,1),o.uniform1i(h.lights,2),{draw(n,r,i,a){let{width:s,height:c}=e;o.viewport(0,0,s,c),o.uniform2f(h.size,s,c),o.uniform2f(h.centre,n.cx,c-n.cy),o.uniform1f(h.radius,n.r),o.uniform1f(h.drift,a),o.uniform3fv(h.right,r.right),o.uniform3fv(h.up,r.up),o.uniform3fv(h.fwd,r.forward),o.uniform3fv(h.sun,t(i)),o.drawArrays(o.TRIANGLES,0,3)},dispose(){o.getExtension(`WEBGL_lose_context`)?.loseContext()}}}catch(e){return console.info(`3D globe unavailable:`,e.message),null}}export{c as createGlobeRenderer};