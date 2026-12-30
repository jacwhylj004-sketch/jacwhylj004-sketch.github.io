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

/* ---------- the deep: one row of art pixels for every metre, drawn in slices as they come into view ---------- */
const DEEP=[[0,'#2c6b9c'],[45,'#265f91'],[110,'#1d5183'],[200,'#16436f'],[300,'#103255'],[430,'#0c2541'],[600,'#0a1d38'],[800,'#0b2039'],[1000,'#091730'],[1400,'#081128'],[1900,'#0a1030'],[2500,'#080b20'],[3100,'#07101f'],[3800,'#050b19'],[4600,'#090a1f'],[5400,'#050713'],[6200,'#0a0716'],[7000,'#04050e']].map(a=>[a[0],hex(a[1])]);
const deepAt=d=>{let i=0;while(i<DEEP.length-2&&d>DEEP[i+1][0])i++;const A=DEEP[i],B=DEEP[i+1],n=Math.max(3,Math.round((B[0]-A[0])/26)),u=Math.max(0,Math.min(1,(d-A[0])/(B[0]-A[0])))*n,f=Math.floor(u);return[mixc(A[1],B[1],Math.min(1,f/n)),mixc(A[1],B[1],Math.min(1,(f+1)/n)),u-f]};
const SLICE=256;
function sea(W,V){
  const SL=Math.round(V*.66),H=SL+7000+Math.round(V*.52),r=rng(11),edge=Math.min(W*.24,74),got=new Map();
  const spires=[],weeds=[],coral=[],glows=[];
  for(let d=430;d<6700;d+=60+r()*150){const side=r();spires.push([d,(side<.5?r()*.34:1-r()*.34)*W,7+r()*17,190+r()*330,r()*99])}
  for(let i=0;i<9+W/26;i++){const l=i%2;const d=120+r()*r()*330;weeds.push([l?r()*edge*1.15:W-r()*edge*1.15,d,Math.min(d-46-r()*24,60+r()*110),r()*99,r()])}
  for(let d=520;d<5200;d+=120+r()*210){const l=r()<.5;weeds.push([l?r()*edge*.8:W-r()*edge*.8,d,40+r()*70,r()*99,r()])}
  for(let i=0;i<8;i++){const l=i%2;coral.push([l?r()*edge*.5:W-r()*edge*.5,190+r()*230,11+r()*16,r()*99])}
  [[330,.5,'#2a6f8f'],[820,.6,'#1c5a78'],[1500,.35,'#243a78'],[2250,.62,'#45256e'],[3000,.4,'#1a5560'],[4400,.6,'#2b2468'],[5600,.4,'#4a1c50'],[6500,.55,'#123f55']].forEach(a=>glows.push([a[0],a[1]*W,hex(a[2]),Math.min(W*.42,120)]));
  const rays=[];for(let i=0;i<4+W/70;i++)rays.push([r()*W*1.3,6+r()*W*.06,.026+r()*.032]);
  const wallW=(d,s,k)=>{const v=noise(d*.0105,s,3)*.6+noise(d*.043,s,4)*.27+noise(d*.19,s,6)*.13;return(v*1.55-.45)*edge*k*Math.min(1,Math.max(0,(d-120)/260))};
  const sun=[W*.83,SL-V*.17,Math.max(9,Math.min(16,W*.05))];
  function draw(i){
    const y0=i*SLICE,c=canvas(W,SLICE),g=c.getContext('2d'),img=g.createImageData(W,SLICE),D=img.data;
    const put=(x,y,k,a=1)=>{x|=0;y=(y|0)-y0;if(x<0||x>=W||y<0||y>=SLICE)return;const o=(y*W+x)*4;D[o]+=(k[0]-D[o])*a;D[o+1]+=(k[1]-D[o+1])*a;D[o+2]+=(k[2]-D[o+2])*a};
    const dim=(x,y,m,b=0)=>{x|=0;y=(y|0)-y0;if(x<0||x>=W||y<0||y>=SLICE)return;const o=(y*W+x)*4;D[o]*=m;D[o+1]=D[o+1]*m+b*.5;D[o+2]=D[o+2]*m+b};
    if(y0<SL)sky(img,W,SLICE,-y0,SL-y0,[[0,'#7db4e0'],[.4,'#a3cdea'],[.72,'#c6dff0'],[1,'#dfeaf2']],7);
    for(let q=0;q<SLICE;q++){const y=y0+q,d=y-SL;if(d<0)continue;const[A,Z,f]=deepAt(d);
      for(let x=0;x<W;x++){const k=bayer(x,y)<f?Z:A,o=(q*W+x)*4;D[o]=k[0];D[o+1]=k[1];D[o+2]=k[2];D[o+3]=255}}
    // soft lit patches
    for(const[d,gx,k,R]of glows){const gy=SL+d;if(gy+R*.7<y0||gy-R*.7>y0+SLICE)continue;for(let y=Math.max(y0,gy-R*.7|0);y<Math.min(y0+SLICE,gy+R*.7);y++)for(let x=Math.max(0,gx-R|0);x<Math.min(W,gx+R);x++){const e=1-Math.hypot((x-gx)/R,(y-gy)/(R*.7));if(e>0){const s=Math.floor(e*5+bayer(x,y))/5;if(s>0)put(x,y,k,s*.38)}}}
    // light coming down from the surface
    if(y0<SL+330)for(const[x0,w,a]of rays)for(let y=Math.max(y0,SL+4);y<Math.min(y0+SLICE,SL+330);y++){const d=y-SL,f=1-d/330,n=w*(1+d/260);for(let i=0;i<n;i++)if(bayer(x0+i+640|0,y)<f*1.3)put(x0-d*.34+i,y,[150,212,235],a*2)}
    // stone, far then near
    for(const[d,sx,hw,h,s]of spires){if(SL+d+h<y0||SL+d>y0+SLICE)continue;for(let y=Math.max(y0,SL+d|0);y<Math.min(y0+SLICE,SL+d+h);y++){const j=y-SL-d,t=j/h,w=hw*Math.min(1,Math.pow(j/(hw*4.2),.62))*(.82+noise(y*.09,s,2)*.4),m=sx+(noise(y*.03,s,5)-.5)*7,fa=t<.55?1:1-(t-.55)/.45;for(let x=m-w|0;x<m+w;x++)if(bayer(x+64,y)<fa*1.05)dim(x,y,x<m-w+1.5?.88:.66)}}
    for(let q=0;q<SLICE;q++){const y=y0+q,d=y-SL;if(d<100)continue;for(const s of[0,1])for(const[k,m,sd]of[[1.35,.68,21],[.86,.4,57]]){const w=wallW(d,sd+s*16,k);for(let x=0;x<w;x++){const X=s?W-1-x:x;dim(X,y,x>w-1.6?m*1.32:noise(X*.21,y*.27,sd)>.66?m*1.13:m)}}}
    // weed: a stem with a leaf on each side, over and over
    for(const[wx,d,h,s,dark]of weeds){const yb=SL+d;if(yb<y0-6||yb-h>y0+SLICE+6)continue;const m=.42+dark*.2;for(let j=0;j<h;j++){const t=j/h,x=wx+Math.sin(j*.055+s)*4*t+Math.sin(j*.13+s)*1.2,y=yb-j;dim(x,y,m,3);dim(x+1,y,m,3);
        if(j%7===0&&j>5)for(const q of[-1,1]){const L=(9-t*5)*(.75+hash(j,q,s|0)*.5);for(let e=1;e<L;e++){const lx=x+q*e+(q>0?1:0),ly=y-3-e*.75;dim(lx,ly,m,3);if(e>1&&e<L-1){dim(lx,ly+1,m,3);dim(lx,ly-1,m,3)}}}}}
    for(const[cx0,d,z,s]of coral){const yb=SL+d;if(yb+4<y0||yb-z*2>y0+SLICE)continue;const br=(x,y,a,l,n)=>{for(let i=0;i<l;i++){x+=Math.cos(a);y+=Math.sin(a);for(let q=0;q<Math.max(1,n*.7);q++)dim(x+q,y,.5,2)}if(n>1)for(const k of[-.55,.1,.6])br(x,y,a+k+hash(n,k*9,s|0)*.3,l*.68,n-1)};br(cx0,yb,-1.57,z*.55,4);for(let x=-z*.7;x<z*.7;x++){const h=(1-(x/(z*.7))**2)*(9+noise(x*.3,s,2)*9);for(let y=0;y<h;y++)dim(cx0+x,yb+y,.5,2)}}
    // specks drifting in the dark
    const q=rng(700+i);for(let n=0;n<W*SLICE/620;n++){const y=y0+q()*SLICE,d=y-SL;if(d>8)put(q()*W,y,[178,214,236],.1+q()*.3)}
    g.putImageData(img,0,0);g.translate(0,-y0);const p=pen(g);
    if(y0<SL){const[sx,sy,sr]=sun;for(const[k,a]of[[3.1,.1],[2.2,.16],[1.5,.28]]){g.fillStyle=`rgba(255,236,160,${a})`;const R=sr*k;for(let y=-R|0;y<R;y++){const w=Math.sqrt(R*R-y*y)|0;g.fillRect(sx-w|0,sy+y|0,w*2,1)}}disc(p,sx|0,sy|0,sr,sr,'#ffd76a');disc(p,sx-1|0,sy-1|0,sr*.8,sr*.8,'#ffe48c');disc(p,sx-2|0,sy-2|0,sr*.5,sr*.5,'#fff0b4')}
    // a wreck lies on a shelf at the depth of the Titanic
    if(y0<SL+3990&&y0+SLICE>SL+3700){const ws=Math.min(W*.5,150),wx=W*.46,wy=SL+3846;
      for(let x=0;x<W;x++){const t=noise(x*.06,3,8)*7+Math.max(0,x-(wx+ws*.75))*.5;for(let y=0;y<64-t;y++)if(bayer(x,y)<1.04-(y/(64-t))**2)p(x,wy+t+y,1,1,'#030814');p(x,wy+t,1,1,'#12263c')}
      for(let j=0;j<ws*.17;j++){const t=j/(ws*.17);p(wx-ws*.5+t*ws*.09,wy-ws*.17+j+4,ws*.86-t*ws*.05-hash(j,1,2)*7,1,j<1?'#28496a':j%6===5?'#0a1a2e':'#0e243c')}
      for(let i=0;i<22;i++)if(hash(i,3,3)>.2)p(wx-ws*.42+i*ws*.034,wy-ws*.105,1,1,'#04101c');for(let i=0;i<18;i++)p(wx-ws*.36+i*ws*.038,wy-ws*.065,1,1,'#04101c');
      p(wx-ws*.26,wy-ws*.225,ws*.5,ws*.085,'#0c2136');p(wx-ws*.26,wy-ws*.225,ws*.5,1,'#234260');for(let i=0;i<13;i++)p(wx-ws*.24+i*ws*.037,wy-ws*.18,2,1,'#04101c');
      [[-.2,.13],[-.07,.15],[.07,.09]].forEach(([k,h])=>{p(wx+k*ws,wy-ws*(.225+h),ws*.055,ws*h,'#0b1e33');p(wx+k*ws,wy-ws*(.225+h),1,ws*h,'#234260');p(wx+k*ws,wy-ws*(.225+h),ws*.055,1,'#234260')});for(let j=0;j<ws*.3;j++)p(wx-ws*.4+j*.1,wy-ws*.17-j,1,1,'#1b3854');
      for(let i=0;i<40;i++){const x=wx-ws*.5+hash(i,1,7)*ws*.9;for(let j=0;j<2+hash(i,2,7)*6;j++)p(x,wy-ws*.15+j,1,1,'#3a3134')}}
    // the floor of the trench, with hot vents
    if(y0+SLICE>SL+6880){const F=SL+7000+V*.17,fl=x=>{const e=Math.abs(x/W-.5)*2;return F-noise(x*.05,1,5)*13-e*e*V*.15};for(let x=0;x<W;x++){const t=fl(x);for(let y=t|0;y<H;y++)p(x,y,1,1,bayer(x,y)<.4+noise(x*.12,y*.2,4)*.4?'#070b17':'#0a1120');p(x,t,1,1,'#1f3550')}
      [[.17,1],[.7,1.25],[.86,.75],[.4,.5]].forEach(([f,s])=>{const x=W*f,b=fl(x)+6,h=V*.13*s;for(let j=0;j<h;j++){const w=3+(1-j/h)*8*s+hash(j,f*9,1)*3;for(let i=0;i<w;i++)p(x-w/2+i,b-j,1,1,i<1?'#33475f':noise(i*.5,j*.3,f*9)>.6?'#1c2a3e':'#101a2a')}p(x-1,b-h,3,1,'#ffb45a');p(x-1,b-h+1,3,1,'#e0632f');p(x,b-h+2,1,2,'#8e3420');for(let i=0;i<9;i++){const q=x+(hash(i,2,f*20)-.5)*28*s,h=3+hash(i,4,f*20)*8|0;p(q,b-h+4,1,h,'#77899a');p(q,b-h+2,1,2,'#d8485c');p(q+1,b-h+3,1,1,'#8e2436')}})}
    return c;
  }
  return{H,top:SL,sun,slice(i){let c=got.get(i);if(!c){c=draw(i);got.set(i,c);if(got.size>12)got.delete(got.keys().next().value)}return c}};
}
/* clouds are laid over the sky so they can drift */
const puff=(s,seed)=>{const c=canvas(Math.ceil(s*3.4),Math.ceil(s*1.5)),g=c.getContext('2d'),r=rng(seed),p=pen(g),W=c.width,base=c.height-3,b=[];for(let i=0;i<7;i++){const t=(i+.5)/7;b.push([W*(.12+t*.76),s*(.2+Math.sin(t*Math.PI)*.38)*(.75+r()*.5)])}
  for(let x=0;x<W;x+=2)for(let y=0;y<base;y+=2){let l=0;for(const[bx,R]of b){const e=((x-bx)/(R*1.15))**2+((y-(base-R*.62))/R)**2;if(e<1)l=Math.max(l,1-e*.55+(base-y)/s*.3-(x-bx)/R*.1)}if(l>0)p(x,y,2,2,l>1?'#ffffff':l>.82?'#f3f6fa':l>.66?'#dfe6ee':'#c3cfdd')}
  for(let x=0;x<W;x+=2)if(g.getImageData(x,base-1,1,1).data[3])p(x,base-2,2,2,'#a9b9cc');return c};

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
  // a bright clearing behind the trees, with the far wood closing in at the sides and overhead
  const gx=W*.5,gy=G-V*.2,back=[['#256a66'],['#37837a'],['#5fa78f'],['#93cba4'],['#c5e4b2'],['#ebf2c2'],['#fbf8d6']].map(a=>hex(a[0]));
  for(let y=F-V*.34|0;y<G+6;y++){const f=Math.min(1,(y-(F-V*.34))/(V*.12));for(let x=0;x<W;x++){if(bayer(x,y)>f)continue;const e=Math.hypot((x-gx)/(W*.42),(y-gy)/(V*.36)),k=back[Math.max(0,Math.min(6,Math.floor((1.06-e)*6+bayer(x,y)*.7-.35)))];g.fillStyle=`rgb(${k})`;g.fillRect(x,y,1,1)}}
  const tl=['#2a7469','#348273','#45967f'];
  for(let i=0;i<Math.round(W/7);i++){const x=r()*W,e=Math.abs(x/W-.5)*2;if(e<.16)continue;const w=2+r()*3|0,top=F-V*.2,c=e>.62?'#2f7268':e>.34?'#4d9581':'#84bd9c';for(let y=top|0;y<G-2;y++)p(x+Math.sin(y*.02+i)*1.2,y,w,1,c);for(let k=0;k<5;k++){const y=F+V*(.05+r()*.3);for(let j=0;j<7;j++)p(x+(k%2?j+w:-j),y-j*.7,2,1,c)}}
  for(let i=0;i<Math.max(22,W/7);i++){const x=(i+.5)/Math.max(22,W/7),e=Math.abs(x-.5)*2,y=F+V*(-.02+Math.pow(e,1.7)*.2)+r()*V*.05;for(let k=0;k<3;k++)leaves(g,x*W+(r()-.5)*8,y-k*V*.09,Math.max(13,W*.055),V*.055,k?['#1d5a55','#256a62','#2f7a6d']:tl,r,.75)}
  for(let i=0;i<W/5;i++){const x=r()*W,e=Math.abs(x/W-.5)*2,h=4+e*V*.05+r()*5;leaves(g,x,G-h*.5,7+r()*6,h,e<.35?['#7fbf8c','#a6d79a','#cbe9a8']:['#2f7f5c','#45986a','#6fb97c'],r,.7)}
  // ground
  for(let y=G-6;y<H;y++){const t=(y-G)/(H-G);for(let x=0;x<W;x++){const e=Math.abs(x/W-.5)*2,l=.86-t*.34-e*.42+(noise(x*.09,y*.2,2)-.5)*.5+(noise(x*.5,y*.6,4)-.5)*.22,pl=['#0f3d2a','#16522f','#217038','#349044','#57b04f','#8dcf62'];if(y<G+noise(x*.12,1,1)*5-3)continue;p(x,y,1,1,pl[Math.max(0,Math.min(5,Math.floor(l*6+bayer(x,y)-.5)))])}}
  // path from pond to the front
  const px=W*.5,py=G+V*.1,pr=Math.min(W*.2,58),ph=Math.max(7,pr*.24);
  for(let y=py+ph*.6|0;y<H;y++){const t=(y-py)/(H-py),m=px+Math.sin(t*3.3)*W*.05,w=5+t*Math.min(30,W*.15);for(let x=m-w/2|0;x<m+w/2;x++){const k=noise(x*.3,y*.45,7),e=Math.min(x-(m-w/2),m+w/2-x);if(e<2&&hash(x,y)>.5)continue;p(x,y,1,1,e<2?'#8a6a3c':k>.66?'#e0c07e':k>.36?'#cba566':'#b08b4f')}}
  // pond
  disc(p,px|0,py+2|0,pr+4,ph+4,'#143f2f');disc(p,px|0,py|0,pr+2,ph+2,'#6f8f58');
  for(let y=-ph|0;y<=ph;y++){const w=pr*Math.sqrt(1-(y*y)/(ph*ph+1))|0;for(let x=-w;x<=w;x++){const l=.5-y/ph*.35+(noise((px+x)*.09,(py+y)*.5,5)-.5)*.9,pl=['#1c5f7e','#2a82a0','#46a9c0','#7fd2d8','#c9f5ee'];p(px+x,py+y,1,1,pl[Math.max(0,Math.min(4,Math.floor(l*5+bayer(px+x|0,py+y|0)-.5)))])}}
  for(let i=0;i<14;i++)p(px+(r()-.5)*pr*1.3,py+(r()-.5)*ph*1.2,2+r()*6,1,'#e9fffa');
  for(let i=0;i<6;i++){const a=r()*6.28,x=px+Math.cos(a)*pr*.68,y=py+Math.sin(a)*ph*.6;disc(p,x|0,y|0,4,1.4,'#3c9a55');p(x-3,y-1,4,1,'#7ccf70');if(i%2){p(x,y-3,2,2,'#ff9ec4');p(x+.5,y-3,1,1,'#fff')}}
  for(let i=0;i<Math.max(9,pr/5);i++){const a=r()*6.28,s=2+r()*4;ball(g,px+Math.cos(a)*(pr+3)|0,py+Math.sin(a)*(ph+2)|0,s*1.3,s,['#3d4a4b','#5f6d6a','#8b9a92','#b9c6b8'])}
  for(let i=0;i<W/5;i++){const a=3.3+r()*2.7;tuft(p,px+Math.cos(a)*(pr+5+r()*6),py+Math.sin(a)*(ph+3)+2,6+r()*6,['#1f6b3a','#3f9a48','#9bd968'],r)}
  for(let i=0;i<W/6;i++){const a=2.9+r()*3.5,x=px+Math.cos(a)*(pr+7+r()*12),y=py+Math.sin(a)*(ph+4);leaves(g,x,y,4+r()*5,3+r()*4,['#14502f','#2b7c3e','#5cae4c'],r,.9);if(r()<.4){const f=['#ff9ed2','#ffffff','#ffe36b','#ff6b6b'][r()*4|0];p(x,y-3,2,1,f);p(x+3,y-1,1,1,f)}}
  // grass and flowers, bigger towards the front
  const gr=[['#12482c','#1f6b38','#3b9648'],['#1d6a37','#38923f','#79c757'],['#0d3a25','#175430','#2a7a3d']];
  for(let i=0;i<W*2.4;i++){const y=G+6+Math.pow(i/(W*2.4),.8)*(H-G-4),t=(y-G)/(H-G),x=r()*W;if(Math.abs(x-px-Math.sin((y-py)/(H-py)*3.3)*W*.05)<(5+t*Math.min(30,W*.15))*.5+1&&y>py)continue;if(((x-px)/(pr+3))**2+((y-py-3)/(ph+7))**2<1)continue;
    tuft(p,x,y,2+t*7*(.6+r()*.7),gr[Math.abs(x/W-.5)>.36?2:r()*2|0],r);if(r()<.05){const f=['#ffffff','#ff9ed2','#ffe36b','#b79bff'][r()*4|0],h=3+t*6;p(x,y-h,1,h,'#2c7d3c');p(x-1,y-h,3,1,f);p(x,y-h-1,1,3,f);p(x,y-h,1,1,'#fff3a8')}}
  // great trunks either side, running up into the canopy
  const bark=['#180f0e','#291a16','#40291e','#5b3a27','#785034','#a0744c'],far=['#23322c','#31443a','#435a49','#566f58','#6c8767','#86a077'],midb=['#1b1815','#2c2520','#42352a','#594736','#735c45','#94795a'],mo=['#1a4a2a','#2d7037','#57a044'];
  const big=W>230,tw=Math.max(17,Math.min(40,W*.115)),top=F-V*.92,nT=W*(big?.03:.02);
  for(const[x,w,b,pl,sd]of[[.33,.24,-.005,far,13],[.665,.22,-.008,far,14],[.255,.36,.03,midb,3],[.735,.33,.025,midb,6],[.17,.5,.07,bark,11],[.845,.56,.06,bark,12]]){trunk(g,W*x,tw*w*1.25,top,G+V*b,pl,sd,.7,sd>10&&sd<13?mo:null)}
  trunk(g,nT,tw*1.5,top,G+V*.2,bark,1,.9,mo);trunk(g,W-nT*.6,tw*1.4,top,G+V*.24,bark,8,.9,mo);
  [[.045,1,F+V*.36,1],[.955,-1,F+V*.44,1.15]].forEach(([x,s,y,k])=>{for(let i=0;i<3;i++){const X=W*x+s*tw*.6,Y=y+i*10*k,R=[7,9,6][i]*k;for(let j=0;j<5;j++){const w=R*Math.sqrt(1-Math.pow(j/5,2)*.9);p(s<0?X-w:X,Y+j-3,w,1,['#ffcf8f','#ffa95c','#e07c3e','#a94c26','#6b2c1a'][j])}}});
  // boughs
  const bough=(x,y,s,L)=>{for(let i=0;i<L;i++){const h=Math.max(2,6*(1-i/L)),q=y-i*.32+Math.sin(i*.12)*3;p(x+s*i,q,1,h,'#523324');p(x+s*i,q,1,1,'#9c6840');p(x+s*i,q+h,1,1,'#1f130f')}};
  bough(W*.05,F+V*.2,1,W*.24);bough(W*.96,F+V*.08,-1,W*.2);bough(W*.05,F-V*.3,1,W*.3);bough(W*.96,F-V*.42,-1,W*.32);
  const lf=['#0b2f27','#114334','#1b5c3c','#2c7a45','#4a9a4d','#7fbf58'];
  const cl=(x,y,s)=>leaves(g,W*x,F+V*y,s*1.45,s,lf,r,1);const s0=Math.max(17,Math.min(42,W*.14));
  cl(.02,.03,s0);cl(.17,.01,s0*1.05);cl(.3,.05,s0*.72);cl(.98,-.02,s0);cl(.86,-.03,s0*1.1);cl(.72,-.0,s0*.7);cl(.5,-.2,s0*.7);cl(.27,.13,s0*.36);cl(.83,.2,s0*.3);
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
const oldBoat=spr(BOAT,{r:'#ff4458',m:'#5a3a24',w:'#f6ead2',b:'#58b9e0',d:'#8a5a34',c:'#c9803f',e:'#7a4626'});
const BIRD=[['o...o','.o.o.','..o..'],['.....','ooooo','..o..']].map(a=>spr(a,{o:'#28476b'}));
const PLANE=['...............o....','ww...........oww....','.ww........owww.....','.wwwwwwwwwwwwwwwwww.','.rwwbwbwbwbwbwbwwbbw','..wwwwwwwwwwwwwwwww.','......owww..........','.....oww............'];
const plane=spr(PLANE,{w:'#f4f8ff',o:'#b8c6dc',r:'#ff4d6d',b:'#3b6fae'});
const SAT=['bbbbb...ww...bbbbb','bcbcb..wwww..bcbcb','bbbbbyywwwwyybbbbb','bcbcb..wwww..bcbcb','bbbbb...ww...bbbbb'];
const sat=spr(SAT,{b:'#2d5fd0',c:'#7fb0ff',w:'#e6ecf8',y:'#ffcf5a'});
function jelly(g,x,y,s,t,c){const p=pen(g),k=Math.sin(t*2)*1.2;for(let j=0;j<s;j++){const w=Math.sqrt(1-((s-1-j)/s)**2)*(s+k);p(x-w,y+j,w*2,1,j<s*.4?c[1]:c[0])}for(let i=-2;i<=2;i++)for(let j=0;j<s*1.7;j++)p(x+i*s*.36+Math.sin(j*.5+t*2.4+i)*1.2,y+s+j,1,1,j%4?c[0]:c[1])}
function whale(g,x,y,t){const p=pen(g);for(let i=0;i<62;i++){const u=i/62,h=u<.75?Math.sin(Math.min(1,u*1.5+.12)*Math.PI*.62)*13:13*(1-(u-.75)*3.4),b=Math.sin(t+u*3)*u*u*5;p(x+i,y-h*.55+b,1,Math.max(2,h),'#16385f');p(x+i,y-h*.55+b,1,1,'#2e6390');if(u<.6)p(x+i,y+h*.24+b,1,h*.2,'#3a6c94')}const b=Math.sin(t+3)*5;for(let j=0;j<8;j++){p(x+61+j,y-j*.9+b,3,1,'#16385f');p(x+61+j,y+j*.7+b,3,1,'#16385f')}p(x+7,y-1,1,1,'#d8f0ff');p(x+20,y+5,9,2,'#102c4c');p(x+22,y+7,6,2,'#102c4c')}

/* the krill: curled up, red, very small. Drawn one screen pixel at a time so the fine parts stay fine */
const KR=[{line:'#4f0817',dark:'#9b1230',mid:'#d51f3f',lite:'#ff4d5e',hi:'#ff9a98',fine:'#c01836'},{line:'#7a1f45',dark:'#c93a72',mid:'#ff6b9c',lite:'#ff97ba',hi:'#ffd2e0',fine:'#e0558a'}];
const xmas=(d=>d.getMonth()===11||d.getMonth()===0&&d.getDate()<7)(new Date());
function krill(g,x,y,t,{lift=false,n=3,s=1,wow=0,left=false,glow=true}={}){
  const c=krill.c||(krill.c=canvas(64,64)),k=c.getContext('2d'),p=pen(k),K=KR[lift?1:0];k.clearRect(0,0,64,64);
  const curl=(lift?2.1:3.75)+Math.sin(t*(wow?13:3.2))*(.12+wow*.3),R0=lift?15:9.4,a0=lift?-1.15:-.62,cx0=lift?27:30,cy0=lift?45:32,N=26,pts=[];
  for(let i=0;i<N;i++){const u=i/(N-1),a=a0-u*curl,R=R0*(1-u*(lift?.05:.2));pts.push([cx0+Math.cos(a)*R,cy0+Math.sin(a)*R*(lift?.92:1),(u<.34?5.1-u*1.4:4.6-(u-.34)*4.6),a])}
  const T=pts[N-1],H=pts[0],px=(X,Y,c)=>p(X,Y,1,1,c);
  // tail fan
  {const q=T[3]-1.57;for(const[f,l]of[[-.75,8],[-.38,9],[0,10],[.38,9],[.75,8]])for(let j=1;j<l;j+=.5){const X=T[0]+Math.cos(q+f)*j,Y=T[1]+Math.sin(q+f)*j;px(X,Y,j>l-2?K.hi:f%.7?K.mid:K.lite);if(j>3)px(X+Math.sin(q+f)*.9,Y-Math.cos(q+f)*.9,K.dark)}}
  // swimming legs, tucked inside the curl, always beating
  for(let i=4;i<N-3;i+=2){const q=pts[i],w=Math.sin(t*(wow?22:8)-i*.6)*.35,l=i<11?8:5.5,a=q[3]+3.14+w+(i<11?.45:.2);for(let j=0;j<l;j++)px(q[0]+Math.cos(a)*(q[2]-1+j*.85),q[1]+Math.sin(a)*(q[2]-1+j*.85),j<2?K.dark:K.fine)}
  // two long feelers sweeping back over the body, two short ones in front
  for(const[l,b,o]of[[34,.075,0],[29,.092,-.25]]){let a=lift?-.5+o:-1.05+o,X=H[0]+3,Y=H[1]-2;for(let j=0;j<l;j++){px(X,Y,j%7===6?K.lite:K.fine);a-=b*(lift?.35:1)+Math.sin(t*2.4+j*.2)*.012;X+=Math.cos(a)*.95;Y+=Math.sin(a)*.95}}
  for(const o of[.1,.55])for(let j=0;j<8;j++)px(H[0]+5+j,H[1]+1+j*o+Math.sin(t*4+j*.5)*.6,K.lite);
  // body: outline, shade, plates
  for(const q of pts)disc(p,Math.round(q[0]),Math.round(q[1]),q[2]+.9,q[2]+.9,K.line);
  for(let i=N-1;i>=0;i--){const q=pts[i];disc(p,Math.round(q[0]),Math.round(q[1]),q[2],q[2],K.dark)}
  for(let i=N-1;i>=0;i--){const q=pts[i],b=i>8&&(i%4===0),ox=Math.cos(q[3])*q[2]*.24,oy=Math.sin(q[3])*q[2]*.24;if(!b)disc(p,Math.round(q[0]+ox),Math.round(q[1]+oy),q[2]*.72,q[2]*.72,K.mid)}
  for(let i=N-2;i>=0;i--){const q=pts[i],b=i>8&&(i%4===0),f=q[2]*.62;if(!b){px(q[0]+Math.cos(q[3])*f,q[1]+Math.sin(q[3])*f,K.lite);if(i%4===2)px(q[0]+Math.cos(q[3])*(f+.9),q[1]+Math.sin(q[3])*(f+.9),K.hi)}}
  // snout and eye
  for(let j=0;j<5;j++)px(H[0]+4+j,H[1]-1-j*.2,j<3?K.mid:K.lite);
  {const X=Math.round(H[0]+3),Y=Math.round(H[1]);p(X-1,Y-1,3,3,'#16060c');px(X,Y-1,'#fff')}
  if(xmas&&!lift){const X=Math.round(H[0]),Y=Math.round(H[1]-5);for(let j=-1;j<9;j++){const w=10-Math.max(0,j);p(X-5+j*.9,Y-j,w,1,'#5c0818')}for(let j=0;j<8;j++){const w=8-j;p(X-4+j*.9,Y-j,w,1,j%3===2?'#c0142e':'#ee2440')}p(X-5,Y+1,11,2,'#fff');p(X-5,Y+2,11,1,'#cfdcea');p(X+4,Y-9,3,3,'#fff')}
  g.save();g.translate(Math.round(x),Math.round(y));if(left)g.scale(-1,1);
  if(glow&&!lift){const r=g.createRadialGradient(0,0,4,0,0,36*s);r.addColorStop(0,'rgba(255,30,70,.42)');r.addColorStop(.5,'rgba(255,30,70,.13)');r.addColorStop(1,'rgba(255,30,70,0)');g.fillStyle=r;g.fillRect(-36*s,-36*s,72*s,72*s)}
  if(lift){const P=pen(g),cs=[['#ff5a3c','#ffb08e','#b52c1f'],['#4dc9f5','#c8f4ff','#1c7fb4'],['#ffc23a','#fff0b0','#c78212']],bx=[-7,7,0],by=[-27,-26,-34];
    for(let i=0;i<n;i++){const sx=Math.sin(t*1.3+i*2)*1.1,X=Math.round(bx[i]*s+sx),Y=Math.round(by[i]*s+Math.sin(t*1.7+i)*.8);for(let j=0;j<1;j+=.05)P(X*(1-j),Y+6*s+(-6*s-Y-6*s)*j,1,1,'#e6eef6');disc(P,X,Y,6.6*s,7.4*s,'#2a1420');disc(P,X,Y,5.7*s,6.5*s,cs[i][2]);disc(P,X-1,Y-1,4.7*s,5.4*s,cs[i][0]);P(X-3*s,Y-4*s,2*s,2*s,cs[i][1]);P(X-1,Y+7*s,2,2,cs[i][2])}}
  g.imageSmoothingEnabled=false;g.drawImage(c,0,0,64,64,Math.round(-29*s),Math.round((lift?-34:-32)*s),64*s,64*s);g.restore();
}

/* ---------- the stage: scenery on one canvas at two screen pixels a dot, small things on another at one ---------- */
const st={k:'dive',m:0,to:0,W:0,V:0,w:0,h:0,scale:2,world:{},t:0,kr:null,bub:[],dots:[],wow:0,lives:3,view:'home',off:.5,deepUI:false,krill:{x:-99,y:0,vx:0,vy:0,tx:0,ty:0,next:0,left:false}};
let el,cx,fe,fx,last=0,full=0,tween=null;
const frac=(k,m)=>m<14000?m/14000*.72:Math.min(1,.72+(m-14000)/86000*.28);
const VIEW={home:.56,ask:.25,mid:.52};
function size(force){
  const w=innerWidth,h=innerHeight;if(!force&&w===full.w&&h<=full.h)return; // ignore the keyboard opening
  full={w,h};const sc=2;st.scale=sc;st.w=w;st.h=h;st.W=Math.ceil(w/sc);st.V=Math.ceil(h/sc);el.width=st.W;el.height=st.V;el.style.width=st.W*sc+'px';el.style.height=st.V*sc+'px';fe.width=w;fe.height=h;fe.style.width=w+'px';fe.style.height=h+'px';st.world={};
}
const world=(k=st.k)=>st.world[k]||(st.world[k]=(k==='dive'?sea:forest)(st.W,st.V));
const cam=()=>{const w=world();if(st.k==='dive')return Math.round(Math.max(0,Math.min(w.H-st.V,w.top+st.m-st.V*st.off)));return Math.round((1-frac(st.k,st.m))*(w.H-st.V))};
/* where a depth or height sits on the screen, in screen pixels */
const at=(k,m)=>{const w=world(k);return k==='dive'?w.top+m:(1-frac(k,m))*(w.H-st.V)+st.V*.5};
const yOf=m=>(at(st.k,m)-cam())*st.scale;
const ease=u=>u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;
/* sink or float to a point, taking longer the further it is */
function go(m,ms){st.to=m;tween=ms?{a:st.m,b:m,t:0,d:ms/1000}:null;if(!ms)st.m=m}
function burst(x,y,c){for(let i=0;i<34;i++){const a=Math.random()*6.28,v=20+Math.random()*90;st.dots.push([x,y,Math.cos(a)*v,Math.sin(a)*v,.5+Math.random()*.7,c,Math.random()<.3?3:2])}}
function ring(p,x,y,r,c){x=Math.round(x);y=Math.round(y);if(r<1.5){p(x,y,2,2,c);return}let a=Math.round(r),b=0,e=1-a;while(a>=b){for(const[i,j]of[[a,b],[b,a],[-b,a],[-a,b],[-a,-b],[-b,-a],[b,-a],[a,-b]])p(x+i,y+j,1,1,c);b++;if(e<0)e+=2*b+1;else{a--;e+=2*(b-a)+1}}}
function shadowFish(p,x,y,s,left,c){const f=left?-1:1;for(let i=-9;i<=9;i++){const h=Math.sqrt(Math.max(0,1-(i*i)/85))*3.6*s;p(x+i*s*f,y-h,Math.max(1,s),h*2,c)}for(let i=0;i<5;i++)p(x-(9+i)*s*f,y-(1+i*.7)*s,Math.max(1,s),(2+i*1.4)*s,c);p(x-1*s*f,y-5*s,3*s,2*s,c);p(x+6*s*f,y-1.4*s,1,1,'rgba(190,215,235,.55)')}
const blub=document.createElement('div');blub.className='blub';blub.textContent='blub!';blub.hidden=true;
function swim(dt,t){
  const K=st.krill,a=st.kr&&st.kr();if(!a){K.off=true;blub.hidden=true;return}
  const lift=st.k==='climb';if(K.off||K.x<-50){K.x=K.tx=(a.x0+a.x1)/2;K.y=K.ty=(a.y0+a.y1)/2;K.off=false}
  if(st.wow>.2){K.tx=st.w/2;K.ty=st.h*(lift?.34:.5);K.next=t+.6}
  else if(t>K.next||K.tx<a.x0-2||K.tx>a.x1+2||K.ty<a.y0-2||K.ty>a.y1+2){K.tx=a.x0+Math.random()*(a.x1-a.x0);K.ty=a.y0+Math.random()*(a.y1-a.y0);K.next=t+2.5+Math.random()*3;if(Math.random()<.22&&!lift){K.say=t+1.3;bubbles(3)}}
  const q=st.wow>.2?5:lift?.7:1.1;K.vx+=((K.tx-K.x)*q-K.vx)*Math.min(1,dt*2.6);K.vy+=((K.ty-K.y)*q-K.vy)*Math.min(1,dt*2.6);K.x+=K.vx*dt;K.y+=K.vy*dt;if(Math.abs(K.vx)>5)K.left=K.vx<0;
  krill(fx,K.x,K.y+Math.sin(t*1.8)*3,t,{lift,n:st.lives,wow:st.wow,left:K.left});
  const on=t<(K.say||0)&&!st.wow;blub.hidden=!on;if(on)blub.style.transform=`translate(${Math.round(K.x+16)}px,${Math.round(K.y-36)}px)`;
}
function bubbles(n){const K=st.krill;for(let i=0;i<n;i++)st.bub.push([K.x+(Math.random()-.5)*26,K.y-8+(Math.random()-.5)*16,1+Math.random()*4])}
function frame(now){
  requestAnimationFrame(frame);fe.hidden=el.hidden;if(document.hidden||el.hidden){blub.hidden=true;return}
  const dt=Math.min(.05,(now-last)/1000);if(dt<.0135)return;last=now;st.t+=dt;const t=st.t;
  if(tween){tween.t+=dt;const u=Math.min(1,tween.t/tween.d);st.m=tween.a+(tween.b-tween.a)*ease(u);st.wow=Math.min(1,st.wow+dt*4);if(u>=1){st.m=tween.b;tween=null}}
  else if(st.m!==st.to){const d=st.to-st.m,v=Math.max(Math.abs(d)*3,200)*dt;st.m=Math.abs(d)<=v?st.to:st.m+Math.sign(d)*v}
  else st.wow=Math.max(0,st.wow-dt*2.4);
  const f=VIEW[st.view]-st.off;st.off+=Math.abs(f)<.002?f:f*Math.min(1,dt*3);
  const w=world(),y=cam(),{W,V}=st,p=pen(cx),q=pen(fx);fx.clearRect(0,0,st.w,st.h);
  if(st.k==='dive'){for(let i=Math.floor(y/SLICE);i*SLICE<y+V;i++)cx.drawImage(w.slice(i),0,i*SLICE-y);sea2(t,y,w,p,q)}
  else{cx.drawImage(w.c,0,y,W,V,0,0,W,V);sky2(t,y,w,p)}
  if(st.k==='dive'&&Math.random()<dt*(1.1+st.wow*22)&&y+V>w.top+30)st.wow>.2?bubbles(1):st.bub.push([Math.random()*st.w,st.h*(.55+Math.random()*.5),1+Math.random()*3.6]);
  if(st.k==='dive'){const top=(w.top-y)*2+6;st.bub=st.bub.filter(b=>{b[1]-=dt*(26+b[2]*9)+(tween?(tween.b-tween.a)/tween.d*dt*1.4:0);b[0]+=Math.sin(t*3+b[2]*9)*.3;ring(q,b[0],b[1],b[2],'rgba(170,215,240,.62)');return b[1]>-8&&b[1]>top})}else st.bub=[];
  st.dots=st.dots.filter(d=>{d[4]-=dt;d[0]+=d[2]*dt;d[1]+=d[3]*dt;d[3]-=30*dt;fx.globalAlpha=Math.max(0,Math.min(1,d[4]*2));q(d[0],d[1],d[6],d[6],d[5]);fx.globalAlpha=1;return d[4]>0});
  swim(dt,t);st.tick&&st.tick();
}
const BOATS=['.....r................','.....rrr..............','.....rrrrr............','.....rrr..............','.....p................','.....p......ww........','.....p.....wwww.......','.....p.....wlwl.......','..hh.p..hhhwwwwhhhh...','oooooooooooooooooooooo','.odddddddddddddddddo..','..ooooooooooooooooo...'];
const boatS=spr(BOATS,{r:'#ff4d7f',p:'#1a2536',w:'#243349',l:'#f3c96a',h:'#2f425c',o:'#0f1826',d:'#1b2a3e'});
const CL=[puff(20,3),puff(27,8),puff(15,5),puff(23,12)];
function sea2(t,y,w,p,q){
  const{W,V}=st,D=m=>w.top+m-y,on=(Y,h)=>Y>-h&&Y<V+h,put=(s,x,Y,left)=>cx.drawImage(left?s:mir(s),Math.round(x),Math.round(Y));
  if(y<w.top+8){const s=w.top-y,n=Math.max(4,Math.round(W/62));
    for(let i=0;i<n*2;i++){const c=CL[i%4],sp=W+90,x=((i*.618*sp+t*(1.1+i%3*.5))%sp)-60,Y=s-V*(.1+((i*.37)%.5));if(Y>-30)cx.drawImage(c,Math.round(x),Math.round(Y))}
    const wave=x=>Math.round(Math.sin(x*.045+t*1.1)*1.5+Math.sin(x*.021-t*.7)*1.6);const bx=Math.round(W*.27),b=wave(bx+10);cx.drawImage(boatS,bx,s-10+b);
    for(let x=0;x<W;x++){const a=wave(x);p(x,s+a,1,9,'#2c6b9c');p(x,s+a,1,1,'#dceaf4');p(x,s+a+1,1,1,'#6fa3c8');p(x,s+a+2,1,2,'#3f80b0')}
    for(let i=0;i<W/9;i++){const x=(i*53+t*4)%W,a=.14+.12*Math.sin(t*2+i);p(x,s+10+(i*17)%40,3+i%6,1,`rgba(160,210,235,${a})`)}}
  // black fish crossing, thinning out as it gets darker
  for(let i=0;i<34;i++){const m=18+i*46+(i%3)*17,Y=D(m)*2;if(!on(Y/2,12))continue;const left=i%2,span=st.w+80,x=((i*137+t*(11+i%4*5))%span)-40;shadowFish(q,left?st.w-x:x,Y+Math.sin(t+i)*4,.75+(i%4)*.17,left,m<500?'rgba(6,16,32,.86)':'rgba(2,6,14,.8)')}
  let Y=D(260);if(on(Y,20)){const x=(t*5)%(W+90)-30;cx.globalAlpha=.55;put(turtle,x,Y+Math.sin(t)*4);cx.globalAlpha=1}
  Y=D(1010);if(on(Y,40)){cx.globalAlpha=.42;whale(cx,W+40-(t*7)%(W+190),Y,t);cx.globalAlpha=1}
  for(let i=0;i<12;i++){Y=D(520+i*225)+Math.sin(t*.6+i)*7;if(on(Y,40)){cx.globalAlpha=.62;jelly(cx,W*(.1+((i*.37)%.82)),Y,4+i%3*2,t+i,i%2?['#7a4aa8','#c9a0ea']:['#2f7f9f','#9fdcec']);cx.globalAlpha=1}}
  for(let i=0;i<9;i++){Y=D(1250+i*560);if(!on(Y,30))continue;const left=i%2===0,x=(t*5+i*90)%(W+70)-35,X=left?W-x:x,f=.5+Math.sin(t*3+i)*.3,lx=left?X+12:X+9;for(let r=11;r>2;r-=3){cx.fillStyle=`rgba(190,255,235,${f*.13})`;for(let k=-r;k<=r;k++){const n=Math.sqrt(r*r-k*k)|0;cx.fillRect(lx-n|0,Y+1+k|0,n*2+1,1)}}cx.globalAlpha=.85;put(angler,X,Y,left);cx.globalAlpha=1}
  if(st.m>900)for(let i=0;i<26;i++){const a=Math.sin(t*(.6+i%5*.2)+i*2);if(a>.1)q((i*61+Math.sin(t*.3+i)*8)%st.w,((i*89-y*.8)%st.h+st.h)%st.h,2,2,['rgba(110,235,250,.8)','rgba(170,250,195,.7)','rgba(250,150,235,.7)'][i%3])}
  // the sounder's trace, while the clock runs
  if(st.sonar)for(let i=0;i<Math.min(16,st.w/27);i++){const u=((t*.35+i/16)%1),k=Math.sin(u*3.14);q(st.w*.1+i*27,st.h*.76+Math.sin(i*.62+t*1.2)*21,4,4,`rgba(60,190,210,${.12+k*.55})`)}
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
  const sc=2,W=Math.ceil(c.clientWidth/sc),V=Math.ceil(c.clientHeight/sc);if(!W||!V)return;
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
  const o=Math.min(W*.3,46);krill(g,m-o,b-15,t,{glow:false});krill(g,m+o,b-15,t+2,{left:true,glow:false});
  const w=Math.floor(t/2.6)%2,x=m+(w?o-10:-o-8),y=b-47;p(x,y,22,11,'#fff');p(x-1,y+1,24,9,'#fff');p(w?x+14:x+5,y+11,4,2,'#fff');p(w?x+15:x+5,y+13,2,1,'#fff');for(let i=0;i<3;i++)if((t*3|0)%4>i)p(x+5+i*5,y+4,3,3,'#1d2a63');
}
const mc=new Map(),mir=s=>{let m=mc.get(s);if(!m)mc.set(s,m=flip(s));return m};
return{st,size,camp,go,burst,yOf,bubbles,mount(c){el=c;cx=c.getContext('2d');fe=document.createElement('canvas');fe.id='fine';fe.setAttribute('aria-hidden','true');c.after(fe,blub);fx=fe.getContext('2d');size(true);addEventListener('resize',()=>size());requestAnimationFrame(frame)},krill,cam,at};
})();
