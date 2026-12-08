import sharp from 'sharp';
import { icoDimensions } from './media-files.mjs';

/** Support common PNG-embedded ICOs and 32-bit uncompressed Windows icons.
 * Refuse unsupported encodings; the unchanged ICO remains a valid fallback.
 */
export async function decodeIco(bytes) {
  icoDimensions(bytes); // validates directory bounds
  const entries = [];
  for (let i=0;i<bytes.readUInt16LE(4);i++) {
    const pos=6+16*i, width=bytes[pos]||256, height=bytes[pos+1]||256, len=bytes.readUInt32LE(pos+8), offset=bytes.readUInt32LE(pos+12);
    entries.push({width,height,data:bytes.subarray(offset,offset+len)});
  }
  entries.sort((a,b)=>b.width*b.height-a.width*a.height);
  for (const {width,height,data} of entries) {
    if (data.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))) return sharp(data).png().toBuffer();
    if(data.length<40)continue;
    const header=data.readUInt32LE(0), dibWidth=data.readInt32LE(4), dibHeight=data.readInt32LE(8);
    if(header!==40||dibWidth!==width||Math.abs(dibHeight)!==height*2||data.readUInt16LE(12)!==1||data.readUInt16LE(14)!==32||data.readUInt32LE(16)!==0||data.length<header+width*height*4)continue;
    const rgba=Buffer.alloc(width*height*4); let alphaPresent=false;
    const maskOffset=header+width*height*4, maskStride=Math.ceil(width/32)*4;
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){
      const sourceRow=dibHeight>0?height-1-y:y;
      const from=header+4*(sourceRow*width+x), to=4*(y*width+x);
      rgba[to]=data[from+2];rgba[to+1]=data[from+1];rgba[to+2]=data[from];rgba[to+3]=data[from+3];
      alphaPresent ||= rgba[to+3]!==0;
    }
    if(!alphaPresent)for(let y=0;y<height;y++)for(let x=0;x<width;x++){
      const row=dibHeight>0?height-1-y:y, maskByte=data[maskOffset+row*maskStride+Math.floor(x/8)]??0;
      rgba[4*(y*width+x)+3]=maskByte&(0x80>>(x%8))?0:255;
    }
    return sharp(rgba,{raw:{width,height,channels:4}}).png().toBuffer();
  }
  return undefined;
}
