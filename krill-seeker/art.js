// All scenery is drawn in code at low resolution, then scaled up so every pixel shows.
const ART=(()=>{
const rng=n=>()=>{n=n+0x6D2B79F5|0;let t=Math.imul(n^n>>>15,1|n);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const hex=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16));
const mixc=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const B=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);
const bayer=(x,y)=>B[(x&3)+(y&3)*4];
const hash=(x,y,s=0)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s,1274126177);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const noise=(x,y,s)=>{const X=Math.floor(x),Y=Math.floor(y),f=t=>t*t*(3-2*t),u=f(x-X),v=f(y-Y);return(hash(X,Y,s)*(1-u)+hash(X+1,Y,s)*u)*(1-v)+(hash(X,Y+1,s)*(1-u)+hash(X+1,Y+1,s)*u)*v};
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};

/* a stepped, dithered gradient: stops are [position 0-1, colour] */
function sky(img,W,H,y0,y1,stops,steps=9){
  const s=stops.map(a=>[a[0],hex(a[1])]);
  for(let y=Math.max(0,y0|0);y<Math.min(H,y1);y++){
    const t=(y-y0)/(y1-y0);let i=0;while(i<s.length-2&&t>s[i+1][0])i++;
    const u=Math.max(0,Math.min(1,(t-s[i][0])/(s[i+1][0]-s[i][0])))*steps;
    for(let x=0;x<W;x++){const c=mixc(s[i][1],s[i+1][1],Math.min(1,Math.floor(u+bayer(x,y))/steps)),o=(y*W+x)*4;img.data[o]=c[0];img.data[o+1]=c[1];img.data[o+2]=c[2];img.data[o+3]=255}
  }
}
const pen=g=>(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))};
function disc(p,cx,cy,rx,ry,c){for(let y=-Math.floor(ry);y<=ry;y++){const w=Math.floor(rx*Math.sqrt(Math.max(0,1-(y*y)/(ry*ry))));p(cx-w,cy+y,w*2+1,1,c)}}
/* lit ball of colour, used for clouds and boulders */
function ball(g,cx,cy,rx,ry,pal){
  const p=pal.map(hex);
  for(let y=-ry|0;y<=ry;y++)for(let x=-rx|0;x<=rx;x++){const d=(x*x)/(rx*rx)+(y*y)/(ry*ry);if(d>1)continue;
    const l=.5+(-y/ry)*.42+(-x/rx)*.2,i=Math.max(0,Math.min(p.length-1,Math.floor(l*p.length+bayer(cx+x|0,cy+y|0)-.5))),c=p[i];g.fillStyle=`rgb(${c})`;g.fillRect(cx+x|0,cy+y|0,1,1)}
}
function cloud(g,x,y,s,r,pal=['#8fc3e6','#b9dcf2','#dff0fb','#f4fbff','#ffffff']){
  const n=4+Math.floor(r()*3),b=[];for(let i=0;i<n;i++){const t=(i+.5)/n;b.push([x+(t-.5)*s*2.6,y-Math.sin(t*Math.PI)*s*.42*(.7+r()*.6),s*(.38+Math.sin(t*Math.PI)*.32)])}
  const c=canvas(Math.ceil(s*4.4),Math.ceil(s*2.6)),k=c.getContext('2d'),ox=c.width/2,oy=c.height*.66;
  for(const q of b)ball(k,q[0]-x+ox,q[1]-y+oy,q[2],q[2]*.9,pal);
  k.clearRect(0,oy+s*.2|0,c.width,c.height);const w=pen(k);
  for(let i=0;i<c.width;i++){if(k.getImageData(i,(oy+s*.2|0)-1,1,1).data[3])w(i,(oy+s*.2|0)-2,1,2,pal[0])}
  g.drawImage(c,Math.round(x-ox),Math.round(y-oy));
}
/* leaf clumps, dark first, light on the upper left */
function leaves(g,cx,cy,rx,ry,pal,r,dens=1){
  const p=pen(g),n=rx*ry*.34*dens;
  for(let l=0;l<pal.length;l++){const k=l/(pal.length-1);
    for(let i=0;i<n*(1.25-k*.95);i++){const a=r()*6.283,d=Math.sqrt(r()),sh=1-k*.36,x=cx+Math.cos(a)*d*rx*sh-k*rx*.16,y=cy+Math.sin(a)*d*ry*sh-k*ry*.26;
      const t=r();if(t<.4)p(x,y,2,1,pal[l]);else if(t<.7){p(x,y,2,2,pal[l]);p(x+1,y+2,1,1,pal[l])}else{p(x,y,3,1,pal[l]);p(x+1,y+1,1,1,pal[l])}}}
}
function trunk(g,cx,w,y0,y1,pal,seed,flare=0,moss=null){
  const p=pal.map(hex),mo=moss&&moss.map(hex);
  for(let y=Math.max(0,y0|0);y<y1;y++){
    const b=Math.max(0,1-(y1-y)/(w*1.5)),ww=w*(1+flare*b*b)+Math.sin(y*.045+seed)*w*.04,mid=cx+Math.sin(y*.018+seed*2)*w*.09,x0=Math.round(mid-ww/2),x1=Math.round(mid+ww/2);
    for(let x=x0;x<x1;x++){const u=(x-x0)/(x1-x0);
      let l=.78-Math.abs(u-.3)*1.05+(noise(x*.42,y*.05,seed)-.5)*.62+(noise(x*.9,y*.17,seed+5)-.5)*.34;
      if(noise(x*.33+Math.sin(y*.05),y*.035,seed+9)>.7)l-=.3;
      const i=Math.max(0,Math.min(p.length-1,Math.floor(l*p.length+bayer(x,y)-.5)));let c=p[i];
      if(mo&&noise(x*.2,y*.1,seed+3)>.86-b*.42&&u<.8)c=mo[Math.min(mo.length-1,Math.floor(l*mo.length*1.1))]||mo[0];
      g.fillStyle=`rgb(${c})`;g.fillRect(x,y,1,1)}
  }
}
function tuft(p,x,y,h,c,r){const n=2+r()*3|0;for(let i=0;i<n;i++){const d=(i-(n-1)/2);for(let j=0;j<h;j++)p(x+i*1.3+d*(j/h)*1.7,y-j,1,1,j>h*.6?c[2]:j>h*.25?c[1]:c[0])}}
function fern(p,x,y,s,c,r){for(let k=-3;k<=3;k++){const a=-1.57+k*.4,L=s*(1-Math.abs(k)*.07);for(let j=0;j<L;j++){const t=j/L,q=a+k*.17*t*2.1,px=x+Math.cos(q)*j,py=y+Math.sin(q)*j+t*t*Math.abs(k)*s*.12;p(px,py,1,1,c[1]);const f=Math.round((1-t)*s*.2+.6);if(j%2&&j>2){p(px-Math.sin(q)*f*.7,py+Math.abs(Math.cos(q))*f*.5+1,Math.max(1,f*.8),1,c[k<0?2:1]);p(px+Math.sin(q)*f*.7,py-Math.abs(Math.cos(q))*f*.4,Math.max(1,f*.6),1,c[2])}}}}
function shroom(p,x,y,s,c,spots){p(x-Math.max(1,s*.25),y-s,Math.max(1,s*.5),s,'#e9dcc0');p(x,y-s,Math.max(1,s*.25),s,'#c5b08a');for(let j=0;j<s;j++){const w=Math.round(s*1.15*Math.sqrt(1-Math.pow(1-(j+1)/(s+.4),2)));p(x-w,y-s*2+j+1,w*2+1,1,j<s*.45?c[1]:c[0])}if(spots){p(x-s*.5,y-s*1.4,1,1,'#fff');p(x+s*.3,y-s*1.7,Math.max(1,s*.3),1,'#fff');p(x+s*.6,y-s*1.1,1,1,'#fff')}}
function rays(g,W,H,x0,dx,n,r,col,a){for(let i=0;i<n;i++){const x=x0+r()*W*1.1,w=5+r()*W*.09;g.fillStyle=`rgba(${col},${a*(.5+r()*.7)})`;for(let y=0;y<H;y++){const f=(1-y/H)*1.5,X=Math.round(x+dx*y),n=Math.round(w*(1+y/H*.6));if(f>=1)g.fillRect(X,y,n,1);else for(let i=0;i<n;i++)if(bayer(X+i+64,y)<f)g.fillRect(X+i,y,1,1)}}}

/* ---------- the deep: surface at the top, trench at the bottom ---------- */
function sea(W,V){
  const N=8,H=V*N,c=canvas(W,H),g=c.getContext('2d'),img=g.createImageData(W,H),r=rng(11),sl=Math.round(V*.6);
  sky(img,W,H,0,sl,[[0,'#4aa3dc'],[.45,'#8fd0f0'],[1,'#e2f6f4']]);
  sky(img,W,H,sl,H,[[0,'#2aa0bf'],[.035,'#1881ad'],[.09,'#125f92'],[.17,'#0d4274'],[.3,'#0a2b57'],[.48,'#071a3b'],[.7,'#040d24'],[1,'#02060f']],14);
  g.putImageData(img,0,0);const p=pen(g);
  // sun
  const sx=W*.8,sy=V*.13,sr=Math.max(7,W*.055);for(let i=3;i>0;i--){g.fillStyle=`rgba(255,246,190,${.16})`;for(let y=-sr*(1+i*.4)|0;y<sr*(1+i*.4);y++){const w=Math.sqrt((sr*(1+i*.4))**2-y*y);g.fillRect(sx-w|0,sy+y|0,w*2|0,1)}}
  disc(p,sx|0,sy|0,sr,sr,'#ffe58a');disc(p,sx-1|0,sy-1|0,sr*.74,sr*.74,'#fff6c9');
  cloud(g,W*.15,V*.25,Math.max(15,W*.12),r);cloud(g,W*.92,V*.38,Math.max(17,W*.13),r);cloud(g,W*.52,V*.47,Math.max(12,W*.09),r);cloud(g,W*.02,V*.5,Math.max(14,W*.1),r);
  for(let i=0;i<5;i++){const x=W*(.2+r()*.6),y=V*(.1+r()*.2);p(x,y,2,1,'#2a5478');p(x+2,y+1,1,1,'#2a5478');p(x+3,y,2,1,'#2a5478')}
  // light under water
  const L=canvas(W,V*1.7|0),lg=L.getContext('2d');rays(lg,W,L.height,-W*.05,-.22,Math.max(5,W/26|0),r,'190,240,250',.13);g.drawImage(L,0,sl+3);
  // rock walls down both sides, darker with depth
  const wall=(side,seed)=>{for(let y=sl+V*.5|0;y<H;y++){const d=(y-sl)/(H-sl),w=(noise(y*.021,seed,3)*.62+noise(y*.075,seed,4)*.28+noise(y*.3,seed,6)*.1)*W*.3*Math.min(1,(y-sl-V*.5)/(V*.5))-W*.04;if(w<1)continue;
    const base=mixc(hex('#0d4a70'),hex('#050f22'),Math.min(1,d*1.5));for(let i=0;i<w;i++){const x=side?W-1-i:i,e=w-i,l=e<2?1.75:noise(x*.17,y*.24,seed)>.58?1.3:noise(x*.3,y*.1,seed+2)>.62?.72:1,k=base.map(v=>Math.min(255,v*l));g.fillStyle=`rgb(${k})`;g.fillRect(x,y,1,1)}
    if(d<.2&&r()<.09){const x=side?W-w:w,co=[['#ff7a8a','#ffb0b0'],['#ffa84f','#ffd58a'],['#b06be0','#dcaaf5'],['#3fcf9a','#9ff0c5']][r()*4|0],s=2+r()*4|0;for(let j=0;j<s;j++){p(x+(side?-j:j)*.6-1,y-j,2,1,co[0]);p(x+(side?-j:j)*.6+(j%2?1:-2),y-j,1,1,co[1])}}}};
  wall(0,21);wall(1,37);
  // kelp
  for(let i=0;i<Math.max(5,W/22);i++){const s=r()<.5,x=s?r()*W*.13:W-r()*W*.13,y0=sl+V*(1.35+r()*.35),h=V*(.35+r()*.5);for(let j=0;j<h;j++){const q=x+Math.sin(j*.09+i)*3;p(q,y0-j,1,1,'#1d7a5e');if(j%5===0)p(q+(j%2?1:-3),y0-j,3,1,j%3?'#2b9a6c':'#176a55')}}
  // marine snow
  for(let i=0;i<W*H/900;i++){const y=sl+V*.4+r()*(H-sl-V*.4),d=(y-sl)/(H-sl);p(r()*W,y,1,1,`rgba(190,230,245,${.12+r()*.28*(1-d*.4)})`)}
  // a wreck resting on a shelf, roughly where the Titanic lies
  const wy=Math.round(sl+(H-V*.9-sl)*(3800/7000)+V*.62),ws=Math.min(W*.46,130),wx=W*.5+ws*.1;
  for(let x=wx-ws*.8|0;x<W;x++){const t=noise(x*.08,3,8)*5+(x<wx-ws*.6?(wx-ws*.6-x)*.7:0);p(x,wy+t,1,V*.07+noise(x*.05,9,2)*V*.05,'#061227');p(x,wy+t,1,1,'#12304f')}
  for(let j=0;j<ws*.2;j++){const t=j/(ws*.2);p(wx-ws*.42+t*ws*.1,wy-ws*.2+j+3,ws*.8-t*ws*.02-(hash(j,1,2)*6),1,j<1?'#25507a':j%6===5?'#0b203c':'#0f2947')}
  for(let i=0;i<9;i++)p(wx-ws*.3+i*ws*.072,wy-ws*.12,1,1,'#04101f');
  p(wx-ws*.12,wy-ws*.29,ws*.36,ws*.1,'#0f2947');p(wx-ws*.12,wy-ws*.29,ws*.36,1,'#25507a');[0,.13,.26].forEach((k,i)=>{p(wx-ws*.07+k*ws,wy-ws*(.42-i*.03),ws*.06,ws*.14,'#0d2440');p(wx-ws*.07+k*ws,wy-ws*(.42-i*.03),1,ws*.14,'#25507a')});for(let j=0;j<ws*.4;j++)p(wx-ws*.34+j*.12,wy-ws*.18-j,1,1,'#17375a');
  // the floor of the trench, with vents
  for(let x=0;x<W;x++){const e=Math.abs(x/W-.5)*2,t=H-V*.17-noise(x*.05,1,5)*V*.07-e*e*V*.13,k=t|0;p(x,k,1,H-k,'#0a1526');p(x,k,1,1,'#22405e');if(hash(x,2,4)>.6)p(x,k+2+hash(x,3,4)*12,2,1,'#14263e')}
  [[.2,1],[.76,1.25],[.88,.7]].forEach(([f,s])=>{const x=W*f,b=H-V*.17,h=V*.13*s;for(let j=0;j<h;j++){const w=3+(1-j/h)*7*s+hash(j,f*9,1)*2;p(x-w/2,b-j,w,1,'#131f35');p(x-w/2,b-j,1,1,'#2c4766')}p(x-1,b-h,3,1,'#ff9b4a');p(x-1,b-h+1,3,1,'#c9502d');for(let i=0;i<7;i++){const q=x+(r()-.5)*22*s,h=3+r()*6|0;p(q,b-h+4,1,h,'#7f93a3');p(q,b-h+2,1,2,'#d8485c')}});
  return{c,H,top:sl};
}

/* ---------- the climb: forest floor at the bottom, space at the top ---------- */
function forest(W,V){
  const N=8,H=V*N,c=canvas(W,H),g=c.getContext('2d'),img=g.createImageData(W,H),r=rng(5),p=pen(g),F=H-V,G=Math.round(F+V*.58);
  sky(img,W,H,0,F+V*.62,[[0,'#02030d'],[.16,'#070b2a'],[.3,'#0f2158'],[.44,'#1d4c9c'],[.58,'#3c8ad2'],[.72,'#79c2ec'],[.84,'#b8e6f0'],[.9,'#bfeed2'],[1,'#e4fbd4']],14);
  g.putImageData(img,0,0);
  // space
  for(let i=0;i<W*V/75;i++){const y=r()*V*2.5,t=r();if(r()<y/(V*2.5)*.8)continue;p(r()*W,y,1,1,t<.7?'#8b9bd6':t<.93?'#dfe8ff':'#ffd9a0')}
  for(let i=0;i<W/14;i++){const x=r()*W|0,y=r()*V*1.8|0;p(x-1,y,3,1,'#9db1f0');p(x,y-1,1,3,'#9db1f0');p(x,y,1,1,'#fff')}
  for(let i=0;i<V*W/70;i++){const t=r()*W,y=V*.75+t*.5*(V/W)*.7+(r()+r()+r()-1.5)*V*.13;p(t,y,1,1,`rgba(150,140,230,${.12+r()*.22})`)}
  const mr=Math.max(11,W*.085);ball(g,W*.78|0,V*.42|0,mr,mr,['#59628f','#8d95b8','#c3c8da','#eceff6','#ffffff']);[[.3,-.2,.22],[-.3,.25,.16],[.1,.45,.13],[-.1,-.45,.12]].forEach(a=>disc(p,W*.78+a[0]*mr|0,V*.42+a[1]*mr|0,mr*a[2],mr*a[2]*.8,'#a9b0cb'));
  ball(g,W*.16|0,V*1.12|0,mr*.5,mr*.5,['#7a3b2a','#b05c36','#e09353','#ffc98a']);for(let i=-mr*.95|0;i<mr*.95;i++)p(W*.16+i,V*1.12+i*.22,1,1,Math.abs(i)<mr*.45&&i*.22<0?'#e09353':'#ffe2b0');
  // clouds, thin and streaky up high, fat lower down
  for(let i=0;i<Math.max(10,W/16);i++){const x=r()*W,y=V*(2.6+r()*1.1),w=W*(.1+r()*.3);for(let j=0;j<3;j++)p(x+j*4*r(),y+j*2,w*(1-j*.25),1,`rgba(210,232,255,${.35-j*.08})`)}
  for(let i=0;i<15;i++){const y=V*(3.6+i*.185),s=Math.max(13,W*(.07+r()*.09));cloud(g,(i%2?.62:.02)*W+r()*W*.36,y,s,r)}
  // forest: three rows of far trees in the mist
  const mist=[['#a6dcb0','#b4e4ba','#98d2a6'],['#79bd8b','#88c998','#69ac7c'],['#4a9068','#58a075','#3c7c58']];
  mist.forEach((m,l)=>{const n=Math.round(W/(17+l*11))+2;for(let i=0;i<n;i++){const x=(i+r()*.8-.3)*W/n,w=(3+l*3.4)*(.7+r()*.6),y1=G-7+l*4;for(let y=F-V*(.55-l*.06)|0;y<y1;y++){const q=Math.sin(y*.02+i)*1.5;p(x+q,y,w,1,m[0]);p(x+q,y,Math.max(1,w*.3),1,m[1]);p(x+q+w-1,y,1,1,m[2]);if(hash(y,i,l)>.985){for(let k=0;k<w*2.2;k++)p(x+(i%2?w+k:-k),y-k*.6,2,1,m[0])}}
      leaves(g,x,F-V*(.36-l*.12)+r()*V*.1,W*.075+l*3,V*.13,[m[2],m[0],m[1]],r,.8)}});
  // ground
  for(let y=G-6;y<H;y++){const t=(y-G)/(H-G);for(let x=0;x<W;x++){const e=Math.abs(x/W-.5)*2,l=.86-t*.34-e*.42+(noise(x*.09,y*.2,2)-.5)*.5+(noise(x*.5,y*.6,4)-.5)*.22,pl=['#0f3d2a','#16522f','#217038','#349044','#57b04f','#8dcf62'];if(y<G+noise(x*.12,1,1)*5-3)continue;p(x,y,1,1,pl[Math.max(0,Math.min(5,Math.floor(l*6+bayer(x,y)-.5)))])}}
  // path from pond to the front
  const px=W*.5,py=G+V*.1,pr=Math.min(W*.29,72),ph=Math.max(9,pr*.24);
  for(let y=py+ph*.6|0;y<H;y++){const t=(y-py)/(H-py),m=px+Math.sin(t*3.3)*W*.05,w=5+t*Math.min(30,W*.15);for(let x=m-w/2|0;x<m+w/2;x++){const k=noise(x*.3,y*.45,7),e=Math.min(x-(m-w/2),m+w/2-x);if(e<2&&hash(x,y)>.5)continue;p(x,y,1,1,e<2?'#8a6a3c':k>.66?'#e0c07e':k>.36?'#cba566':'#b08b4f')}}
  // pond
  disc(p,px|0,py+2|0,pr+4,ph+4,'#143f2f');disc(p,px|0,py|0,pr+2,ph+2,'#6f8f58');
  for(let y=-ph|0;y<=ph;y++){const w=pr*Math.sqrt(1-(y*y)/(ph*ph+1))|0;for(let x=-w;x<=w;x++){const l=.5-y/ph*.35+(noise((px+x)*.09,(py+y)*.5,5)-.5)*.9,pl=['#1c5f7e','#2a82a0','#46a9c0','#7fd2d8','#c9f5ee'];p(px+x,py+y,1,1,pl[Math.max(0,Math.min(4,Math.floor(l*5+bayer(px+x|0,py+y|0)-.5)))])}}
  for(let i=0;i<14;i++)p(px+(r()-.5)*pr*1.3,py+(r()-.5)*ph*1.2,2+r()*6,1,'#e9fffa');
  for(let i=0;i<6;i++){const a=r()*6.28,x=px+Math.cos(a)*pr*.68,y=py+Math.sin(a)*ph*.6;disc(p,x|0,y|0,4,1.4,'#3c9a55');p(x-3,y-1,4,1,'#7ccf70');if(i%2){p(x,y-3,2,2,'#ff9ec4');p(x+.5,y-3,1,1,'#fff')}}
  for(let i=0;i<Math.max(9,pr/5);i++){const a=r()*6.28,s=2+r()*4;ball(g,px+Math.cos(a)*(pr+3)|0,py+Math.sin(a)*(ph+2)|0,s*1.3,s,['#3d4a4b','#5f6d6a','#8b9a92','#b9c6b8'])}
  for(let i=0;i<W/5;i++){const a=3.3+r()*2.7;tuft(p,px+Math.cos(a)*(pr+5+r()*6),py+Math.sin(a)*(ph+3)+2,6+r()*6,['#1f6b3a','#3f9a48','#9bd968'],r)}
  // grass and flowers, bigger towards the front
  const gr=[['#12482c','#1f6b38','#3b9648'],['#1d6a37','#38923f','#79c757'],['#0d3a25','#175430','#2a7a3d']];
  for(let i=0;i<W*2.4;i++){const y=G+6+Math.pow(i/(W*2.4),.8)*(H-G-4),t=(y-G)/(H-G),x=r()*W;if(Math.abs(x-px-Math.sin((y-py)/(H-py)*3.3)*W*.05)<(5+t*Math.min(30,W*.15))*.5+1&&y>py)continue;if(((x-px)/(pr+3))**2+((y-py-3)/(ph+7))**2<1)continue;
    tuft(p,x,y,2+t*7*(.6+r()*.7),gr[Math.abs(x/W-.5)>.36?2:r()*2|0],r);if(r()<.05){const f=['#ffffff','#ff9ed2','#ffe36b','#b79bff'][r()*4|0],h=3+t*6;p(x,y-h,1,h,'#2c7d3c');p(x-1,y-h,3,1,f);p(x,y-h-1,1,3,f);p(x,y-h,1,1,'#fff3a8')}}
  // great trunks either side, running up into the canopy
  const bark=['#1f130f','#33201a','#523324','#76492f','#9c6840','#c8925c'],mo=['#1a4a2a','#2d7037','#57a044'];
  const big=W>230,tw=Math.max(17,Math.min(46,W*.13)),top=F-V*.92;
  if(big){trunk(g,W*.2,tw*.62,top,G+V*.12,bark,3,.9,mo);trunk(g,W*.8,tw*.6,top,G+V*.1,bark,6,.9,mo)}
  trunk(g,W*(big?.045:.03),tw*1.35,top,G+V*.26,bark,1,.95,mo);trunk(g,W*(big?.955:.985),tw*1.3,top,G+V*.29,bark,8,.95,mo);
  [[.045,1,F+V*.36,1],[.955,-1,F+V*.44,1.15]].forEach(([x,s,y,k])=>{for(let i=0;i<3;i++){const X=W*x+s*tw*.6,Y=y+i*10*k,R=[7,9,6][i]*k;for(let j=0;j<5;j++){const w=R*Math.sqrt(1-Math.pow(j/5,2)*.9);p(s<0?X-w:X,Y+j-3,w,1,['#ffcf8f','#ffa95c','#e07c3e','#a94c26','#6b2c1a'][j])}}});
  // boughs
  const bough=(x,y,s,L)=>{for(let i=0;i<L;i++){const h=Math.max(2,6*(1-i/L)),q=y-i*.32+Math.sin(i*.12)*3;p(x+s*i,q,1,h,'#523324');p(x+s*i,q,1,1,'#9c6840');p(x+s*i,q+h,1,1,'#1f130f')}};
  bough(W*.05,F+V*.2,1,W*.24);bough(W*.96,F+V*.08,-1,W*.2);bough(W*.05,F-V*.3,1,W*.3);bough(W*.96,F-V*.42,-1,W*.32);
  const lf=['#0f3f2b','#1a5c34','#2c8040','#4aa64a','#83cd58','#c2ec7c'];
  const cl=(x,y,s)=>leaves(g,W*x,F+V*y,s*1.45,s,lf,r,1);const s0=Math.max(17,Math.min(42,W*.14));
  cl(.02,.03,s0);cl(.17,.01,s0*1.05);cl(.3,.05,s0*.72);cl(.98,-.02,s0);cl(.86,-.03,s0*1.1);cl(.72,-.0,s0*.7);cl(.5,-.13,s0*.85);cl(.27,.13,s0*.42);
  for(let i=0;i<30;i++){const y=-.12-i/30*.86,e=1-Math.abs(i/30-.55);cl(r()<.5?r()*.36:1-r()*.36,y,s0*(.65+r()*.5));if(i>9)cl(.2+r()*.6,y,s0*(.55+e*.55))}
  for(const [x0,x1,y] of[[0,.17,G+V*.26],[.86,1,G+V*.29],...(big?[[.12,.29,G+V*.12],[.72,.89,G+V*.1]]:[])])for(let i=0;i<W*(x1-x0)*1.6;i++)tuft(p,W*(x0+r()*(x1-x0)),y+r()*7,5+r()*8,gr[r()<.6?0:2],r);
  // ferns, mushrooms, log at the front
  const fc=['#0f4a2c','#237a3c','#5ab84e'];
  const fs=Math.max(13,Math.min(30,W*.1));fern(p,W*.13,H-V*.2,fs,fc,r);fern(p,W*.89,H-V*.16,fs*1.1,fc,r);fern(p,W*.03,H-V*.06,fs*1.25,fc,r);fern(p,W*.99,H-V*.03,fs*1.2,fc,r);
  const lx=-4,ly=H-V*.115|0,lw=Math.min(W*.34,92),lh=Math.max(9,lw*.17);for(let y=0;y<lh;y++)for(let x=lx;x<lw;x++){const l=1-y/lh+(noise(x*.09,y*.8,12)-.5)*.8;p(x,ly+y,1,1,bark[Math.max(0,Math.min(5,l*5+bayer(x,y)-.3|0))])}
  disc(p,lw|0,ly+lh/2|0,lh*.3,lh/2,'#8d5c38');disc(p,lw|0,ly+lh/2|0,lh*.22,lh*.38,'#e2b47c');disc(p,lw|0,ly+lh/2|0,lh*.13,lh*.22,'#b98550');disc(p,lw|0,ly+lh/2|0,1,1,'#f1cf9d');for(let x=0;x<lw-3;x++)if(noise(x*.2,4,4)>.45)p(x,ly-1,1,2+noise(x*.6,4,4)*2,x%3?'#3f8f42':'#7cc455');
  shroom(p,W*.17+4,ly-1,Math.max(3,fs*.17),['#c22f36','#ff5f5a'],1);shroom(p,W*.22+4,ly-1,Math.max(2,fs*.12),['#c22f36','#ff5f5a'],1);
  shroom(p,W*.8,H-V*.12,Math.max(4,fs*.2),['#c22f36','#ff5f5a'],1);shroom(p,W*.86,H-V*.1,Math.max(3,fs*.14),['#c22f36','#ff5f5a'],1);shroom(p,W*.74,H-V*.09,Math.max(2,fs*.11),['#a8702f','#e0a65a']);
  for(let i=0;i<W/3;i++)tuft(p,r()*W,H+1,4+r()*10,gr[2],r);
  // shafts of light
  const L=canvas(W,V*1.1|0),lg=L.getContext('2d');rays(lg,W,L.height,W*.22,-.42,Math.max(4,W/40|0),r,'255,252,205',.14);g.drawImage(L,0,F-V*.12|0);
  return{c,H,ground:G};
}

/* ---------- little things that move ---------- */
const spr=(rows,pal)=>{const c=canvas(rows[0].length,rows.length),p=pen(c.getContext('2d'));rows.forEach((l,y)=>[...l].forEach((ch,x)=>pal[ch]&&p(x,y,1,1,pal[ch])));return c};
const flip=s=>{const c=canvas(s.width,s.height),g=c.getContext('2d');g.scale(-1,1);g.drawImage(s,-s.width,0);return c};
const FISH=['..ooo....','.oaaaao.o','obaaaaaoa','oaaaaaaaa','.occcco.o','..ooo....'];
const fishes=[['#ffb84a','#ffe0a0','#d97a24','#7a3a10'],['#5fe0d0','#d0fff5','#2a9aa0','#0d4a5a'],['#ff7a9a','#ffd0dc','#c04468','#5a1530'],['#9fd0ff','#ffffff','#5a8fd0','#1a3a70']].map(a=>spr(FISH,{o:a[3],a:a[0],b:'#0a1530',c:a[2]}));
const TURT=['......oooo......','....oogagaoo....','...ogaggaggao..oo','..ogaggaggagaooll','oollgggagggggllbo','.ollolllllllolloo','..ooloooooolo....','....olo...olo....','.....o.....o.....'].map(s=>s.padEnd(17,'.'));
const turtle=flip(flip(spr(TURT,{o:'#123c35',g:'#3f8f5a',a:'#7cc870',l:'#a8d88a',b:'#07151a'})));
const ANG=['......................','............yy........','..........oo.y........','.........o............','.......ooooooo........','.....oodddddddoo...oo.','....oddddddddddddooddo','...odwddddddddddddddo.','...oddddddddddddddddo.','..otttttdddddddddooddo','..o....odddddddoo..oo.','..otttttdddddoo.......','...odddddddoo.........','....ooooooo...........'];
const angler=spr(ANG,{o:'#1d1228',d:'#4a3350',w:'#e8f6ff',t:'#f4f0d8',y:'#d8fff0'});
const BOAT=['.........r.........','.........rrr.......','.........rrrr......','.........m.........','......wwwmww.......','......wbbwbw.......','.wwwwwwwwwwwwwwwwww','.dddddddddddddddddd','..ccccccccccccccccc','..cccccccccccccccc.','...eeeeeeeeeeeeee..'];
const boat=spr(BOAT,{r:'#ff4458',m:'#5a3a24',w:'#f6ead2',b:'#58b9e0',d:'#8a5a34',c:'#c9803f',e:'#7a4626'});
const BIRD=[['o...o','.o.o.','..o..'],['.....','ooooo','..o..']].map(a=>spr(a,{o:'#28476b'}));
const PLANE=['...............o....','ww...........oww....','.ww........owww.....','.wwwwwwwwwwwwwwwwww.','.rwwbwbwbwbwbwbwwbbw','..wwwwwwwwwwwwwwwww.','......owww..........','.....oww............'];
const plane=spr(PLANE,{w:'#f4f8ff',o:'#b8c6dc',r:'#ff4d6d',b:'#3b6fae'});
const SAT=['bbbbb...ww...bbbbb','bcbcb..wwww..bcbcb','bbbbbyywwwwyybbbbb','bcbcb..wwww..bcbcb','bbbbb...ww...bbbbb'];
const sat=spr(SAT,{b:'#2d5fd0',c:'#7fb0ff',w:'#e6ecf8',y:'#ffcf5a'});
function jelly(g,x,y,s,t,c){const p=pen(g),k=Math.sin(t*2)*1.2;for(let j=0;j<s;j++){const w=Math.sqrt(1-((s-1-j)/s)**2)*(s+k);p(x-w,y+j,w*2,1,j<s*.4?c[1]:c[0])}for(let i=-2;i<=2;i++)for(let j=0;j<s*1.7;j++)p(x+i*s*.36+Math.sin(j*.5+t*2.4+i)*1.2,y+s+j,1,1,j%4?c[0]:c[1])}
function whale(g,x,y,t){const p=pen(g);for(let i=0;i<62;i++){const u=i/62,h=u<.75?Math.sin(Math.min(1,u*1.5+.12)*Math.PI*.62)*13:13*(1-(u-.75)*3.4),b=Math.sin(t+u*3)*u*u*5;p(x+i,y-h*.55+b,1,Math.max(2,h),'#16385f');p(x+i,y-h*.55+b,1,1,'#2e6390');if(u<.6)p(x+i,y+h*.24+b,1,h*.2,'#3a6c94')}const b=Math.sin(t+3)*5;for(let j=0;j<8;j++){p(x+61+j,y-j*.9+b,3,1,'#16385f');p(x+61+j,y+j*.7+b,3,1,'#16385f')}p(x+7,y-1,1,1,'#d8f0ff');p(x+20,y+5,9,2,'#102c4c');p(x+22,y+7,6,2,'#102c4c')}

/* the krill, built from a curve so its body can flex */
const KR={line:'#6b1836',dark:'#d9486c',mid:'#ff7d92',lite:'#ffb4bd',hi:'#ffe3e2'};
function krill(g,x,y,t,{lift=false,n=3,s=1,tilt=0,wow=0}={}){
  g.save();g.translate(Math.round(x),Math.round(y));
  const c=krill.c||(krill.c=canvas(64,64)),k=c.getContext('2d'),p=pen(k);k.clearRect(0,0,64,64);
  const pts=[],fl=Math.sin(t*(wow?14:5))*(.05+wow*.1);
  let a=lift?-.2:.45+tilt,X=43,Y=lift?29:38;
  for(let i=0;i<13;i++){pts.push([X,Y,i<4?6.1-i*.12:5.7-(i-4)*.48]);const turn=lift?(i<5?-.03:-.2-fl):(i<5?-.03:-.2-fl);a+=turn;X-=Math.cos(a)*2.55;Y-=Math.sin(a)*2.55}
  const tx=pts[12][0],ty=pts[12][1],ta=a;
  for(const [q,l] of[[-.62,8],[0,10],[.62,8]])for(let j=0;j<l;j+=.5){const R=1.1+Math.sin(j/l*2.6)*1.5;disc(p,Math.round(tx-Math.cos(ta+q)*j),Math.round(ty-Math.sin(ta+q)*j),R+.9,R+.9,KR.line)}
  for(const [q,l] of[[-.62,8],[.62,8],[0,10]])for(let j=0;j<l;j+=.5){const R=.4+Math.sin(j/l*2.6)*1.4;disc(p,Math.round(tx-Math.cos(ta+q)*j),Math.round(ty-Math.sin(ta+q)*j),R,R,j>l*.55?KR.lite:KR.mid)}
  // legs
  for(let i=1;i<10;i++){const q=pts[i],w=Math.sin(t*9-i*.9)*1.6,l=i<5?6:4.4;for(let j=0;j<l;j++)p(q[0]-j*.35+w*j/l,q[1]+q[2]-1+j,1,1,i<5?KR.dark:KR.mid)}
  // feelers
  for(const [e,l] of[[-.75,17],[-.35,14]])for(let j=0;j<l;j++){const q=e+(lift?0:.35)+j*.055;p(47+Math.cos(q)*j,Y*0+(lift?26:37)+Math.sin(q)*j+Math.sin(t*3+j*.3)*.7,1,1,j%5===4?KR.hi:KR.dark)}
  for(let i=12;i>=0;i--)disc(p,Math.round(pts[i][0]),Math.round(pts[i][1]),pts[i][2]+1,pts[i][2]+1,KR.line);
  for(let i=12;i>=0;i--){const q=pts[i],R=q[2];disc(p,Math.round(q[0]),Math.round(q[1]),R,R,i%2&&i>3?KR.dark:KR.mid);disc(p,Math.round(q[0]),Math.round(q[1]-R*.3),R*.78,R*.62,i%2&&i>3?KR.mid:KR.lite);if(i%2===0)p(q[0]-1,q[1]-R*.75,2,1,KR.hi)}
  const e=pts[0];disc(p,Math.round(e[0]+2),Math.round(e[1]-1),2.4,2.4,'#fff');disc(p,Math.round(e[0]+3),Math.round(e[1]-1),1.5,1.5,'#1a0b1c');p(e[0]+2,e[1]-2,1,1,'#fff');p(e[0]-1,e[1]+3,3,1,'#ff5a78');
  p(e[0]+4,e[1]+2,2,1,KR.line);
  if(lift){const P=pen(g),cs=[['#ff4d6d','#ff9aa8','#b02746'],['#4dd2ff','#bff2ff','#1f86c0'],['#ffcf3f','#fff0a8','#c98a18']],bx=[-9,9,0],by=[-38,-36,-47];
    for(let i=0;i<n;i++){const sx=Math.sin(t*1.3+i*2)*1.6,X=bx[i]*s+sx,Y=by[i]*s+Math.sin(t*1.7+i)*1.2;for(let j=0;j<1;j+=.03)P(X*(1-j)+j*0,Y+8*s+(-9*s-Y-8*s)*j,1,1,'#eaf6ff');ball(g,X|0,Y|0,8*s,9.5*s,[cs[i][2],cs[i][0],cs[i][0],cs[i][1]]);P(X-4*s,Y-5*s,2*s,2*s,'#fff');P(X-1,Y+9*s,3,2,cs[i][2])}}
  g.drawImage(c,0,0,64,64,Math.round(-34*s),Math.round(-32*s),64*s,64*s);
  g.restore();
}

/* ---------- the stage: one canvas behind everything ---------- */
const st={k:'dive',m:0,to:0,W:0,V:0,scale:3,world:{},t:0,kr:null,bub:[],wow:0,lives:3};
let el,cx,last=0,full=0;
const frac=(k,m)=>k==='dive'?Math.min(1,m/7000):m<14000?m/14000*.72:Math.min(1,.72+(m-14000)/86000*.28);
function size(force){
  const w=innerWidth,h=innerHeight;if(!force&&w===full.w&&h<=full.h)return; // ignore the keyboard opening
  full={w,h};const sc=w<560?3:w<1100?4:w<1700?4:5;st.scale=sc;st.W=Math.ceil(w/sc);st.V=Math.ceil(h/sc);el.width=st.W;el.height=st.V;el.style.width=st.W*sc+'px';el.style.height=st.V*sc+'px';st.world={};
}
const world=()=>st.world[st.k]||(st.world[st.k]=(st.k==='dive'?sea:forest)(st.W,st.V));
const cam=()=>{const w=world(),f=frac(st.k,st.m);return Math.round(st.k==='dive'?f*(w.H-st.V):(1-f)*(w.H-st.V))};
const at=(k,m)=>{const w=st.world[k],f=frac(k,m);return(k==='dive'?f:1-f)*(w.H-st.V)+st.V*.5};
function frame(now){
  requestAnimationFrame(frame);if(document.hidden||el.hidden)return;
  const dt=Math.min(.05,(now-last)/1000);if(dt<.028)return;last=now;st.t+=dt;const t=st.t;
  if(st.m!==st.to){const d=st.to-st.m,v=Math.max(Math.abs(d)*2.6,120)*dt;st.m=Math.abs(d)<=v?st.to:st.m+Math.sign(d)*v;st.wow=1}else st.wow=Math.max(0,st.wow-dt*2);
  const w=world(),y=cam(),{W,V}=st,p=pen(cx);cx.drawImage(w.c,0,y,W,V,0,0,W,V);
  if(st.k==='dive')sea2(t,y,w,p);else sky2(t,y,w,p);
  if(st.kr){const o=st.kr();if(o){const s=o.s||1;krill(cx,o.x/st.scale,o.y/st.scale+Math.sin(t*1.8)*2,t,{lift:st.k==='climb',n:st.lives,s,tilt:st.wow*.35,wow:st.wow})}}
  if(st.k==='dive'&&y>st.V*.3||st.wow>0){if(Math.random()<.05+st.wow*.6&&st.k==='dive')st.bub.push([W*(.3+Math.random()*.4),V*(.4+Math.random()*.5),1+Math.random()*2.4])}
  st.bub=st.bub.filter(b=>{b[1]-=dt*(16+b[2]*6)*(1+st.wow*4);b[0]+=Math.sin(t*3+b[2]*9)*.25;const s=Math.round(b[2]);if(st.k==='dive'){if(s<2)p(b[0],b[1],1,1,'#c9f4ff');else{p(b[0],b[1]-1,s,1,'#a8e6f8');p(b[0],b[1]+s,s,1,'#6fc0dc');p(b[0]-1,b[1],1,s,'#a8e6f8');p(b[0]+s,b[1],1,s,'#6fc0dc')}}return b[1]>-5&&b[1]+y>w.top+4});
}
function sea2(t,y,w,p){
  const{W,V}=st;
  if(y<w.top+6){const s=w.top-y;for(let x=0;x<W;x++){const a=Math.sin(x*.11+t*1.4)*1.6+Math.sin(x*.05-t*.9)*1.6;p(x,s+a-2,1,2,'#eafcff');p(x,s+a,1,3,'#7fdbe8');p(x,s+a+3,1,2,'#46b7d0')}
    const bx=W*(W<200?.76:.3),b=Math.sin(bx*.11+t*1.4)*1.6;cx.drawImage(boat,Math.round(bx-9),Math.round(s-9+b));for(let i=0;i<10;i++){const q=(i*53+t*5)%W;p(q,s+10+(i*7)%16,3+i%4,1,'rgba(220,250,255,.5)')}}
  const D=m=>at('dive',m)-y,on=(Y,h)=>Y>-h&&Y<V+h,put=(s,x,Y,left)=>cx.drawImage(left?s:mir(s),Math.round(x),Math.round(Y));
  for(let i=0;i<6;i++){const Y=D(170+i*170)+(i%2?V*.22:-V*.2);if(!on(Y,40)||Y+y<w.top+26)continue;const left=i%2,span=W+80,b=t*(8+i*2)+i*77;for(let j=0;j<6;j++){const x=(b+(j*37)%60)%span-40;put(fishes[i%4],left?W-x:x,Y+((j*23)%30)-15+Math.sin(t*2+j)*2,left)}}
  let Y=D(420)+V*.12;if(on(Y,20)){const x=(t*6)%(W+60)-30;put(turtle,x,Y+Math.sin(t)*4)}
  Y=D(1500)-V*.12;if(on(Y,40))whale(cx,W+40-(t*7)%(W+150),Y,t);
  for(let i=0;i<5;i++){Y=D(850+i*260)+(i%2?-V*.2:V*.18)+Math.sin(t*.6+i)*6;if(on(Y,40))jelly(cx,W*(.12+((i*.37)%.8)),Y,5+i%3*2,t+i,i%2?['#b86be0','#eec0ff']:['#4ab8d8','#c4f6ff'])}
  for(let i=0;i<3;i++){Y=D(2700+i*1150)+(i%2?V*.26:-V*.22);if(!on(Y,30))continue;const left=i%2===0,x=(t*5+i*90)%(W+70)-35,X=left?W-x:x,f=.5+Math.sin(t*3+i)*.3;const lx=left?X+12:X+9;for(let r=9;r>2;r-=3){cx.fillStyle=`rgba(190,255,235,${f*.13})`;for(let q=-r;q<=r;q++){const w=Math.sqrt(r*r-q*q)|0;cx.fillRect(lx-w|0,Y+1+q|0,w*2+1,1)}}put(angler,X,Y,left)}
  if(y>w.H*.35)for(let i=0;i<16;i++){const a=Math.sin(t*(.6+i%5*.2)+i*2);if(a>.2)p((i*61+Math.sin(t*.3+i)*8)%W,((i*89-y*.4)%V+V)%V,1,1,['#7dfcff','#b0ffca','#ff9ef0'][i%3])}
}
function sky2(t,y,w,p){
  const{W,V}=st,D=m=>at('climb',m)-y,on=(Y,h)=>Y>-h&&Y<V+h,H=w.H;
  let Y=H-V-y;
  if(Y<V){for(let i=0;i<12;i++){const a=Math.sin(t*(1+i%4*.3)+i*1.9);if(a>.1){const X=W*((i*.381)%1)+Math.sin(t*.5+i)*9,q=Y+V*(.3+((i*.27)%.55))+Math.cos(t*.4+i*2)*7;p(X,q,1,1,a>.7?'#fffbd0':'#e8ff9a')}}
    const g=w.ground-y+V*.1;for(let i=0;i<5;i++){const a=(t*.5+i*.4)%1;p(W*.5-12+i*6+Math.sin(i*9)*9,g+(i%3-1)*3,3+a*4,1,`rgba(235,255,250,${.8-a*.7})`)}
    for(let i=0;i<5;i++){const u=(t*.05+i*.21)%1,X=W*(.15+i*.17)+Math.sin(t+i*3)*8;p(X,Y+V*u,2,1,i%2?'#8ed05a':'#c8e66a')}}
  for(let i=0;i<3;i++){Y=D(2600+i*1500);if(on(Y,30))for(let j=0;j<5;j++){const x=(t*(9+i*3)+i*60)%(W+80)-20;cx.drawImage(BIRD[(t*4+j|0)%2],Math.round(x-j*7),Math.round(Y+Math.abs(j-2)*-4+j*3))}}
  Y=D(10800);if(on(Y,20)){const x=(t*16)%(W+120)-40;for(let i=0;i<34;i++)p(x-6-i*2,Y+4,2,1,`rgba(255,255,255,${.7-i*.02})`);cx.drawImage(plane,Math.round(x),Math.round(Y))}
  Y=D(60000);if(on(Y,20))cx.drawImage(sat,Math.round((t*5+30)%(W+60)-30),Math.round(Y+Math.sin(t*.3)*5));
  if(y<V*2.4){for(let i=0;i<14;i++){const a=Math.sin(t*(1+i%3*.5)+i*3);if(a>.5)p((i*73)%W,((i*47)%(V*2)-y),1,1,'#fff')}const u=(t%7)/1.1;if(u<1){for(let i=0;i<12;i++)p(W*.75-u*70-i*-1.4,V*.2+u*34-i*.7-y,1,1,`rgba(255,255,255,${1-i*.08})`)}}
}
/* two krill talking by a fire, for the Talk pages */
let campBg=null;
function camp(c,t){
  const sc=3,W=Math.ceil(c.clientWidth/sc),V=Math.ceil(c.clientHeight/sc);if(!W||!V)return;
  if(c.width!==W||c.height!==V||!campBg||campBg.width!==W||campBg.height!==V){c.width=W;c.height=V;campBg=canvas(W,V);const g=campBg.getContext('2d'),img=g.createImageData(W,V),r=rng(9),p=pen(g);
    sky(img,W,V,0,V,[[0,'#0a1030'],[.45,'#1d2a63'],[.8,'#54458c'],[1,'#a85f8f']],12);g.putImageData(img,0,0);
    for(let i=0;i<W*V/170;i++)p(r()*W,r()*V*.6,1,1,r()<.7?'#7f8fd0':'#fff');const mr=Math.max(8,V*.12);ball(g,W*.86|0,V*.24|0,mr,mr,['#8d95b8','#c3c8da','#eceff6','#ffffff']);
    for(let l=0;l<2;l++)for(let i=0;i<W/11;i++){const x=(i+r())*11,h=V*(.5-l*.12)*(.6+r()*.6),b=V*.86;for(let j=0;j<h;j++){const w=(j%6+2)*(.5+j/h*1.25);p(x-w/2,b-h+j,w,1,l?'#0d1a38':'#26306a')}}
    for(let x=0;x<W;x++){const y=V*.8+noise(x*.05,2,3)*4|0;for(let q=y;q<V;q++)p(x,q,1,1,['#0a1a2c','#10283a','#1a3d40'][Math.max(0,Math.min(2,Math.floor((1-Math.abs(x/W-.5)*2.6)*2.6-(q-y)/V*3+bayer(x,q))))]);if(x%2)p(x,y-hash(x,3)*3,1,3,'#17383c')}
    const m=W/2|0,b=V*.9|0;for(const [d,k] of[[-9,1],[9,-1]])for(let i=0;i<13;i++)p(m+d+i*k,b-i*.25,2,3,i%4?'#6d4228':'#9c6840');for(let i=-2;i<3;i++)ball(g,m+i*6,b+4,3,2,['#3d4a4b','#6f7d7a','#b9c6b8'])}
  const g=c.getContext('2d'),p=pen(g),m=W/2|0,b=V*.9|0;g.drawImage(campBg,0,0);
  for(let R=34;R>8;R-=8){g.fillStyle='rgba(255,150,60,.07)';for(let q=-R;q<=R;q++){const w=Math.sqrt(R*R-q*q)|0;g.fillRect(m-w,b-8+q,w*2,1)}}
  for(let i=-6;i<=6;i++){const h=(15-Math.abs(i)*2)*(.7+noise(i*.7,t*7,1)*.6);for(let j=0;j<h;j++){const u=j/h;p(m+i+Math.sin(t*8+j*.5+i)*u*2,b-j,1,1,u<.3&&Math.abs(i)<4?'#fff3b0':u<.6?'#ffc23f':u<.85?'#ff7d2e':'#d93a35')}}
  for(let i=0;i<6;i++){const u=(t*.4+i*.17)%1;p(m+Math.sin(t*2+i*4)*7,b-14-u*34,1,1,u<.6?'#ffb03f':'#a0432f')}
  const o=Math.min(W*.3,46);krill(g,m-o,b-15,t,{});g.save();g.translate(m+o,0);g.scale(-1,1);krill(g,0,b-15,t+2,{});g.restore();
  const w=Math.floor(t/2.6)%2,x=m+(w?o-10:-o-8),y=b-47;p(x,y,22,11,'#fff');p(x-1,y+1,24,9,'#fff');p(w?x+14:x+5,y+11,4,2,'#fff');p(w?x+15:x+5,y+13,2,1,'#fff');for(let i=0;i<3;i++)if((t*3|0)%4>i)p(x+5+i*5,y+4,3,3,'#1d2a63');
}
const mc=new Map(),mir=s=>{let m=mc.get(s);if(!m)mc.set(s,m=flip(s));return m};
return{st,size,camp,mount(c){el=c;cx=c.getContext('2d');size(true);addEventListener('resize',()=>size());requestAnimationFrame(frame)},krill,cam,at};
})();
