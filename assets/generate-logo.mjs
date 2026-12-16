// Original geometric logo, rendered from local primitives without external assets.
import fs from "node:fs";
import { deflateSync } from "node:zlib";
const size=256, scale=4, width=size*scale;
const high=new Uint8Array(width*width*4);
const rgb=s=>[0,2,4].map(i=>parseInt(s.slice(i,i+2),16));
function inside(x,y,l,t,w,h,r){
  const cx=Math.max(l+r,Math.min(l+w-r,x)),cy=Math.max(t+r,Math.min(t+h-r,y));
  return (x-cx)**2+(y-cy)**2<=r*r;
}
function capsule(x,y,x1,y1,x2,y2,r){
  const dx=x2-x1,dy=y2-y1,t=Math.max(0,Math.min(1,((x-x1)*dx+(y-y1)*dy)/(dx*dx+dy*dy)));
  return (x-x1-t*dx)**2+(y-y1-t*dy)**2<=r*r;
}
const top=rgb("2b528b"),bottom=rgb("1a3050"),tab=rgb("8bb9ff"),folder=rgb("e6f1ff"),ink=rgb("2459ba"),dot=rgb("4ddbaf");
const edgeTop=rgb("5276a6"),edgeBottom=rgb("3c567c");
const mix=(a,b,t)=>a.map((v,k)=>Math.round(v+(b[k]-v)*t));
for(let j=0;j<width;j++)for(let i=0;i<width;i++){
  const x=(i+.5)/scale,y=(j+.5)/scale;
  let color;
  // A restrained inset rim keeps the original silhouette legible on dark surfaces.
  if(inside(x,y,10,10,236,236,48)){
    const t=(x+y)/512;
    color=inside(x,y,14,14,228,228,44)?mix(top,bottom,t):mix(edgeTop,edgeBottom,t);
  }
  if(inside(x,y,45,66,83,45,13))color=tab;
  if(inside(x,y,43,88,170,108,19))color=folder;
  if(capsule(x,y,84,118,111,142,8)||capsule(x,y,111,142,84,166,8)||capsule(x,y,130,165,171,165,8))color=ink;
  // Status light sits close to the folder window, without touching its outline.
  if((x-198)**2+(y-70)**2<=13**2)color=dot;
  if(color){const p=(j*width+i)*4;high.set([...color,255],p);}
}
const raw=Buffer.alloc(size*(1+size*4));
for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  let a=0,r=0,g=0,b=0;
  for(let dy=0;dy<scale;dy++)for(let dx=0;dx<scale;dx++){
    const i=((y*scale+dy)*width+x*scale+dx)*4;const alpha=high[i+3];
    a+=alpha;r+=high[i]*alpha;g+=high[i+1]*alpha;b+=high[i+2]*alpha;
  }
  const p=y*(1+size*4)+1+x*4;
  if(a){raw[p]=Math.round(r/a);raw[p+1]=Math.round(g/a);raw[p+2]=Math.round(b/a);raw[p+3]=Math.round(a/(scale*scale));}
}
function crc32(buf){let crc=0xffffffff;for(const value of buf){crc^=value;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);}return (crc^0xffffffff)>>>0;}
function chunk(type,data){const content=Buffer.concat([Buffer.from(type),data]),len=Buffer.alloc(4),crc=Buffer.alloc(4);len.writeUInt32BE(data.length);crc.writeUInt32BE(crc32(content));return Buffer.concat([len,content,crc]);}
const ihdr=Buffer.alloc(13);ihdr.writeUInt32BE(size,0);ihdr.writeUInt32BE(size,4);ihdr[8]=8;ihdr[9]=6;
const png=Buffer.concat([Buffer.from("89504e470d0a1a0a","hex"),chunk("IHDR",ihdr),chunk("IDAT",deflateSync(raw,{level:9})),chunk("IEND",Buffer.alloc(0))]);
fs.writeFileSync(new URL("./logo.png",import.meta.url),png);
console.log("Original logo generated: "+size+"x"+size+", "+png.length+" bytes");
