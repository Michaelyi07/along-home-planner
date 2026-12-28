// Drawing primitives for the fictional district and its residential elevations
function portrait(id){
 const n=id.charCodeAt(0)-65,paint=['#dfa37b','#dbe3da','#e8c698','#b7bfc5','#ebb98b','#9cbbbf'][n];
 let s='<rect width="100" height="96" fill="#bfdee5"/><circle cx="78" cy="16" r="10" fill="#fff6cf"/><path fill="#8fae9d" d="M0 55Q50 25 100 65V96H0"/>';
 for(let i=0;i<3;i++){
  let x=i*34-5,y=12+((i+n)*17%36);
  s+='<g transform="translate('+x+' '+y+')"><path fill="#69818a" d="M0 0L10 -6V80H0"/><rect width="33" height="86" x="10" y="-6" fill="'+paint+'"/>';
  for(let j=0;j<7;j++)s+='<g transform="translate(11 '+j*12+')"><path stroke="#345462" stroke-width="7" d="M4 -2v6M15 -2v6M25 -2v6"/><rect y="4" width="32" height="2" fill="#fff6e1"/></g>';
  s+='</g>';
 }
 for(let i=0;i<13;i++)s+='<circle fill="'+['#326d55','#5f945c','#92ad6b'][i%3]+'" r="14" cx="'+(i*9)+'" cy="'+(96-Math.abs(i-6)*3)+'"/>';
 return '<svg class="pic" viewBox="0 0 100 96" aria-hidden="true">'+s+'</svg>';
}
function district(){
 let k=7403;
 const rnd=()=> (k=k*16807%2147483647)/2147483647;
 let s='<rect width="600" height="510" fill="#eae9df"/><g transform="rotate(-14 300 255)">';
 for(let x=-145;x<760;x+=103)for(let y=-160;y<700;y+=78){
  s+='<rect x="'+x+'" y="'+y+'" width="97" height="72" rx="6" fill="#f6f4ed"/>';
  for(let j=0;j<8;j++)s+='<rect width="'+(11+rnd()*9)+'" height="'+(14+rnd()*11)+'" x="'+(x+6+22*(j%4))+'" y="'+(y+7+31*Math.floor(j/4))+'" rx="2" fill="#e0e0d5"/>';
 }
 s+='</g><path d="M-20 83 Q200 212 311 44T660 240M-5 350Q174 263 310 305T640 373M110 -30L272 530" fill="none" stroke="#fff" stroke-width="15"/>';
 for(let [x,y,r] of [[70,40,95],[465,410,90],[330,132,60],[58,397,78]]){
  s+='<g transform="translate('+x+' '+y+')"><ellipse rx="'+r+'" ry="'+r*.67+'" fill="#c7dfb9"/>';
  for(let j=0;j<36;j++)s+='<circle r="'+(4+rnd()*6)+'" cx="'+(rnd()-.5)*r*1.6+'" cy="'+(rnd()-.5)*r+'" fill="'+(j%2?'#acce9e':'#96c398')+'"/>';
  s+='</g>';
 }
 const river='M385 -20Q445 96 337 195T238 339Q268 436 142 530';
 s+='<path d="'+river+'" fill="none" stroke="#b6d7c4" stroke-width="68"/><path d="'+river+'" fill="none" stroke="#9ed6e2" stroke-width="50"/><path d="'+river+'" fill="none" stroke="#c3e8ed" stroke-width="2" stroke-dasharray="16 12"/>';
 for(let d of ['M346 80L459 100','M238 194L333 255','M210 380L293 406'])s+='<path d="'+d+'" stroke="#c9cabe" stroke-width="16"/><path d="'+d+'" stroke="white" stroke-width="12"/>';
 return s+'<g font-size="17" font-weight="bold" fill="#60806e" text-anchor="middle"><text x="83" y="55">西庭公园</text><text x="475" y="458">南岸绿地</text><text x="356" y="160" fill="#437e94" transform="rotate(-52 356 160)">晴 川 河</text></g><g transform="translate(562 42)"><circle r="24" fill="white"/><path d="M0 -16L10 13L0 6L-10 13Z" fill="#23494b"/></g>';
}
const base=district();
function chart(rows,active){
 let lines='',pins='',badges='';
 const taken=rows.map(r=>[r.x,r.y-20,105,66]);
 function place(x,y){
  for(let r=0;r<390;r+=12)for(let a=0;a<6.28;a+=Math.PI/8){
   const u=x+Math.cos(a)*r,v=y+Math.sin(a)*r;
   if(u<48||u>552||v<20||v>488||taken.some(([cx,cy,w,h])=>Math.abs(cx-u)<w&&Math.abs(cy-v)<h))continue;
   taken.push([u,v,88,35]);return [u,v];
  }
  return [x,y];
 }
 rows.forEach((r,i)=>{
  const {x,y,id,name}=r;
  if(i){
   const a=rows[i-1],c=r.issues.length?'#dc6637':'#138875',mx=(a.x+x)/2,my=(a.y+y)/2;
   const [u,v]=place(mx,my);
   let d='M'+a.x+' '+a.y+' L'+u+' '+v+' L'+x+' '+y;
   lines+='<path d="'+d+'" stroke="white" stroke-width="12"/><path d="'+d+'" stroke="'+c+'" stroke-width="7"/>';
   badges+='<g transform="translate('+u+' '+v+')"><rect x="-40" y="-15" rx="14" width="80" height="30" fill="'+c+'"/><text y="5" font-size="15" fill="white">'+r.leg+' 分钟</text><path d="M-4 -6L3 0L-4 6" stroke="white" stroke-width="2.5" fill="none" transform="translate('+((x-u)*.60)+' '+((y-v)*.60)+') rotate('+(Math.atan2(y-v,x-u)*180/Math.PI)+')"/></g>';
  }
  pins+='<g role="button" aria-label="'+(i+1)+' '+name+'" data-pin="'+id+'" tabindex="0" transform="translate('+x+' '+y+')"><circle r="32" fill="#157e6733"/><rect x="-60" y="-64" width="120" height="36" fill="white" rx="10" filter="url(#shade)"/><text font-size="18" y="-40" fill="#173b40">'+name+'</text><circle r="21" fill="'+(active===id?'#148b72':'#143e40')+'" stroke="#fff" stroke-width="4"/><text font-size="21" y="7" fill="white">'+(i+1)+'</text></g>';
 });
 return '<svg viewBox="0 0 600 510" aria-label="看房路线示意图"><defs><filter id="shade" x="-30%" width="160%" y="-50%" height="210%"><feDropShadow dx="0" dy="3" stdDeviation="4" flood-opacity=".14"/></filter></defs>'+base+'<g fill="none" stroke-linecap="round" stroke-linejoin="round">'+lines+'</g><g text-anchor="middle" font-weight="bold">'+badges+pins+'</g></svg>';
}
