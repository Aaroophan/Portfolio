// Deliberately small SVG subset for image assets. Reject (do not execute or
// attempt to repair) anything outside inert geometry, text and local gradients.
const tags = new Set(['svg','g','path','rect','circle','ellipse','polygon','polyline','line','title','desc','defs','linearGradient','radialGradient','stop']);
const attributes = new Set(['xmlns','viewBox','width','height','x','y','x1','y1','x2','y2','cx','cy','r','rx','ry','fx','fy','d','points','transform','fill','fill-rule','fill-opacity','stroke','stroke-width','stroke-linecap','stroke-linejoin','stroke-miterlimit','stroke-dasharray','stroke-opacity','clip-rule','opacity','id','offset','stop-color','stop-opacity','gradientUnits','gradientTransform','spreadMethod','preserveAspectRatio','version','role','aria-hidden']);
const namePattern = /^[A-Za-z_][A-Za-z0-9_.:-]*$/;
export function sanitizeSvg(bytes) {
  let text = new TextDecoder('utf-8', {fatal:true}).decode(bytes).replace(/^\uFEFF/, '').trim();
  // No DTD, custom entities, processing instructions, scripts, CSS, external
  // references, foreignObject, image/use, namespaces or executable attributes.
  text = text.replace(/^<\?xml\s+version=["']1\.0["'](?:\s+encoding=["']UTF-8["'])?\s*\?>\s*/i,'');
  text = text.replace(/<!--[\s\S]*?-->/g,'');
  if (/<[!?]|&(?!(?:amp|lt|gt|quot|apos);)|[\x00-\x08\x0b\x0c\x0e-\x1f]/i.test(text)) throw new Error('SVG contains unsupported entities or markup');
  const stack=[]; let pos=0; let root=false; let out=''; const ids=new Set(); const localRefs=[];
  const token=/<\/?[A-Za-z][A-Za-z0-9]*(?:\s+(?:[^<>"']|"[^"<>]*"|'[^'<>]*')*)?\s*\/?>|[^<]+/gy;
  while(pos<text.length){
    token.lastIndex=pos; const match=token.exec(text); if(!match) throw new Error('Malformed SVG markup');
    const part=match[0]; pos=token.lastIndex;
    if(!part.startsWith('<')) { if(part.trim() && !['title','desc'].includes(stack.at(-1))) throw new Error('Unexpected SVG text'); out+=part; continue; }
    const closing=part.startsWith('</'); const single=part.endsWith('/>'); const tag=/^<\/?([A-Za-z][A-Za-z0-9]*)/.exec(part)?.[1];
    if(!tags.has(tag)) throw new Error(`Unsupported SVG element: ${tag}`);
    if(closing){ if(part!==`</${tag}>` || stack.pop()!==tag) throw new Error('Malformed SVG element nesting'); out+=part; continue; }
    if(!root){ if(tag!=='svg') throw new Error('Expected SVG root'); root=true; } else if(!stack.length || tag==='svg') throw new Error('Unexpected nested or extra SVG root');
    const body=part.slice(tag.length+1,single?-2:-1); const seen=new Set(); let attrPos=0; const attr=/\s+([A-Za-z_][A-Za-z0-9_.:-]*)\s*=\s*(?:"([^"<>]*)"|'([^'<>]*)')/gy;
    while(attrPos<body.length){
      if(!body.slice(attrPos).trim()) break;
      attr.lastIndex=attrPos; const m=attr.exec(body); if(!m) throw new Error('Malformed SVG attribute'); attrPos=attr.lastIndex;
      const name=m[1], value=m[2]??m[3];
      if(!attributes.has(name)||seen.has(name)||value.includes('&')||/\b(?:https?|data|javascript):|\\|[\x00-\x1f]/i.test(value)&&name!=='xmlns') throw new Error(`Unsafe SVG attribute: ${name}`);
      seen.add(name);
      if(name==='xmlns' && (tag!=='svg'||value!=='http://www.w3.org/2000/svg')) throw new Error('Unsupported SVG namespace');
      if(name==='id'){if(!namePattern.test(value)||ids.has(value)) throw new Error('Invalid SVG ID'); ids.add(value);}
      if(/url\s*\(/i.test(value)){const ref=/^url\(#([A-Za-z_][A-Za-z0-9_.:-]*)\)$/.exec(value);if(!['fill','stroke'].includes(name)||!ref) throw new Error('External SVG reference');localRefs.push(ref[1]);}
    }
    if(tag==='svg'&&!seen.has('xmlns')) out+=part.replace(/^<svg/, '<svg xmlns="http://www.w3.org/2000/svg"'); else out+=part;
    if(!single){if(stack.length>=32) throw new Error('SVG too deeply nested'); stack.push(tag);}
  }
  if(!root||stack.length||localRefs.some(id=>!ids.has(id))) throw new Error('Invalid SVG document or unresolved gradient');
  return Buffer.from(out,'utf8');
}
