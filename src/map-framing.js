// `aspect` is the width/height of the element the map is drawn in, so the regional view is never stretched.
export function frameNetwork(airports,origin,global=false,aspect=2){
 const raw=a=>{let x=(a.lon+180)/360*1000;const anchor=(origin.lon+180)/360*1000;if(!global){while(x-anchor>500)x-=1000;while(x-anchor< -500)x+=1000;}return {x,y:(90-a.lat)/180*500};},points=airports.map(raw);
 let box={x:0,y:0,w:1000,h:500};
 if(!global){const xs=points.map(p=>p.x),ys=points.map(p=>p.y),cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2,h=Math.min(500,Math.max(70,Math.max(...ys)-Math.min(...ys)+40,(Math.max(...xs)-Math.min(...xs)+70)/aspect));box={x:cx-h*aspect/2,y:Math.max(0,Math.min(500-h,cy-h/2)),w:h*aspect,h};}
 return {box,raw,point:a=>{const p=raw(a);return {x:(p.x-box.x)/box.w*100,y:(p.y-box.y)/box.h*100};}};
}

/**
 * Grows a map box so that it lands inside the part of the element that panels leave free, at one uniform scale.
 * The result covers the whole element, so the sea runs edge to edge behind the panels.
 * @param {{x:number,y:number,w:number,h:number}} box
 * @param {{w:number,h:number}} size element size in pixels
 * @param {{top?:number,right?:number,bottom?:number,left?:number}} inset pixels covered on each side
 */
export function fitBox(box,size,{top=0,right=0,bottom=0,left=0}={}){
 const vw=Math.max(80,size.w-left-right),vh=Math.max(80,size.h-top-bottom),scale=Math.max(box.w/vw,box.h/vh);
 return {x:box.x+box.w/2-(left+vw/2)*scale,y:box.y+box.h/2-(top+vh/2)*scale,w:size.w*scale,h:size.h*scale};
}
