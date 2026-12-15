/* Offline biblical atlas renderer. Geography: simplified modern GSHHG shoreline outlines.
   Route lines represent the order of selected stops only, not surveyed ancient paths. */
window.CPAtlas=(()=>{
 const geo=window.CP_ATLAS_GEO;
 const positions={
 paul1:[[379,218,"start"],[255,285,"start"],[138,351,"end"],[53,164,"end"],[93,52,"middle"],[182,103,"start"],[134,162,"end"],[229,171,"start"]],
 paul2:[[430,325,"end"],[328,221,"end"],[181,154,"start"],[128,87,"middle"],[12,96,"start"],[13,167,"start"],[110,258,"start"],[18,258,"start"]],
 paul3:[[426,207,"end"],[165,155,"end"],[103,29,"middle"],[174,88,"start"],[161,207,"end"],[396,320,"end"],[385,365,"end"],[394,404,"end"]],
 galilee:[[154,287,"end"],[177,211,"end"],[333,141,"start"],[347,230,"start"]],
 exodus:[[110,183,"middle"],[268,342,"middle"],[420,107,"middle"],[379,46,"end"]]
 };
 const names={
 paul1:[["Antiochia"],["Salamina"],["Pafos"],["Perga"],["Pisidská","Antiochia"],["Ikonium"],["Lystra"],["Derbe"]],
 paul2:[["Antiochia"],["Lystra"],["Troada"],["Filipy"],["Tesalonika"],["Bereja"],["Atény"],["Korint"]],
 paul3:[["Antiochia"],["Efez"],["Filipy"],["Troada"],["Milét"],["Týrus"],["Cézarea"],["Jeruzalem"]],
 galilee:[["Nazaret"],["Kána*"],["Kafarnaum"],["Galilejské","jazero"]],
 exodus:[["Delta Nílu"],["Sinajská","oblasť*"],["Moábske","roviny*"],["Jericho"]]
 };
 const regions={
 paul1:[[263,45,"MALÁ ÁZIA"],[419,129,"SÝRIA"],[214,317,"CYPRUS"],[113,393,"Stredozemné more",1]],
 paul2:[[320,161,"MALÁ ÁZIA"],[48,54,"MACEDÓNSKO"],[73,307,"GRÉCKO"],[175,218,"Egejské more",1],[257,377,"Stredozemné more",1]],
 paul3:[[322,104,"MALÁ ÁZIA"],[50,26,"MACEDÓNSKO"],[56,244,"GRÉCKO"],[355,279,"CYPRUS"],[235,331,"Stredozemné more",1],[260,152,"Egejské more",1]],
 galilee:[[210,79,"GALILEA"],[35,312,"Stredozemné",1],[35,326,"more",1],[422,330,"Východ",0]],
 exodus:[[112,278,"EGYPT"],[291,239,"SINAJ"],[430,177,"MOÁB"],[145,52,"Stredozemné more",1],[218,368,"Suezský záliv",1],[359,400,"Červené more",1]]
 };
 const esc=x=>String(x??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
 const xy=(g,p)=>[(p[2]-g[0])/(g[2]-g[0])*500,(g[3]-p[1])/(g[3]-g[1])*420];
 function draw(r,j,i){
  const g=geo[r[0]],p=r[4],pos=positions[r[0]],labels=names[r[0]],route=r[0].startsWith("paul");if(!g||!pos||pos.length!==p.length)return "";
  const points=p.map(x=>xy(g,x));let svg='<svg class="sc-atlas-map" viewBox="0 0 500 420" xmlns="http://www.w3.org/2000/svg" role="group" aria-label="'+esc(r[1])+' – interaktívna mapa"><defs><linearGradient id="sc-sea" x2="0" y2="1"><stop stop-color="#c9dfe0"/><stop offset="1" stop-color="#b0ccce"/></linearGradient><linearGradient id="sc-land" x2=".8" y2="1"><stop stop-color="#f8efd8"/><stop offset="1" stop-color="#e6d3ad"/></linearGradient><clipPath id="sc-map-clip"><rect x="1" y="1" width="498" height="418" rx="14"/></clipPath></defs><g clip-path="url(#sc-map-clip)"><rect width="500" height="420" fill="url(#sc-sea)"/><path d="'+g[4]+'" fill="url(#sc-land)" stroke="#aa9b79" stroke-width="1.25" stroke-linejoin="round"/><path d="'+g[5]+'" fill="#a9cacc" stroke="#799fa2" stroke-width="1"/>';
  svg+=(regions[r[0]]||[]).map(([x,y,t,water])=>'<text class="'+(water?"sc-water-label":"sc-region-label")+'" x="'+x+'" y="'+y+'" text-anchor="middle">'+esc(t)+'</text>').join("");
  if(route){const line=points.map(a=>a.map(v=>v.toFixed(1)).join(",")).join(" ");svg+='<polyline points="'+line+'" fill="none" stroke="#fff9e8" stroke-width="6.5" stroke-linejoin="round" stroke-linecap="round"/><polyline points="'+line+'" fill="none" stroke="#9e702e" stroke-width="3.6" stroke-dasharray="8 5" stroke-linejoin="round" stroke-linecap="round"/>';if(j>0){const active=points.slice(0,j+1).map(a=>a.map(v=>v.toFixed(1)).join(",")).join(" ");svg+='<polyline points="'+active+'" fill="none" stroke="#2b5a47" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"/>'}}
  // Leaders separate closely spaced stops; the actual position of each marker remains unchanged.
  svg+=points.map(([x,y],k)=>{const [lx,ly,anchor]=pos[k],active=k===j;let tx=lx+(anchor==="start"?-3:anchor==="end"?3:0),ty=ly-5;return '<path d="M'+x.toFixed(1)+','+y.toFixed(1)+'L'+tx+','+ty+'" stroke="'+(active?'#234c40':'#826842')+'" stroke-width="'+(active?'1.8':'1.1')+'" fill="none"/>'}).join("");
  svg+=points.map(([x,y],k)=>{const [lx,ly,anchor]=pos[k],active=k===j;const cls=active?"sc-pin selected":"sc-pin";const call="CPStudy.selectStop("+i+","+k+")";return '<g class="'+cls+'" role="button" tabindex="0" aria-label="'+esc(p[k][0])+'" aria-pressed="'+active+'" onclick="'+call+'" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();'+call+'}"><circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="13" fill="#ffffff" fill-opacity="0"/><circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+(active?11:8.5)+'" fill="'+(active?'#234c40':'#b58a41')+'" stroke="#fff9e8" stroke-width="2.1"/><text x="'+x.toFixed(1)+'" y="'+(y+3.7).toFixed(1)+'" text-anchor="middle" fill="#fffdf6" font-size="10.5" font-weight="800" pointer-events="none">'+(k+1)+'</text><text x="'+lx+'" y="'+ly+'" text-anchor="'+anchor+'" class="sc-place-label'+(active?' active':'')+'">'+labels[k].map((t,z)=>'<tspan x="'+lx+'" dy="'+(z?17:0)+'">'+esc(t)+'</tspan>').join("")+'</text></g>'}).join("");
  svg+='<g transform="translate(467 27)"><circle r="18" fill="#fff9e8" fill-opacity=".92" stroke="#bca87c"/><path d="M0 -12L-5 5L0 2L5 5Z" fill="#234c40"/><text y="15" font-size="9" text-anchor="middle" font-weight="800" fill="#234c40">S</text></g></g><rect x="1" y="1" width="498" height="418" rx="14" fill="none" stroke="#bca87c" stroke-width="1.6" pointer-events="none"/></svg>';
  return svg
 }
 return {draw,xy,positions,names,regions};
})();