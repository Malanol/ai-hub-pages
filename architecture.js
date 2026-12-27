(()=>{
 const svg=document.getElementById('art')
 let html='<defs><radialGradient id="halo"><stop stop-color="#f0aa52" stop-opacity=".16"/><stop offset="1" stop-color="#f0aa52" stop-opacity="0"/></radialGradient><linearGradient id="metal"><stop stop-color="#232427"/><stop offset=".97" stop-color="#45423d"/><stop offset="1" stop-color="#ad9066"/></linearGradient></defs><circle cx="370" cy="345" r="330" fill="url(#halo)"/>'
 const pt=(x,y,z)=>[374+x-y,430+(x+y)*.49-z].join(',')
 function line(a,b,color='#797977',o=.3,w=.7){html+='<path d="M'+a+'L'+b+'" fill="none" stroke="'+color+'" opacity="'+o+'" stroke-width="'+w+'"/>'}
 for(let i=-480;i<=480;i+=45){
  line(pt(i,-480,0),pt(i,480,0),'#74716b',.18)
  line(pt(-480,i,0),pt(480,i,0),'#74716b',.18)
 }
 for(const [x,y,h] of [[-94,-94,352],[94,-94,233],[-94,94,189],[94,94,115]]){
 const p=(u,v,z)=>pt(x+u,y+v,z)
 const face=(points,c)=>{html+='<polygon points="'+points.join(' ')+'" fill="'+c+'" stroke="#b09a79" stroke-width=".55"/>'}
 const l=z=>p(-81,81,z),r=z=>p(81,-81,z),m=z=>p(81,81,z)
 face([l(0),l(h),m(h),m(0)],'url(#metal)')
 face([r(0),r(h),m(h),m(0)],'#161719')
 for(let i=-78;i<81;i+=5){
  line(p(i,81,0),p(i,81,h),'#0c0d0e',.9,2.4)
  line(p(81,i,0),p(81,i,h),'#827667',.6)
 }
 for(let z=h-9;z>0;z-=13){
  let lit=z===h-22||z===h-35||z===h-100
  if(lit)html+='<g class="lit" style="animation-delay:-'+h%5+'s">'
  for(const a of [l,r])line(a(z),m(z),lit?'#ffbf63':'#0d0d0d',.94,lit?3:2)
  if(lit)html+='</g>'
 }
 face([l(h),p(-81,-81,h),r(h),m(h)],'#383633')
 for(let i=-78;i<81;i+=5)line(p(i,-81,h),p(i,81,h),'#ccbaa0',.58,1.3)
 for(let i=64;i>20;i-=4)face([p(-i,i,h),p(-i,-i,h),p(i,-i,h),p(i,i,h)],'#1d1e20')
 }
 svg.innerHTML=html
})()