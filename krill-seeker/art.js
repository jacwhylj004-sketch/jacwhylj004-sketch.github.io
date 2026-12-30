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
  for(let i=0;i<11+W/22;i++){const l=i%2;const d=120+r()*r()*330;weeds.push([l?r()*edge*1.15:W-r()*edge*1.15,d,Math.min(d-46-r()*24,60+r()*110),r()*99,r()])}
  for(let d=520;d<5200;d+=120+r()*210){const l=r()<.5;weeds.push([l?r()*edge*.8:W-r()*edge*.8,d,40+r()*70,r()*99,r()])}
  for(let i=0;i<8;i++){const l=i%2;coral.push([l?r()*edge*.5:W-r()*edge*.5,190+r()*230,11+r()*16,r()*99])}
  [[330,.5,'#2a6f8f'],[820,.6,'#1c5a78'],[1500,.35,'#243a78'],[2250,.62,'#45256e'],[3000,.4,'#1a5560'],[4400,.6,'#2b2468'],[5600,.4,'#4a1c50'],[6500,.55,'#123f55']].forEach(a=>glows.push([a[0],a[1]*W,hex(a[2]),Math.min(W*.42,120)]));
  const grow=[];for(let d=230;d<6700;d+=26+r()*(d<1200?46:120)){const s=r()<.5?0:1;grow.push([s,d,r(),r()*5|0,r()*99|0])}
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
    for(let q=0;q<SLICE;q++){const y=y0+q,d=y-SL;if(d<100)continue;for(const s of[0,1]){
        const w1=wallW(d,21+s*16,1.42);for(let x=0;x<w1;x++){const X=s?W-1-x:x;dim(X,y,x>w1-1.6?1.02:noise(X*.21,y*.27,21)>.62?.8:.7)}
        const w=wallW(d,57+s*16,.92),up=w-wallW(d-3,57+s*16,.92),o1=(q*W)*4,lit=Math.max(.2,1-d/3200);for(let x=0;x<w;x++){const X=s?W-1-x:x,o=o1+X*4,e=w-x;
          const crack=noise(X*.09+y*.03,y*.055,58),grain=noise(X*.4,y*.34,59),slab=noise(X*.05,y*.16,60);
          let l=.34+(slab-.5)*.75+(grain-.5)*.42+(up>.7?.34:up<-.9?-.2:0)*(e<9?1:.45)+(e<2?.3:e<4?.12:0)-Math.min(.3,(e-4)*.008);if(Math.abs(crack-.5)<.022)l-=.42;
          const i=Math.max(0,Math.min(5,Math.floor(l*6+(bayer(X,y)-.5)*.8))),m=[.24,.42,.66,.95,1.3,1.8][i],z=[4,8,13,20,30,44][i]*lit;D[o]=D[o]*m*.86+z*.5;D[o+1]=D[o+1]*m*.93+z*.9;D[o+2]=D[o+2]*m*.94+z}}}
    for(const[cx0,d,z,s]of coral){const yb=SL+d;if(yb+4<y0||yb-z*2>y0+SLICE)continue;const br=(x,y,a,l,n)=>{for(let i=0;i<l;i++){x+=Math.cos(a);y+=Math.sin(a);for(let q=0;q<Math.max(1,n*.7);q++)dim(x+q,y,.5,2)}if(n>1)for(const k of[-.55,.1,.6])br(x,y,a+k+hash(n,k*9,s|0)*.3,l*.68,n-1)};br(cx0,yb,-1.57,z*.55,4);for(let x=-z*.7;x<z*.7;x++){const h=(1-(x/(z*.7))**2)*(9+noise(x*.3,s,2)*9);for(let y=0;y<h;y++)dim(cx0+x,yb+y,.5,2)}}
    // corals, sponges and worms on the ledges; the deeper ones make their own light
    for(const[s,d,z,k,sd]of grow){if(SL+d<y0-4||SL+d-34>y0+SLICE)continue;const w=wallW(d,57+s*16,.92);if(w<3)continue;const f=s?-1:1,X=(s?W-1-w:w)-f*2,Y=SL+d,deep=d>900,fade=deep?1:Math.max(.42,1-d/1500),mixd=c=>{const[A]=deepAt(Math.min(d,3000));return mixc(A,hex(c),fade)},h=(5+z*9)*(W>300?1.3:1);
      if(k===0){const c=[['#ff6a5c','#ffb09a'],['#e8559a','#ffa9cf'],['#ff9d3f','#ffd596']][sd%3].map(mixd),br=(x,y,a,l,n)=>{for(let i=0;i<l;i++){x+=Math.cos(a);y+=Math.sin(a);put(x,y,c[0]);if(n>2)put(x+1,y,c[0]);if(i>l-2&&n<2)put(x,y,c[1])}if(n>0)for(const q of[-.5,.12,.55])br(x,y,a+q,l*.68,n-1)};br(X,Y,-1.57+f*.55,h*.42,3)}
      else if(k===1){const c=[['#7a4fc0','#b28cf0','#3f2673'],['#2f9d94','#7fe3d2','#14544f']][sd%2].map(mixd);for(let t=0;t<3+z*2;t++){const L=h*(.45+hash(t,sd)*.5),bx=X+f*(t*3.2-3);for(let j=0;j<L;j++)for(let q=0;q<3;q++)put(bx+f*j*.35+q,Y-j,q===0?c[1]:q===2?c[2]:c[0]);put(bx+f*L*.35+1,Y-L,c[2])}}
      else if(k===2){const c=[['#f2617a','#ffc2cc'],['#57c7e8','#d3f6ff'],['#e8c34f','#fff0b0']][sd%3].map(mixd);for(let t=-5;t<=5;t++){const L=h*.5*(1-Math.abs(t)*.05);for(let j=0;j<L;j++)put(X+f*2+t*(.45+j*.09),Y-j,j>L-2?c[1]:c[0])}}
      else if(k===3){const R=2+z*4,c=['#1f6a5a','#36957a','#74cfa2'].map(mixd);for(let y=-R;y<=R*.4;y++)for(let x=-R*1.3;x<=R*1.3;x++)if((x/1.3)**2+y*y<R*R)put(X+f*2+x,Y+y,c[noise(x*.9,y*.9,sd)>.58?0:y<-R*.35?2:1])}
      else for(let t=0;t<4;t++){const L=h*(.4+hash(t,sd)*.6),c=[mixd('#8c98a8'),mixd('#ff5d6e')];for(let j=0;j<L;j++)put(X+f*(t*2.4)+Math.sin(j*.3+t),Y-j,j>L-3?c[1]:c[0])}
      if(deep){const g=[[120,240,255],[170,255,190],[255,150,235]][sd%3];for(let y=-13;y<=9;y++)for(let x=-13;x<=13;x++){const e=1-Math.hypot(x,y)/13;if(e>0&&bayer(X+x+640|0,Y+y|0)<e)put(X+f*3+x,Y-h*.4+y,g,.16)}for(let t=0;t<4;t++)put(X+f*(hash(t,sd)*9),Y-hash(t,sd,2)*h,g,.95)}}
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
  return{H,top:SL,sun,weeds,clouds:[.2,.13,.27,.16].map((k,i)=>cumulus(Math.max(16,Math.min(k*W,100)),i+11,['#8fa3cf','#a9bce0','#c6d5ee','#dfe9f7','#f1f6fc','#ffffff'])),grow,slice(i){let c=got.get(i);if(!c){c=draw(i);got.set(i,c);if(got.size>12)got.delete(got.keys().next().value)}return c}};
}
/* clouds are laid over the sky so they can drift */
const puff=(s,seed)=>{const c=canvas(Math.ceil(s*3.4),Math.ceil(s*1.5)),g=c.getContext('2d'),r=rng(seed),p=pen(g),W=c.width,base=c.height-3,b=[];for(let i=0;i<7;i++){const t=(i+.5)/7;b.push([W*(.12+t*.76),s*(.2+Math.sin(t*Math.PI)*.38)*(.75+r()*.5)])}
  for(let x=0;x<W;x+=2)for(let y=0;y<base;y+=2){let l=0;for(const[bx,R]of b){const e=((x-bx)/(R*1.15))**2+((y-(base-R*.62))/R)**2;if(e<1)l=Math.max(l,1-e*.55+(base-y)/s*.3-(x-bx)/R*.1)}if(l>0)p(x,y,2,2,l>1?'#ffffff':l>.82?'#f3f6fa':l>.66?'#dfe6ee':'#c3cfdd')}
  for(let x=0;x<W;x+=2)if(g.getImageData(x,base-1,1,1).data[3])p(x,base-2,2,2,'#a9b9cc');return c};

/* round, lit clumps for tree tops and clouds. list: [x, y, rx, ry, shade], back to front */
function lobes(g,X0,Y0,W,H,list,pal,seed,{fleck=.3,rough=.07,dark=.34}={}){
  const c=canvas(W,H),k=c.getContext('2d'),img=k.createImageData(W,H),D=img.data,P=pal.map(hex),n=P.length;
  // nearest first, so each dot is only worked out once
  for(let q=list.length-1;q>=0;q--){let[cx,cy,rx,ry,sh=0]=list[q];cx-=X0;cy-=Y0;const R=1+rough*1.6;
    for(let y=Math.max(0,cy-ry*R|0);y<Math.min(H,cy+ry*R);y++)for(let x=Math.max(0,cx-rx*R|0);x<Math.min(W,cx+rx*R);x++){
      const o=(y*W+x)*4;if(D[o+3])continue;const dx=(x-cx)/rx,dy=(y-cy)/ry,dd=dx*dx+dy*dy;if(dd>R*R)continue;const a=Math.atan2(dy,dx),e=1+rough*(Math.sin(a*7+q*1.7)+Math.sin(a*13+q*3.1)*.7),d=dd/(e*e);if(d>1)continue;
      let l=.6-dy*.36-dx*.16+sh-Math.max(0,d-.55)*dark*(dy>-.2?1.5:.5)+(noise((x+X0)*.34,(y+Y0)*.4,seed+q%5)-.5)*fleck;
      const h=hash((x+X0)>>1,y+Y0,seed+q);if(fleck>.2){if(h>.93)l+=.17;else if(h<.05)l-=.16}
      const i=Math.max(0,Math.min(n-1,Math.floor(l*n+(bayer(x,y)-.5)*.75))),v=P[i];D[o]=v[0];D[o+1]=v[1];D[o+2]=v[2];D[o+3]=255}}
  k.putImageData(img,0,0);g.drawImage(c,X0,Y0);
}
/* one tree top: a dark mass with smaller clumps over it, the lower ones in front */
const crown=(x,y,R,r,sh=0,n=15,sq=.8)=>{const o=[[x,y+R*.1,R*.86,R*sq*.86,-.42+sh]];const l=[];for(let i=0;i<n;i++){const a=r()*6.283,d=Math.sqrt(r())*.72,s=R*(.26+r()*.2);l.push([x+Math.cos(a)*d*R,y+Math.sin(a)*d*R*sq,s*1.15,s*.92,sh-Math.sin(a)*d*.2-.04+r()*.08])}return o.concat(l.sort((a,b)=>a[1]-b[1]))};
/* a heaped cloud with a flat, shaded underside */
const cumulus=(s,seed,pal=['#7d86c8','#9aa4dc','#bac3ee','#d8def8','#eef1ff','#ffffff'])=>{
  const W=Math.ceil(s*2.9),H=Math.ceil(s*1.32),c=canvas(W,H),g=c.getContext('2d'),r=rng(seed*97+5),l=[],b=H*.8;
  for(let k=0;k<3;k++){const n=[4,6,8][k];for(let i=0;i<n;i++){const t=(i+.3+r()*.4)/n,m=Math.pow(Math.sin(t*Math.PI),.7),R=s*[.4,.3,.2][k]*(.45+m*.65)*(.8+r()*.4);l.push([W*(.2+t*.6),b-R*.55-[.26,.12,0][k]*m*s*(.6+r()*.7),R*1.2,R,[.04,-.03,-.13][k]])}}
  lobes(g,0,0,W,H,l,pal,seed,{fleck:.12,rough:.05,dark:.3});g.clearRect(0,b|0,W,H);
  const d=g.getImageData(0,0,W,H),P=pal.map(hex),near=v=>{let q=0,m=1e9;P.forEach((c,i)=>{const e=Math.abs(c[0]-v);if(e<m){m=e;q=i}});return q};for(let x=0;x<W;x++)for(let y=0;y<b;y++){const o=(y*W+x)*4;if(!d.data[o+3])continue;const u=(b-y)/s+(noise(x*.09,y*.2,seed+9)-.5)*.16,dr=Math.max(0,(.42-u)/.42)*3.6,i=near(d.data[o]),q=P[Math.max(0,Math.floor(i-dr+bayer(x,y)))];d.data[o]=q[0];d.data[o+1]=q[1];d.data[o+2]=q[2]}
  g.putImageData(d,0,0);return c};
/* ground texture for hills: palette by light, with rows of tiny tree tops */
function hill(D,W,H,top,bot,pal,seed,o={}){const P=pal.map(hex),n=P.length;for(let x=0;x<W;x++){const t=top(x),b=Math.min(H,bot);for(let y=Math.max(0,Math.round(t));y<b;y++){const u=(y-t)/(b-t);
  let l=(o.lift??.72)-u*(o.fall??.4)+(noise(x*(o.sx??.05),y*.13,seed)-.5)*(o.v??.5)+(noise(x*.31,y*.5,seed+3)-.5)*.2;if(o.wood){const h=noise(x*.42,y*.62,seed+7);l+=(h-.5)*.7}if(y-t<1.5)l+=.16;
  const i=Math.max(0,Math.min(n-1,Math.floor(l*n+(bayer(x,y)-.5)*.8))),q=(y*W+x)*4,v=P[i];D[q]=v[0];D[q+1]=v[1];D[q+2]=v[2];D[q+3]=255}}}
/* what you see once you are over the trees: a snowy mountain, hills, a lake and the river running out of it */
function*vista(W,V){
  const H=Math.round(V*1.35),c=canvas(W,H),g=c.getContext('2d'),img=g.createImageData(W,H),D=img.data,r=rng(31),hz=V*.44,big=W>300?1.35:1;
  const put=(x,y,v)=>{x|=0;y|=0;if(x<0||x>=W||y<0||y>=H)return;const o=(y*W+x)*4;D[o]=v[0];D[o+1]=v[1];D[o+2]=v[2];D[o+3]=255};
  // pale range far off
  const far=['#6d9ac6','#83afd6','#9cc4e4'].map(hex);for(let x=0;x<W;x++){const t=hz-V*(.035+noise(x*.045,1,3)*.05+noise(x*.16,1,5)*.018);for(let y=t|0;y<hz;y++)put(x,y,far[Math.max(0,Math.min(2,Math.floor((1-(y-t)/(hz-t))*2.6+noise(x*.3,y*.3,2)*.8+(bayer(x,y)-.5)*.7)))])}
  // the peaks: ridges fall away from the top, lit on the left
  const snow=['#4f6494','#6b82b4','#8fa5cf','#b4c6e4','#d8e4f5','#f7fbff'].map(hex),rock=['#37476f','#465a86','#5a7099','#7488ae','#8fa2c2'].map(hex);
  const peak=(px,h,sl,sd)=>{const py=hz-h;for(let y=py|0;y<hz;y++){const j=y-py,v=j/h,wl=j*sl*(1+noise(y*.09,sd,1)*.3),wr=j*sl*1.12*(1+noise(y*.08,sd,2)*.3),rx=px+(noise(y*.07,sd,4)-.5)*j*.34;
      for(let x=px-wl|0;x<px+wr;x++){const s=x-rx,a=s/(s<0?wl:wr)*(s<0?1:1),rib=noise(x*.16+y*.11*(s<0?1:-1),y*.045,sd+6),rib2=noise(x*.38+y*.22*(s<0?1:-1),y*.1,sd+8);let l=(s<0?.78:.26)+(rib-.5)*.75+(rib2-.5)*.4;if(s>0&&rib>.62)l+=.3;
        const line=.5+noise(x*.12,sd,9)*.32+(rib2-.5)*.34,pl=v<line?snow:rock;if(v>line)l=l*.8+.05;put(x,y,pl[Math.max(0,Math.min(pl.length-1,Math.floor(l*pl.length+(bayer(x,y)-.5)*.7)))])}}};
  const u=Math.min(W,V*.62);peak(W*.8,u*.17,1.25,21);peak(W*.06,u*.2,1.3,17);peak(W*.97,u*.12,1.6,29);peak(W*.33,u*.46,.92,5);
  yield;
  // hills, each nearer one greener
  const hl=(b,a,f,s)=>x=>b*V-noise(x*f+s,s,2)*a*V-noise(x*f*3+s,s,4)*a*V*.3;
  hill(D,W,H,hl(.445,.045,.022,3),H,['#2c5f73','#357184','#438490','#58989a'],3,{wood:1,fall:.3});
  hill(D,W,H,hl(.475,.05,.018,9),H,['#235a5c','#2d6d64','#3b816b','#549873','#74ae7c'],9,{wood:1,fall:.2});
  hill(D,W,H,hl(.505,.035,.026,15),H,['#1f5a4a','#2a7050','#3b8757','#559c5c','#77b565','#9bcb70'],15,{wood:1,fall:.05});
  hill(D,W,H,hl(.535,.02,.02,22),H,['#1f6a4a','#2c7d4e','#3d9054','#54a35a','#70b660','#90c96a'],22,{fall:.3,lift:.74,v:.8,sx:.035});
  // cloud shadows and darker woods lying on the plain
  const wood=['#174a3c','#1f5d43','#2c734b','#3e8a53','#57a05b'].map(hex);
  for(let i=0;i<24;i++){const t=i/24,cx=(i%2?.02:.6)*W+r()*W*.42,cy=V*(.59+t*.66),rx=W*(.06+t*.16)*(.7+r()*.8),ry=V*(.006+t*.028);for(let y=-ry*1.5;y<=ry;y++)for(let x=-rx;x<=rx;x++){const e=(x/rx)**2+(y/(y<0?ry*(1+noise((cx+x)*.25,i,3)*.7):ry))**2+(noise((cx+x)*.09,(cy+y)*.2,i)-.5)*.7;if(e<1){const l=.55-y/ry*.32+(noise((cx+x)*.4,(cy+y)*.55,i+4)-.5)*.75;put(cx+x,cy+y,wood[Math.max(0,Math.min(4,Math.floor(l*5+(bayer(cx+x|0,cy+y|0)-.5)*.8)))])}}}
  yield;
  // the lake and its river
  const wat=['#1c5f96','#2676ab','#3790bd','#58aecb','#8fd3dc','#d5f4ee'].map(hex),bank=hex('#cdbb7e'),bank2=hex('#2b6b49'),lx=W*.5,ly=V*.578,lw=Math.min(W*.36,V*.23),lh=V*.026;
  const shore=(x,y)=>((x-lx)/lw)**2+((y-ly)/lh)**2+(noise(x*.07,y*.16,40)-.5)*.75,wpx=(x,y,k=0)=>{const l=.3+k+(noise(x*.07,y*.6,41)-.5)*.95+(noise(x*.2,y*1.3,42)-.5)*.35;return wat[Math.max(0,Math.min(5,Math.floor(l*6+(bayer(x|0,y|0)-.5)*.8)))]};
  const run=t=>[lx+lw*.1+Math.sin(t*7.5)*Math.min(W*.2,V*.12)*(.45+t*.6)+t*t*W*.3,ly+lh*.6+t*(H-ly),1.6+t*t*W*.12+t*W*.03];
  for(let y=ly+lh*.6|0;y<H;y++){const t=(y-ly-lh*.6)/(H-ly),[m,,w]=run(t);for(let x=m-w-3|0;x<m+w+3;x++){const e=Math.abs(x-m)-w-(noise(x*.2,y*.2,43)-.5)*(1+t*5);if(e<0)put(x,y,wpx(x,y,x<m?.12:0));else if(e<1+t*1.6)put(x,y,x<m?bank2:bank)}}
  for(let y=ly-lh*1.5|0;y<ly+lh*1.6;y++)for(let x=lx-lw*1.3|0;x<lx+lw*1.3;x++){const e=shore(x,y);if(e<1)put(x,y,wpx(x,y,(ly-y)/lh*.22));else if(e<1.16)put(x,y,y>ly?bank:bank2)}
  for(let i=0;i<26;i++){const x=lx+(r()-.5)*lw*1.3,y=ly+(r()-.5)*lh*1.2;if(shore(x,y)<.7)for(let j=0;j<2+r()*5;j++)put(x+j,y,wat[5])}
  {const ix=lx+lw*.36,iy=ly-lh*.1,iw=lw*.2;for(let y=-lh*.5;y<lh*.35;y++)for(let x=-iw;x<iw;x++)if((x/iw)**2+(y/(lh*.42))**2<1)put(ix+x,iy+y,y>lh*.2?bank:wood[2+(noise(x*.5,y*.7,3)*3|0)])}
  g.putImageData(img,0,0);const p=pen(g);
  yield;
  // single trees and bushes, larger the nearer they stand
  const lf=['#123f33','#1b5a3a','#2c7a42','#48994a','#74b953','#a9d868'],aut=['#4b5c23','#6d7d2b','#94a036','#bcc04a','#dbd66a'],fir=['#0f3a3c','#17504a','#226a55','#368560'];
  const spots=[];for(let i=0;i<Math.round(58*big);i++)spots.push([r(),.6+Math.pow(r(),.8)*.72,r()]);spots.sort((a,b)=>a[1]-b[1]);
  for(const[fx,fy,k]of spots){const t=(fy-.6)/.72,x=fx*W,y=fy*V,s=(3+t*17)*(.75+k*.5),[m,,w]=run((y-ly)/(H-ly));if(Math.abs(x-m)<w+s*1.4+2||shore(x,y)<1.5)continue;
    g.fillStyle='rgba(14,58,44,.4)';g.fillRect(x-s*.9|0,y-1|0,s*2.1|0,Math.max(1,s*.22|0));
    if(k<.24){for(let j=0;j<s*2.3;j++){const w=(j/(s*2.3))*s*.72*(.55+(j%Math.max(2,s*.45|0))/Math.max(2,s*.45|0)*.5);p(x-w,y-s*2.3+j,w,1,fir[2+(j%3===0)]);p(x,y-s*2.3+j,w,1,fir[j%3?0:1])}}
    else{p(x-Math.max(.5,s*.1),y-s*.9,Math.max(1,s*.2),s*.9,'#4d3425');p(x-Math.max(.5,s*.1),y-s*.9,1,s*.9,'#7d5737');if(s<4)ball(g,x|0,y-s*1.3|0,s|0,s*.85|0,k>.92?aut:lf);else{const l=crown(x,y-s*1.5,s*1.08,r,.03,9,.82);lobes(g,x-s*1.7|0,y-s*3|0,Math.ceil(s*3.4),Math.ceil(s*2.9),l,k>.92?aut:lf,k*99|0,{fleck:.24})}}}
  for(let i=0;i<W*1.4;i++){const t=r(),x=r()*W,y=V*(.8+t*.5),[m,,w]=run((y-ly)/(H-ly));if(Math.abs(x-m)<w+4)continue;const f=['#ffffff','#ffd75e','#ff9ed2','#c4a8ff'][r()*4|0];if(r()<.35){p(x,y,1+(t>.6),1,f);p(x,y+1,1,1+t*2,'#2f7a45')}else tuft(p,x,y,1+t*3,['#2c7a48','#4b9d54','#8ecb66'],r)}
  return c;
}
/* ---------- the climb: forest floor at the bottom, space at the top ---------- */
function*forest(W,V){
  const N=8,H=V*N,c=canvas(W,H-V*.7|0),g=c.getContext('2d'),r=rng(5),p=pen(g),F=H-V,G=Math.round(F+V*.58);
  {const img=g.createImageData(W,c.height);sky(img,W,c.height,0,F+V*.3,[[0,'#02030d'],[.14,'#070b2a'],[.26,'#0f2158'],[.37,'#1a3f8f'],[.48,'#2b66bd'],[.6,'#3f8ad6'],[.74,'#66b0e8'],[.86,'#9ad3f0'],[1,'#d3eff2']],14);g.putImageData(img,0,0)}
  yield;
  // space
  for(let i=0;i<W*V/60;i++){const y=r()*V*2.7,t=r();if(r()<y/(V*2.7)*.85)continue;p(r()*W,y,1,1,t<.7?'#8b9bd6':t<.93?'#dfe8ff':'#ffd9a0')}
  for(let i=0;i<W/12;i++){const x=r()*W|0,y=r()*V*1.8|0,s=r()<.25?2:1;p(x-s,y,s*2+1,1,'#6f84cc');p(x,y-s,1,s*2+1,'#6f84cc');p(x-1,y,3,1,'#b9c8f8');p(x,y-1,1,3,'#b9c8f8');p(x,y,1,1,'#fff')}
  {const im=g.getImageData(0,0,W,V*2.3|0),d=im.data;for(let y=0;y<im.height;y++)for(let x=0;x<W;x++){const a=(y-V*(1.12-.34*(x/W-.5)*2*Math.min(1,W/V*1.4)))/(V*.3),b=Math.exp(-a*a)*(noise(x*.022,y*.022,61)*.75+noise(x*.07,y*.07,62)*.35-.24);if(b<=0)continue;const f=Math.floor(b*7+bayer(x,y))/7,hue=noise(x*.012,y*.016,63),k=hue>.55?[190,90,210]:hue>.4?[90,110,230]:[70,180,215],o=(y*W+x)*4;for(let q=0;q<3;q++)d[o+q]+=(k[q]-d[o+q])*f*.5}g.putImageData(im,0,0)}
  for(let i=0;i<V*W/90;i++){const x=r()*W,y=V*(1.12-.34*(x/W-.5)*2*Math.min(1,W/V*1.4))+(r()+r()+r()-1.5)*V*.22;p(x,y,1,1,`rgba(214,212,255,${.18+r()*.5})`)}
  const mr=Math.max(14,Math.min(W*.13,44)),mx=W*.76|0,my=V*.4|0;for(const[k,a]of[[1.7,.06],[1.35,.1]]){g.fillStyle=`rgba(200,215,255,${a})`;const R=mr*k;for(let y=-R|0;y<=R;y++){const w=Math.sqrt(Math.max(0,R*R-y*y))|0;g.fillRect(mx-w,my+y,w*2,1)}}
  ball(g,mx,my,mr,mr,['#4d567f','#7780a6','#a3abc7','#c9cfe0','#e9ecf5','#ffffff']);
  {const im=g.getImageData(mx-mr|0,my-mr|0,mr*2+2|0,mr*2+2|0),d=im.data,w=im.width;for(let y=0;y<w;y++)for(let x=0;x<w;x++)if(Math.hypot(x-mr,y-mr)<mr-1){const n=noise(x*.13+9,y*.15,71);if(n>.58){const o=(y*w+x)*4;for(let q=0;q<3;q++)d[o+q]*=n>.7?.8:.88}}g.putImageData(im,mx-mr|0,my-mr|0)}
  for(let i=0;i<13;i++){const a=r()*6.283,q=Math.sqrt(r())*.78,s=mr*(.05+r()*.13),x=mx+Math.cos(a)*q*mr,y=my+Math.sin(a)*q*mr;disc(p,x+1|0,y+1|0,s,s*.85,'rgba(255,255,255,.6)');disc(p,x|0,y|0,s,s*.85,'#8f97b7');disc(p,x+s*.2|0,y+s*.25|0,s*.6,s*.5,'#abb2cb')}
  const sx=W*.17|0,sy=V*1.32|0,sr=mr*.55;for(let i=-sr*2|0;i<=sr*2;i++)for(const[k,cl]of[[0,'#a88a63'],[2,'#e9cf9c']])if(i<0)p(sx+i,sy-i*.24-k*.6-1,1,1,cl);ball(g,sx,sy,sr,sr,['#6b3a35','#9c5a3c','#cf8b4f','#f0bd77','#ffe4a8']);for(let j=-sr*.6|0;j<sr*.7;j+=4){const w=Math.sqrt(sr*sr-j*j)*.9;p(sx-w,sy+j,w*2,1,'rgba(120,58,40,.35)')}
  for(let i=-sr*2|0;i<=sr*2;i++)if(Math.abs(i)<sr*2&&(i>0||Math.abs(i)>sr*.2))for(const[k,cl]of[[0,'#a88a63'],[1,'#e9cf9c'],[2,'#c5a878']])if(Math.abs(i)>sr*.95||i*.24>-2)p(sx+i,sy-i*.24+k+sr*.18,1,1,cl);
  yield;
  // thin high cloud
  for(let i=0;i<Math.max(12,W/13);i++){const x=r()*W,y=V*(2.7+r()*1.5),w=W*(.12+r()*.34);for(let j=0;j<4;j++)for(let q=0;q<w*(1-j*.22);q++)if(bayer(x+q+j|0,y+j|0)<.75-Math.abs(q/w-.5))p(x+q+j*5*r(),y+j*2,1,1,`rgba(214,234,255,${.5-j*.1})`)}

  /* the wood itself, on a sheet of its own so the view behind can move more slowly */
  const T=F-V*1.12|0,wood=canvas(W,H-T),wg=wood.getContext('2d');wg.translate(0,-T);
  {const g=wg,p=pen(g),big=W>230,tw=Math.max(17,Math.min(44,W*.12)),gx=W*.5,gy=G-V*.2,back=['#1f5f60','#2c7672','#4d9a86','#7cbf9b','#aedbab','#dcedb9','#f6f5cd','#fffbe0'].map(hex);
  {const y0=F-V*.4|0,im=g.createImageData(W,G+8-y0),d=im.data;for(let y=y0;y<G+8;y++)for(let x=0;x<W;x++){const e=Math.hypot((x-gx)/(W*.44),(y-gy)/(V*.42))+(noise(x*.06,y*.03,8)-.5)*.12,k=back[Math.max(0,Math.min(7,Math.floor((1.08-e)*7+bayer(x,y)*.8-.4)))],o=((y-y0)*W+x)*4;d[o]=k[0];d[o+1]=k[1];d[o+2]=k[2];d[o+3]=255}g.putImageData(im,0,y0-T)}
  yield;
  // thin trees in the haze, three rows deep
  for(const[n,cs,w0,b]of[[W/8,['#8cc7a4','#a4d6ab'],2,-3],[W/14,['#559f8a','#6cb295'],3,0],[W/22,['#2f7a6c','#418e79'],4,4]])for(let i=0;i<n;i++){const x=(i+r()*.9)/n*W,e=Math.abs(x/W-.5)*2;if(e<(w0>2?.24:.1))continue;const w=w0+r()*2|0;for(let y=F-V*.3|0;y<G+b;y++){const X=x+Math.sin(y*.013+i)*1.6;p(X,y,w,1,cs[0]);p(X,y,Math.max(1,w*.4),1,cs[1])}for(let k=0;k<3;k++){const y=F+V*(.02+r()*.34),s=r()<.5?-1:1;for(let j=0;j<6+w*2;j++)p(x+s*j,y-j*.8,Math.max(1,w*.4),1,cs[0])}}
  yield;
  // leaves behind, lighter towards the clearing
  {const l=[];for(let i=0;i<Math.max(26,W/6);i++){const x=(i+r()*.8)/Math.max(26,W/6),e=Math.abs(x-.5)*2,s=Math.max(11,W*.055)*(.8+r()*.6);for(let k=0;k<3;k++)l.push([x*W,F+V*(-.1+Math.pow(e,1.8)*.2)-k*V*.075+r()*V*.04,s*1.25,s,-.05-k*.06+(1-e)*.1])}l.sort((a,b)=>a[1]-b[1]);lobes(g,0,F-V*.42|0,W,V*.75|0,l,['#17504f','#1f605a','#2b7365','#3c8871','#58a07c','#7dba89'],77,{fleck:.34})}
  {const l=[];for(let i=0;i<W/4;i++){const x=r()*W,e=Math.abs(x/W-.5)*2,h=5+e*V*.045+r()*6;l.push([x,G-h*.4,7+r()*7,h,(1-e)*.2-.12])}lobes(g,0,G-V*.12|0,W,V*.16|0,l,['#1f6b50','#2f8159','#459763','#66b06f','#92c97d','#c5e394'],78,{fleck:.36})}
  yield;
  // ground
  {const im=g.createImageData(W,H-G+6),d=im.data,pl=['#0d3a2b','#13492f','#1b5c35','#28733d','#3c8d45','#5daa50','#8bc75f'].map(hex);for(let y=G-6;y<H;y++){const t=(y-G)/(H-G);for(let x=0;x<W;x++){if(y<G+noise(x*.12,1,1)*5-3)continue;const e=Math.abs(x/W-.5)*2,l=.9-t*.36-e*.4+(noise(x*.045,y*.12,2)-.5)*.62+(noise(x*.5,y*.6,4)-.5)*.2,k=pl[Math.max(0,Math.min(6,Math.floor(l*7+(bayer(x,y)-.5)*.8)))],o=((y-G+6)*W+x)*4;d[o]=k[0];d[o+1]=k[1];d[o+2]=k[2];d[o+3]=255}}const q=canvas(W,im.height);q.getContext('2d').putImageData(im,0,0);g.drawImage(q,0,G-6)}
  // warm pools of light on the grass
  for(let i=0;i<9;i++){const x=W*(.28+r()*.46),y=G+V*(.03+r()*.34),w=W*(.05+r()*.09),h=2+r()*3;for(let j=-h;j<=h;j++)for(let q=-w;q<=w;q++){const e=(q/w)**2+(j/h)**2;if(e<1&&bayer(x+q|0,y+j|0)>e)p(x+q,y+j,1,1,'rgba(205,240,120,.34)')}}
  yield;
  // path from pond to the front
  const px=W*.5,py=G+V*.1,pr=Math.min(W*.2,62),ph=Math.max(8,pr*.25),mid=y=>{const t=(y-py)/(H-py);return[px+Math.sin(t*3.3)*W*.05,5+t*Math.min(30,W*.14)]};
  for(let y=py+ph*.6|0;y<H;y++){const[m,w]=mid(y);for(let x=m-w/2-2|0;x<m+w/2+2;x++){const k=noise(x*.3,y*.45,7)*.6+noise(x*.8,y*.9,17)*.4,e=Math.min(x-(m-w/2),m+w/2-x)+(noise(x*.4,y*.3,18)-.5)*4;if(e<0)continue;p(x,y,1,1,e<1.4?'#6f4f2d':e<2.6?'#94703f':k>.64?'#dcb878':k>.5?'#c9a163':k>.36?'#b68c51':'#9d7442')}}
  for(let i=0;i<16;i++){const y=py+ph+r()*(H-py-ph),[m,w]=mid(y),x=m+(r()-.5)*w*.8,s=1+r()*2;p(x,y,s+1,s,'#8d8a80');p(x,y,s+1,1,'#c8c6b6');p(x,y+s,s+1,1,'#5b4a30')}
  // pond: dark edge, sky and trees mirrored, lilies
  {const S=(x,y)=>((x/(pr+2))**2+(y/(ph+1.5))**2)*(1+(noise((px+x)*.12,(py+y)*.3,19)-.5)*.3);for(let y=-ph-5|0;y<=ph+5;y++)for(let x=-pr*1.25|0;x<=pr*1.25;x++){const e=S(x,y);if(e<1.32)p(px+x,py+y,1,1,e>1.17?'#1b5232':e>1.04?(y>0?'#8f7d4e':'#123f30'):e>.95?'#164a5a':(()=>{const u=y/ph,l=.52-u*.12+(noise((px+x)*.05,(py+y)*.75,5)-.5)*.7-Math.pow(Math.abs(x/pr),2.4)*.35+(noise((px+x)*.35,2,6)>.62&&u<.1?-.22:0),q=['#14485a','#1d6480','#2c86a2','#4fabbf','#86d2d6','#c6f0e4','#f4fff0'];return q[Math.max(0,Math.min(6,Math.floor(l*7+(bayer(px+x|0,py+y|0)-.5)*.8)))]})())}}
  for(let i=0;i<12;i++)p(px+(r()-.5)*pr*1.2,py+(r()-.5)*ph,2+r()*7,1,'rgba(240,255,248,.85)');
  for(let i=0;i<9;i++){const a=i*.7+r()*.5,q=.55+r()*.3,x=px+Math.cos(a)*pr*q|0,y=py+Math.sin(a)*ph*q|0,s=3+r()*2|0;disc(p,x,y+1,s,1.6,'#0f4a44');disc(p,x,y,s,1.5,'#2f8a4c');p(x-s+1,y-1,s,1,'#74c667');p(x+1,y,s,1,'#1f6b40');if(i%3!==1){p(x-1,y-3,4,2,'#ff8fbd');p(x,y-4,2,3,'#ffc4dc');p(x,y-3,2,1,'#fff6c8')}}
  for(let i=0;i<Math.max(12,pr/4);i++){const a=i/Math.max(12,pr/4)*6.283+r()*.3,s=2+r()*3.6;ball(g,px+Math.cos(a)*(pr+4)|0,py+Math.sin(a)*(ph+3)|0,s*1.35,s,['#2b3a41','#44545a','#67777a','#93a19e','#c0cbc2'])}
  const reed=(x,y,h)=>{for(let j=0;j<h;j++)p(x+Math.sin(j*.12)*1.2,y-j,1,1,j>h*.55?'#a3d86a':j>h*.25?'#4fa24c':'#23693a');if(h>9){p(x+Math.sin(h*.12)*1.2,y-h-3,1.6,4,'#7a4a2a');p(x+Math.sin(h*.12)*1.2,y-h-5,1,2,'#c8b070')}};
  for(let i=0;i<W/7;i++){const a=3.2+r()*2.9,x=px+Math.cos(a)*(pr+5+r()*5),y=py+Math.sin(a)*(ph+3)+2;reed(x,y,6+r()*9)}
  const gr=[['#12482c','#1f6b38','#3b9648'],['#1d6a37','#38923f','#79c757'],['#0d3a25','#175430','#2a7a3d']],FL=[['#ffffff','#ffe36b'],['#ff9ed2','#ffe36b'],['#ffd34f','#c9752a'],['#b79bff','#fff3a8'],['#ff7a6b','#ffd34f'],['#7fc8ff','#fff']];
  for(let i=0;i<W*3;i++){const y=G+6+Math.pow(i/(W*3),.8)*(H-G-4),t=(y-G)/(H-G),x=r()*W,[m,w]=mid(y);if(Math.abs(x-m)<w*.5+1&&y>py)continue;if(((x-px)/(pr+3))**2+((y-py-3)/(ph+7))**2<1.05)continue;
    tuft(p,x,y,2+t*7*(.6+r()*.7),gr[Math.abs(x/W-.5)>.36?2:r()*2|0],r);if(r()<.055){const[f,q]=FL[r()*6|0],h=3+t*7;p(x,y-h,1,h,'#2c7d3c');p(x+1,y-h*.5,2,1,'#4da548');if(t<.35){p(x-1,y-h,3,1,f);p(x,y-h-1,1,3,f)}else{p(x-2,y-h,5,1,f);p(x,y-h-2,1,5,f);p(x-1,y-h-1,3,3,f);p(x+1,y-h+1,1,1,'rgba(60,20,60,.35)')}p(x,y-h,1,1,q)}}
  yield;
  // bushes along the edge of the clearing
  {const l=[];for(let i=0;i<W/6;i++){const s=r()<.5?-1:1,e=.3+r()*.7,x=W*.5+s*e*W*.5,y=G+V*(.02+e*e*.13)+r()*6,q=5+e*9*(.6+r()*.8);if(((x-px)/(pr+10))**2+((y-py)/(ph+9))**2<1)continue;for(let k=0;k<3;k++)l.push([x+(r()-.5)*q*1.7,y-r()*q*.6,q*.75,q*.62,-.05+r()*.1])}l.sort((a,b)=>a[1]-b[1]);lobes(g,0,G-V*.06|0,W,V*.26|0,l,['#0f4030','#17563a','#247044','#3a8f4a','#62b254','#9ad665'],79,{fleck:.4})}
  yield;
  // great trunks either side, running up into the leaves
  const bark=['#1a1013','#2b1a19','#432a20','#5e3d28','#7d5535','#a4774b','#c79a62'],fr=['#235049','#2f6354','#417961','#5b9270','#7bac80'],md=['#2a2524','#3d322b','#574536','#735a42','#917352','#b0906a'],mo=['#1a4a2a','#2d7037','#57a044'],top=F-V*.62,nT=W*(big?.03:.02);
  for(const[x,w,b,pl,sd]of[[.34,.2,-.012,fr,13],[.655,.18,-.012,fr,14],[.28,.32,.012,fr,3],[.725,.3,.01,fr,6],[.21,.42,.045,md,11],[.8,.46,.04,md,12]])trunk(g,W*x,tw*w*1.25,top,G+V*b,pl,sd,.7,null);
  trunk(g,W*.12,tw*.8,top,G+V*.11,md,21,.8,mo);trunk(g,W*.895,tw*.84,top,G+V*.12,md,22,.8,mo);
  trunk(g,nT,tw*1.5,top,G+V*.2,bark,1,.9,mo);trunk(g,W-nT*.6,tw*1.4,top,G+V*.24,bark,8,.9,mo);
  yield;
  // roots, knots and shelf fungus
  for(const[x,y,s]of[[nT,G+V*.2,1],[W-nT*.6,G+V*.24,-1]]){for(let k=0;k<4;k++){let X=x+s*tw*(.5+k*.16),Y=y-3-k*2;for(let j=0;j<tw*(.5+k*.12);j++){X+=s;Y+=.28+k*.05+Math.sin(j*.4+k)*.25;p(X,Y,1,Math.max(1,4-j*.12),'#432a20');p(X,Y,1,1,'#8a6040')}}disc(p,x+s*tw*.2|0,y-V*.22|0,3,4.5,'#1a1013');disc(p,x+s*tw*.2|0,y-V*.22|0,1.6,3,'#0c0708')}
  [[nT,1,F+V*.36,1],[W-nT*.6,-1,F+V*.46,1.1]].forEach(([x,s,y,k])=>{for(let i=0;i<3;i++){const X=x+s*tw*.62,Y=y+i*9*k,R=[6,8,5][i]*k;for(let j=0;j<5;j++){const w=R*Math.sqrt(1-Math.pow(j/5,2)*.9);p(s<0?X-w:X,Y+j-3,w,1,['#ffe0a8','#f7b26a','#d98645','#9f5429','#5f2e1b'][j])}}});
  // vines
  for(let i=0;i<Math.max(5,W/40);i++){const x=(r()<.5?r()*.3:1-r()*.3)*W,y=F-V*.02,h=V*(.1+r()*.22);for(let j=0;j<h;j++){const X=x+Math.sin(j*.06+i)*2;p(X,y+j,1,1,'#1d5a34');if(j%5===i%5){p(X-2,y+j,2,1,'#3f8f42');p(X+1,y+j+1,2,1,'#6cb84e')}}}
  // boughs with their own leaves
  const lf=['#0a2c28','#103d30','#195238','#266d40','#3b8a47','#5fa94f','#94cb5c'],lit=['#103d30','#1b5638','#2a7240','#438f48','#69ae50','#9bcf5e','#cbe985'];
  const bough=(x,y,s,L,R)=>{for(let i=0;i<L;i++){const h=Math.max(2,7*(1-i/L)),q=y-i*.4+Math.sin(i*.12)*2.5;p(x+s*i,q,1,h,'#432a20');p(x+s*i,q,1,1,'#a4774b');p(x+s*i,q+1,1,1,'#7d5535');p(x+s*i,q+h,1,1,'#1a1013')}const l=crown(x+s*L,y-L*.4-R*.3,R,r,.05,13,.6);lobes(g,x+s*L-R*1.5|0,y-L*.4-R*1.7|0,R*3|0,R*2.7|0,l,lit,80,{fleck:.36})};
  bough(nT+tw*.5,F+V*.23,1,W*.16,Math.max(15,Math.min(W*.095,30)));bough(W-nT-tw*.4,F+V*.12,-1,W*.12,Math.max(13,Math.min(W*.08,26)));
  const tall=[[.05,-.74,.25,1],[.96,-.68,.23,-1]].map(([x,y,R,s])=>{const q=Math.min(W*R,V*.17),X=W*x,Y=F+V*y;for(let k=0;k<3;k++)for(let j=0;j<q*1.1;j++){const a=[-.5,0,.55][k];p(X+a*j*.6-3,Y+q*.9-j*.8,6-j*.03,1,'#432a20');p(X+a*j*.6-3,Y+q*.9-j*.8,1.6,1,'#8a6040')}trunk(g,X,tw*.55,Y,F-V*.3,bark,30+s,.2);return[X,Y,q]});
  yield;
  // the roof of leaves: open in the middle low down, closed above, with two tall trees standing out on top
  {const l=[],s0=Math.max(34,Math.min(70,W*.22));for(let y=-.62,k=0;y<.06;y+=.078,k++){const n=Math.ceil(W/(s0*1.05))+1,open=y>-.24?(y+.24)*1.5:0;for(let i=-1;i<=n;i++){const x=(i+(k%2)*.5+(r()-.5)*.5)/n,e=Math.abs(x-.5)*2;if(e<open+(open?s0/W*.9:0))continue;const q=s0*(.8+r()*.4);l.push([x*W,F+V*(y+(y<-.5?(noise(x*5,3,9)-.4)*.13:0))+r()*10,q,-.19+(y<-.42?(-.42-y)*.28:0)+(1-e)*.05+r()*.05])}}
   l.sort((a,b)=>a[1]-b[1]);const o=[];for(const[x,y,q,sh]of l)o.push(...crown(x,y,q,r,sh,22,.72));lobes(g,0,F-V*.85|0,W,V*1.05|0,o,lf,81,{fleck:.38})}
  yield;
  for(const[X,Y,q]of tall)lobes(g,X-q*1.5|0,Y-q*1.5|0,q*3|0,q*3|0,crown(X,Y,q*1.12,r,-.1,34,.8),lit,82,{fleck:.36});
  yield;
  // the front: ferns, toadstools, a log, dark leaves in the corners
  const fc=['#0f4a2c','#237a3c','#6cc455'],fs=Math.max(14,Math.min(34,W*.11));
  for(const[x,y,k]of[[.11,.2,1],[.9,.17,1.1],[.24,.27,.6],[.77,.25,.65],[.03,.07,1.25],[.98,.04,1.2]])fern(p,W*x,H-V*y,fs*k,fc,r);
  const lx=-4,ly=H-V*.115|0,lw=Math.min(W*.34,100),lh=Math.max(10,lw*.19);for(let y=0;y<lh;y++)for(let x=lx;x<lw;x++){const l=.95-y/lh*.95+(noise(x*.09,y*.8,12)-.5)*.75;p(x,ly+y,1,1,bark[Math.max(0,Math.min(6,l*6+(bayer(x,y)-.5)*.8|0))])}
  p(0,ly+lh,lw,2,'rgba(5,28,20,.55)');[[.34,'#6b4428'],[.3,'#c99a62'],[.24,'#e8c088'],[.17,'#c08b52'],[.11,'#e8c088'],[.05,'#a87443']].forEach(([k,cl])=>disc(p,lw|0,ly+lh/2|0,lh*k,lh*k*1.5,cl));for(let x=0;x<lw-3;x++)if(noise(x*.2,4,4)>.4)p(x,ly-1,1,2+noise(x*.6,4,4)*3,x%3?'#3f8f42':'#8ed05a');
  const red=['#a3202c','#e8443f','#ff8a72'],vio=['#5b3a86','#8f62c4','#c9a2ee'],tan=['#8a5a2a','#c98f4c','#f1cb88'],cap=(x,y,s,c,sp)=>{p(x-s*.35,y-s*1.1,s*.7,s*1.1,'#d9c8a4');p(x-s*.35,y-s*1.1,Math.max(1,s*.25),s*1.1,'#fff4dc');p(x-s*.7,y-s*1.05,s*1.4,1,'#8a7458');for(let j=0;j<s*1.1;j++){const w=s*1.25*Math.sqrt(1-Math.pow(1-(j+1)/(s*1.1+.4),2));p(x-w,y-s*2.1+j,w*2+1,1,j>s*.75?c[0]:c[1]);if(j<s*.6)p(x-w*.7,y-s*2.1+j,w*.6,1,c[2])}if(sp)for(const[a,b,q]of[[-.6,1.45,.3],[.2,1.85,.35],[.7,1.35,.25],[-.05,1.3,.2]])p(x+a*s,y-b*s,Math.max(1,q*s),Math.max(1,q*s*.8),'#fff')};
  const cs=Math.max(4,fs*.2);cap(W*.15+4,ly,cs*.95,vio);cap(W*.2+4,ly,cs*.7,vio);cap(W*.235+4,ly,cs*.55,vio);
  cap(W*.8,H-V*.12,cs*1.15,red,1);cap(W*.865,H-V*.1,cs*.85,red,1);cap(W*.75,H-V*.095,cs*.6,red,1);cap(W*.3,G+V*.16,cs*.6,red,1);cap(W*.345,G+V*.165,cs*.45,red,1);cap(W*.66,H-V*.04,cs*.7,tan);cap(W*.7,H-V*.035,cs*.5,tan);
  for(const[x,y,s]of[[.71,.26,5],[.17,.34,4],[.6,.13,4]])ball(g,W*x|0,H-V*y|0,s*1.5,s,['#26343a','#435258','#6a7a7b','#9aa8a3','#c9d3c8']);
  for(let i=0;i<W/2.4;i++){const x=r()*W,e=Math.abs(x/W-.5)*2;tuft(p,x,H+1,4+e*9+r()*7,e>.55?['#07261c','#0d3a28','#1b5a35']:gr[2],r)}
  // shafts of light
  const L=canvas(W,V*1.05|0),lg=L.getContext('2d');rays(lg,W,L.height,W*.24,-.42,Math.max(5,W/34|0),r,'255,252,205',.13);g.drawImage(L,0,F-V*.06|0)}
  yield;const view=yield*vista(W,V);yield;const can=F-V*.62,cs=[.3,.2,.4,.26,.16].map((k,i)=>cumulus(Math.max(20,Math.min(k*W,150)),i+2));
  return{c,H,ground:G,wood,T,view,can,clouds:cs};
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
/* a jellyfish: a soft glow, a ribbed bell that pulses, frilly arms and long threads. c: [body, light, dark, glow] */
function jelly(g,x,y,s,t,c){const p=pen(g),k=Math.sin(t*2),R=s*(1+k*.09),hh=s*(1.02-k*.1);x=Math.round(x);
  for(let q=3;q>0;q--){g.fillStyle=c[3];const G=R*(.9+q*.55);for(let j=-G|0;j<=G;j+=1){const w=Math.sqrt(G*G-j*j)|0;g.fillRect(x-w,y+s*.5+j|0,w*2+1,1)}}
  for(let i=-3;i<=3;i++){const L=s*(2.1+((i*i*7)%5)*.22);for(let j=0;j<L;j++)p(x+i*R*.27+Math.sin(j*.24+t*2+i*1.3)*(.6+j*.07),y+hh+j,1,1,j%5===4?c[1]:c[2])}
  for(const i of[-1,0,1])for(let j=0;j<s*1.35;j++)p(x+i*R*.24+Math.sin(j*.45+t*2.6+i)*1.6-1,y+hh+j,2+(j%3===0),1,j%2?c[0]:c[1]);
  for(let j=0;j<hh;j++){const u=1-(j+.5)/hh,w=Math.round(R*Math.sqrt(1-u*u)*(j>hh-2?1.04:1));for(let i=-w;i<=w;i++){const v=i/(w||1),rib=Math.abs(Math.sin(v*4.7));let l=.42-v*.3+u*.42-(rib>.93?.28:0);if(j>hh-3)l=rib>.5?.9:.25;p(x+i,y+j,1,1,l>.84?'#ffffff':l>.5?c[1]:l>.2?c[0]:c[2])}}
  for(let i=-2;i<=2;i++)p(x+i*R*.42,y+hh,Math.max(1,R*.22),1+(i%2===0),c[1])}
/* a long chain of small lights that bends in the current */
function chain(g,x,y,n,t,c,s){const p=pen(g);for(let i=n-1;i>=0;i--){const X=x+Math.sin(i*.11+t*.5+s)*13+i*.5,Y=y+i*2.1+Math.sin(i*.2+t*.7)*2,on=Math.sin(i*.35-t*2.4)>.2;for(let j=0;j<3+i%3;j++)p(X+(i%2?j:-j),Y+j*.8,1,1,c[2]);p(X-1,Y,3,2,on?c[1]:c[0]);if(on){p(X-2,Y-1,5,4,c[3]);p(X,Y,1,1,'#fff')}}disc(p,x+Math.sin(t*.5+s)*13|0,y-4|0,3,4,c[0]);p(x+Math.sin(t*.5+s)*13-1,y-7,2,2,'#fff')}
/* a squid, jetting backwards: mantle, fins, big eye and trailing arms */
function squid(g,x,y,s,t,c,left){const p=pen(g),f=left?-1:1,k=Math.sin(t*2.6);for(let a=-3;a<=3;a++){const L=s*(a%3===0?1.9:1.15);for(let j=0;j<L;j++)p(x-f*(s*.55+j),y+a*s*.09+Math.sin(j*.22+t*3+a)*(j*.09)*(1+k*.3)+a*j*.03,1,Math.abs(a)===3&&j>L-4?2:1,j%4?c[0]:c[1])}
  for(let i=0;i<s*1.9;i++){const u=i/(s*1.9),h=u<.16?s*.24:s*(.36+k*.02)*Math.sqrt(Math.max(0,1-Math.pow((u-.3)/.72,2))),X=x-f*s*.5+f*i;for(let j=-h;j<=h;j++){const l=.6-j/h*.45+(noise(i*.5,j*.6,3)-.5)*.5;p(X,y+j,1,1,l>.75?c[1]:l>.32?c[0]:c[2])}if(u>.62){const w=(u<.82?(u-.62)/.2:(1-u)/.18)*s*.42;p(X,y-h-w,1,w,c[0]);p(X,y+h,1,w,c[2]);p(X,y-h-w,1,1,c[1])}}
  disc(p,x-f*s*.28|0,y|0,Math.max(1.5,s*.13),Math.max(1.5,s*.13),'#f6e9b8');p(x-f*s*.28,y,Math.max(1,s*.1),Math.max(1,s*.1),'#0a0a18')}
/* tall leaf weed, a few swaying frames drawn once */
const weedC=new Map();
function weed(h,v,shade,f){const key=h+'|'+v+'|'+shade+'|'+f;let c=weedC.get(key);if(c)return c;c=canvas(34,h+4);const p=pen(c.getContext('2d')),C=[['#0c2f3a','#14505a','#1f7a72','#4fb893'],['#092433','#0f3c4c','#175a63','#2f8a80'],['#050f1c','#081828','#0c2236','#143350']][shade],a=f/8*6.283;
  for(let j=0;j<h;j++){const t=j/h,x=17+Math.sin(j*.05+v)*3.4*t+Math.sin(a+j*.035)*5*t*t,y=h+2-j;p(x,y,2,1,C[1]);p(x,y,1,1,C[2]);
    if(j%5===0&&j>4)for(const q of[-1,1]){const L=(11-t*6)*(.75+hash(j,q,v)*.5),dr=Math.sin(a+j*.05+q)*.22;for(let e=1;e<L;e++){const u=e/L,w=Math.max(1,Math.sin(u*3.1)*3.6),lx=x+q*e,ly=y-1-e*(.95+dr)+u*u*4;p(lx,ly,1,w,q<0?C[2]:C[1]);if(u<.8)p(lx,ly,1,1,q<0?C[3]:C[2])}if(hash(j,q,v+5)>.72)p(x+q*2,y-2,2,2,C[3])}}
  weedC.set(key,c);return c}
function whale(g,x,y,t){const p=pen(g);for(let i=0;i<62;i++){const u=i/62,h=u<.75?Math.sin(Math.min(1,u*1.5+.12)*Math.PI*.62)*13:13*(1-(u-.75)*3.4),b=Math.sin(t+u*3)*u*u*5;p(x+i,y-h*.55+b,1,Math.max(2,h),'#16385f');p(x+i,y-h*.55+b,1,1,'#2e6390');if(u<.6)p(x+i,y+h*.24+b,1,h*.2,'#3a6c94')}const b=Math.sin(t+3)*5;for(let j=0;j<8;j++){p(x+61+j,y-j*.9+b,3,1,'#16385f');p(x+61+j,y+j*.7+b,3,1,'#16385f')}p(x+7,y-1,1,1,'#d8f0ff');p(x+20,y+5,9,2,'#102c4c');p(x+22,y+7,6,2,'#102c4c')}

/* the krill: curled up, red, very small. Drawn one screen pixel at a time so the fine parts stay fine */
const KR=[{line:'#4f0817',dark:'#9b1230',mid:'#d51f3f',lite:'#ff4d5e',hi:'#ff9a98',fine:'#c01836'},{line:'#7a1f45',dark:'#c93a72',mid:'#ff6b9c',lite:'#ff97ba',hi:'#ffd2e0',fine:'#e0558a'}];
KR.push({line:'#6a3c08',dark:'#b8791a',mid:'#f2b52e',lite:'#ffd75e',hi:'#fff3b8',fine:'#d9962a'});
const xmas=(d=>d.getMonth()===11||d.getMonth()===0&&d.getDate()<7)(new Date());
function krill(g,x,y,t,{lift=false,n=3,s=1,wow=0,left=false,glow=true,gold=0,rot=0}={}){
  const c=krill.c||(krill.c=canvas(64,64)),k=c.getContext('2d'),p=pen(k),K=KR[gold?2:lift?1:0];k.clearRect(0,0,64,64);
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
  if(xmas&&!lift&&!gold){const X=Math.round(H[0]),Y=Math.round(H[1]-5);for(let j=-1;j<9;j++){const w=10-Math.max(0,j);p(X-5+j*.9,Y-j,w,1,'#5c0818')}for(let j=0;j<8;j++){const w=8-j;p(X-4+j*.9,Y-j,w,1,j%3===2?'#c0142e':'#ee2440')}p(X-5,Y+1,11,2,'#fff');p(X-5,Y+2,11,1,'#cfdcea');p(X+4,Y-9,3,3,'#fff')}
  g.save();g.translate(Math.round(x),Math.round(y));if(left)g.scale(-1,1);if(rot)g.rotate(rot);
  if(glow&&!lift){const r=g.createRadialGradient(0,0,4,0,0,36*s);r.addColorStop(0,'rgba(255,30,70,.42)');r.addColorStop(.5,'rgba(255,30,70,.13)');r.addColorStop(1,'rgba(255,30,70,0)');g.fillStyle=r;g.fillRect(-36*s,-36*s,72*s,72*s)}
  if(lift){const P=pen(g),cs=[['#ff5a3c','#ffb08e','#b52c1f'],['#4dc9f5','#c8f4ff','#1c7fb4'],['#ffc23a','#fff0b0','#c78212']],bx=[-7,7,0],by=[-27,-26,-34];
    for(let i=0;i<n;i++){const sx=Math.sin(t*1.3+i*2)*1.1,X=Math.round(bx[i]*s+sx),Y=Math.round(by[i]*s+Math.sin(t*1.7+i)*.8);for(let j=0;j<1;j+=.05)P(X*(1-j),Y+6*s+(-6*s-Y-6*s)*j,1,1,'#e6eef6');disc(P,X,Y,6.6*s,7.4*s,'#2a1420');disc(P,X,Y,5.7*s,6.5*s,cs[i][2]);disc(P,X-1,Y-1,4.7*s,5.4*s,cs[i][0]);P(X-3*s,Y-4*s,2*s,2*s,cs[i][1]);P(X-1,Y+7*s,2,2,cs[i][2])}}
  g.imageSmoothingEnabled=false;g.drawImage(c,0,0,64,64,Math.round(-29*s),Math.round((lift?-34:-32)*s),64*s,64*s);g.restore();
}

/* ---------- a creature or a craft for every result, 48 dots square ---------- */
const dome=(g,cx,cy,rx,ry,pal,tex=0,k=0)=>{const p=pen(g),n=pal.length;for(let y=-ry|0;y<=ry;y++)for(let x=-rx|0;x<=rx;x++){const e=(x*x)/(rx*rx)+(y*y)/(ry*ry);if(e>1)continue;let l=.58-(y/ry)*.4-(x/rx)*.16-(e>.8?.16:0);if(tex)l+=(noise((x+40)*.4,(y+40)*.4,k)-.5)*tex;p(cx+x,cy+y,1,1,pal[Math.max(0,Math.min(n-1,Math.floor(l*n+(bayer(x+64|0,y+64|0)-.5)*.6)))])}};
const line=(p,x0,y0,x1,y1,c,w=1)=>{const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);for(let i=0;i<=n;i++)p(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,w,w,c)};
const glow=(g,x,y,R,c,a)=>{const r=g.createRadialGradient(x,y,1,x,y,R);r.addColorStop(0,`rgba(${c},${a})`);r.addColorStop(1,`rgba(${c},0)`);g.fillStyle=r;g.fillRect(x-R,y-R,R*2,R*2)};
const BEAST={
'Plankton'(g,p,t){const b=Math.sin(t*2)*1.5,k=Math.sin(t*9);for(const s of[-1,1])for(let i=0;i<17;i++){p(24+s*(3+i),14+b+i*i*.045*(1+k*.12)-2,1,1,i%4===3?'#e8f4ff':'#8fb4d6');if(i%3===0)p(24+s*(3+i),12+b+i*i*.045,1,2,'#6b8fb4')}
  for(const s of[-1,1])for(let i=0;i<4;i++)line(p,24+s*3,20+b+i*3,24+s*(8+k*1.5),23+b+i*3,'#7fa4c8');dome(g,24,21+b,6,10,['#47688c','#6d92b8','#98bcdc','#c5def2','#f2faff'],.3);for(let i=0;i<4;i++)p(20,17+b+i*3,9,1,'rgba(40,70,110,.35)');dome(g,24,33+b,2.4,5,['#47688c','#7fa4c8','#c5def2']);for(const s of[-1,1])for(let i=0;i<7;i++)p(24+s*(1+i*.7),37+b+i,1,1,'#a9cbe8');p(23,13+b,3,2,'#ff5f66');p(23,13+b,1,1,'#ffd0d2');glow(g,24,22+b,20,'160,205,245',.22)},
'Too Clever'(g,p,t){const b=Math.sin(t*1.8)*1.5;for(let i=0;i<6;i++){const s=i<3?-1:1,k=i%3;let X=24+s*(2+k*3.4),Y=27+b;for(let j=0;j<17-k*2;j++){X+=s*(.35+k*.28)*Math.cos(j*.24+k)+Math.sin(t*2.5+j*.4+i)*.35;Y+=.85-(j>10?k*.18:0);p(X-1,Y,j<8?3:2,1,'#d9672f');p(X-1,Y,1,1,'#ffb27a');if(j%3===0)p(X,Y,1,1,'#ffe0c4')}}dome(g,24,18+b,10,11,['#8c3a1c','#c45a2a','#ee8242','#ffab6e','#ffdcb8'],.35);dome(g,24,27+b,8,4,['#8c3a1c','#c45a2a','#ee8242']);for(const s of[-1,1]){disc(p,24+s*4,22+b|0,2.6,2.6,'#fff6e0');p(23.5+s*4,21+b,2,3,'#1a0f1c')}for(let j=0;j<4;j++)p(15+j*5,6+b+Math.abs(j-1.5)*1,1,1,'#ffe9a8');glow(g,24,22+b,22,'255,154,92',.2)},
'Schooler'(g,p,t){[[26,15,1],[15,27,.8],[31,33,.85]].forEach(([x,y,s],q)=>{y+=Math.sin(t*2.4+q*2)*1.6;x+=Math.sin(t*1.3+q)*1.2;const k=Math.sin(t*9+q*2)*1.4;dome(g,x,y,9*s,5*s,['#0f5c74','#1d8fae','#38c2e0','#86e9fa','#e8fdff'],.2);for(let i=0;i<6*s;i++)p(x-9*s-i,y-1-i*.75+k*.4*(i/4),1,2+i*1.5,i%2?'#1d8fae':'#4de3ff');for(let i=0;i<5*s;i++)p(x-2+i*.6,y-5*s-3+i*.8,3,1,'#1d8fae');for(let i=0;i<3;i++)p(x-3+i*3*s,y-3*s+Math.abs(i-1),1,5*s,'rgba(255,214,92,.75)');disc(p,x+5*s|0,y-1|0,1.6,1.6,'#fff');p(x+5*s,y-1,1,1,'#081428');p(x+8*s,y+1.5,1,1,'#0f5c74')});glow(g,24,24,22,'77,227,255',.16)},
'Rare'(g,p,t){const b=Math.sin(t*1.6)*1.6,cx=22,cy=21+b;for(let i=0;i<8;i++)for(let j=0;j<11-(i%3);j++)p(31+j*.55+Math.sin(j*.5+t*3+i)*1.2,26+b+i*1.15+j*.35-3,1,1,j%3?'#ff9d86':'#ffe0d4');dome(g,cx,cy,14,14,['#6d1422','#a31f30','#d63a46','#ff6b6b','#ffb7a6'],.12);for(let a=-2.5;a<3;a+=.62){for(let r=4;r<14;r++){const q=a+r*.05;p(cx+Math.cos(q)*r,cy+Math.sin(q)*r,1.6,1.6,r>11?'#fff1df':'#ffe3c8')}}for(let a=0;a<11;a+=.09){const r=.4+a*.62;p(cx-1+Math.cos(a)*r,cy+Math.sin(a)*r,1,1,'#5a0f1c')}
  for(let j=0;j<10;j++)p(30-j*.2,23+b+j-2,4,1,'#e9786a');disc(p,32,25+b|0,2.4,2.4,'#fff3dc');p(32,24+b,1.6,2.5,'#1b0a10');glow(g,24,23+b,24,'255,95,102',.3)},
'Deep Cut'(g,p,t){const b=Math.sin(t*1.5)*1.6,o=(Math.sin(t*1.1)+1)*1.1;for(let i=0;i<9;i++)p(7-i*.3+Math.sin(t*4)*.6,17+b+i*1.7,4-i*.1,2,i%2?'#6b48a8':'#8d66d0');for(let i=0;i<9;i++)p(18+i*1.4,10+b+i*.35-Math.sin(i)*1.5,2,4,i%2?'#54378c':'#7a55bd');dome(g,24,25+b,15,12.5,['#241344','#3d2470','#5b3a9c','#7f59c8','#ab86ee'],.45);
  for(let y=0;y<9+o;y++){const w=Math.sqrt(1-Math.pow((y-4.5-o/2)/(5+o/2),2)||0)*10;p(39-w,26+b+y-o/2,w,1,'#12071f')}for(let i=0;i<5;i++){const x=30+i*2;for(let j=0;j<4-(i%2);j++){p(x+(j>1?.5:0),25+b+j-o/2+i*.2,j>1?1:1.6,1,'#f6f0ff');p(x+.5,35+b-j+o/2-i*.4,1,1,'#e3d6ff')}}disc(p,27,20+b|0,2.6,2.6,'#fff6c8');p(27,19+b,2,2.4,'#12071f');for(let i=0;i<7;i++)p(17+i,31+b+i*.4,4-i*.4,1,'#8d66d0');
  let X=27,Y=12+b;for(let i=0;i<13;i++){X+=.9;Y+=-1.1+i*.17;p(X,Y,1,1,'#9c78dc')}const f=.45+Math.sin(t*4)*.2;glow(g,X,Y+2,8,'235,205,255',f+.25);disc(p,X|0,Y+2|0,2.2,2.2,'#fdf2ff');for(let i=0;i<6;i++)p(12+i*3,34+b-Math.abs(i-2),1,1,'#e6b8ff')},
'One in a Krillion'(g,p,t){for(let i=0;i<12;i++){const a=i*.5236+t*.35,l=i%2?22:17;for(let r=11;r<l;r++)p(24+Math.cos(a)*r,24+Math.sin(a)*r,1,1,`rgba(255,226,120,${(1-(r-11)/(l-11))*.8})`)}glow(g,24,24,23,'255,205,70',.42);krill(g,24,27+Math.sin(t*2)*1.2,t,{glow:false,s:.7,gold:1});for(let i=0;i<13;i++){const h=[5,3,2,3,5,3,6,3,5,3,2,3,5][i];p(17+i,11-h+Math.sin(t*2)*1.2,1,h+2,i%4===0?'#fff3b8':'#ffcf3f')}p(17,12+Math.sin(t*2)*1.2,13,2,'#d9962a');for(const i of[2,6,10])p(17+i,12+Math.sin(t*2)*1.2,2,1,'#ff5d8f');for(let i=0;i<5;i++){const a=Math.sin(t*3+i*1.9);if(a>.2){const x=6+i*9,y=8+((i*17)%31);p(x-1,y,3,1,'#fff');p(x,y-1,1,3,'#fff')}}},
'none'(g,p,t){const b=Math.sin(t*1.5);for(let i=0;i<3;i++){const u=(t*.3+i*.33)%1,x=[19,28,24][i]+Math.sin(t*2+i)*2,y=40-u*34,r=2+i;for(let a=0;a<6.3;a+=.35)p(x+Math.cos(a)*r,y+Math.sin(a)*r,1,1,`rgba(190,220,245,${1-u*.8})`)}line(p,10,24+b,33,24+b,'#93a7c9',2);for(let i=0;i<5;i++){const h=6-Math.abs(i-2.6)*1.2;p(15+i*4,24+b-h,1,h*2+2,'#b9c9e4')}dome(g,36,25+b,6,6,['#5d6f8c','#93a7c9','#dbe6f7']);p(37,23+b,2,2,'#0b1526');for(let i=0;i<6;i++)p(10-i,24+b-i,1,2+i*2,'#93a7c9')},
'Grounded'(g,p,t){const b=(t*2.2)%1;dome(g,25,38,17,3,['#3d5a2c','#5d8a3c','#8cc05a']);for(let i=0;i<22;i++)p(10+i+b,35-(i>17?(i-17)*2:0)-(i<3?0:1),2,3+(i>17?1:0),i%5?'#d9b48a':'#c49a6c');for(let j=0;j<8;j++)p(33+b+j*.2,35-j,4,1,'#e6c49c');line(p,35+b,27,38+b,21+Math.sin(t*3),'#d9b48a');line(p,33+b,27,33+b,21-Math.sin(t*3),'#d9b48a');p(37.5+b,20+Math.sin(t*3),2,2,'#2a1a14');p(32.5+b,20-Math.sin(t*3),2,2,'#2a1a14');dome(g,20+b,26,10,10,['#5b3420','#8a5230','#b87642','#dea266','#f6d3a0'],.25);for(let a=0;a<14;a+=.08){const r=.3+a*.62;p(20+b+Math.cos(a+1)*r,26+Math.sin(a+1)*r,1,1,'#5b3420')}p(35+b,31,1,1,'#7a4a2c')},
'Treetop'(g,p,t){const bl=(t%3.4)<.14;line(p,4,41,44,39,'#5b3a24',3);line(p,4,40,44,38,'#a4774b');for(const s of[-1,1])for(let j=0;j<5;j++)p(24+s*(6+j*.5),9-j*.8,3,2,'#6b4a2c');dome(g,24,26,11,14,['#43301c','#6b4a2c','#94693c','#bf9356','#e3c184'],.5);dome(g,24,30,6.5,9,['#a88455','#d1b07c','#f0dcae'],.2);for(let i=0;i<4;i++)for(let j=0;j<3;j++)p(20+j*3+(i%2),26+i*3,2,1,'#94693c');for(const s of[-1,1]){disc(p,24+s*5,17,4.6,4.6,'#f0dcae');if(bl)p(21+s*5,17,6,1,'#43301c');else{disc(p,24+s*5,17,3,3,'#ffcf3f');disc(p,24+s*5,17,1.7,1.7,'#1a120c');p(23+s*5,16,1,1,'#fff')}}p(23,19,3,2,'#e8963a');p(24,21,1,2,'#b86a20');for(const s of[-1,1])for(let j=0;j<12;j++)p(24+s*(9+Math.sin(j*.26)*2.5),21+j,2,1,j%3?'#5b3f24':'#8a6238');for(const s of[-3,3])for(let i=-1;i<2;i++)p(24+s+i*1.4,39,1,3,'#e8963a');for(const[x,y]of[[7,37],[41,36],[12,42]]){p(x,y,4,2,'#5fa94f');p(x+1,y-1,2,1,'#a3d86a')}},
'Kite'(g,p,t){const k=Math.sin(t*1.8)*2,X=26+k*.6,Y=18+k*.5;for(let y=-14;y<=16;y++){const w=y<0?(14+y)*.82:(16-y)*.72;for(let x=-w;x<=w;x++){const q=(x<0?0:1)+(y<0?0:2),c=[['#ff7f5c','#ffb08e'],['#e8506a','#ff8d9b'],['#4dc27a','#93e6ae'],['#ffcf3f','#ffe99a']][q];p(X+x,Y+y,1,1,bayer(x+64|0,y+64|0)<.25+(-x-y)*.012?c[1]:c[0])}}line(p,X,Y-14,X,Y+16,'#5a2b3a');line(p,X-11,Y,X+11,Y,'#5a2b3a');for(let i=0;i<26;i++){const x=X-i*.7+Math.sin(i*.4+t*4)*2.4,y=Y+16+i*.55;p(x,y,1,1,'#f6f0e0');if(i%6===4){p(x-2,y-1,2,3,['#ff7f5c','#4dc3f5','#ffcf3f'][i%3]);p(x+1,y-1,2,3,['#ff7f5c','#4dc3f5','#ffcf3f'][i%3])}}},
'Cloud Nine'(g,p,t){const b=Math.sin(t*1.4)*1.5;for(let j=-14;j<=12;j++){const a=j<3?Math.sqrt(Math.max(0,1-(j/14.5)**2))*13:12.6*(1-(j-3)/13);for(let i=-a|0;i<=a;i++){const s=Math.floor((i/a*.98+1)*2.5),l=i<-a*.3?2:i<a*.45?1:0;p(24+i,17+b+j,1,1,[['#c2571f','#ff9d4a','#ffc88a'],['#d9c9a4','#fff1d0','#ffffff']][s%2][l])}}line(p,20,29+b,21,34+b,'#7a5230');line(p,28,29+b,27,34+b,'#7a5230');p(20,34+b,9,6,'#a4683a');p(20,34+b,9,1,'#e0a468');p(20,37+b,9,1,'#7a4a28');const c=[[10,41,6,4],[17,42,8,4],[36,40,7,4],[29,43,7,3]];for(const[x,y,rx,ry]of c)dome(g,x+Math.sin(t*.8+x)*1,y,rx,ry,['#9aa4dc','#c4ccf2','#eef1ff','#ffffff'])},
'Jet Stream'(g,p,t){const b=Math.sin(t*2)*1.2;for(let k=0;k<3;k++)for(let i=0;i<14;i++)if((i+t*22+k*5|0)%7<5)p(8-i*.9+k*2,31+b+i*.45+k*3-3,1,1,`rgba(255,255,255,${.8-i*.05})`);const P=(u,v)=>[10+u*.95+v*.1,33+b-u*.42+v];const c=['#7a2a4c','#b8446f','#ff7fb0','#ffb8d3','#fff0f6'];
  for(let u=4;u<20;u++){const[x,y]=P(16-u*.55,-3-u*.5);p(x,y,3,2,u<6?c[1]:c[3])}for(let u=0;u<34;u++){const r=u<4?u*.7+1:u>28?(34-u)*.62:3.7;for(let v=-r;v<=r;v++){const[x,y]=P(u,v);p(x,y,1.4,1,c[v<-r*.5?4:v<r*.1?3:v<r*.6?2:1])}}for(let u=0;u<17;u++){const[x,y]=P(20-u*.75,2+u*.85);p(x,y,7-u*.24,1.6,u%2?c[2]:c[1]);p(x,y,7-u*.24,1,c[3])}for(let u=0;u<9;u++){const[x,y]=P(4-u*.45,-3-u);p(x,y,5-u*.2,1,u%3?c[2]:c[1])}for(let u=9;u<27;u+=2.6){const[x,y]=P(u,-.8);p(x,y,1.4,1.6,'#2b3f6b')}{const[x,y]=P(29,-1.6);p(x,y,3,1.6,'#2b3f6b')}for(let u=0;u<5;u++){const[x,y]=P(17+u,7);p(x,y,1.4,3,c[u>3?4:1])}},
'Sky High'(g,p,t){const s=Math.sin(t*22)*1.2;for(let j=0;j<13+s;j++){const w=(1-j/14)*5.4;p(24-w,36+j*.95,w*2,1,j<4?'#fff6c8':j<8?'#ffc23f':'#ff6b3a');}for(let i=0;i<6;i++){const u=(t*1.6+i*.17)%1;p(24+Math.sin(i*5)*(4+u*8),40+u*8,2,2,`rgba(255,240,214,${.8-u*.8})`)}const c=['#8a6212','#c8931f','#ffd24a','#ffe899','#fffbe6'];for(const q of[-1,1])for(let j=0;j<11;j++)p(q<0?24-8-j*.5:24+6,25+j,3+j*.5,1,j%4?'#e8506a':'#ff9aa8');for(let y=0;y<32;y++){const r=y<13?Math.sin((y+1)/13*1.57)*7.4:7.4-(y>26?(y-26)*.4:0);for(let x=-r;x<=r;x++){const l=.62-x/r*.42;p(24+x,4+y,1,1,y<8?(l>.7?'#ff9aa8':l>.35?'#e8506a':'#a82c48'):c[Math.max(0,Math.min(4,Math.floor(l*5+(bayer(x+64|0,y)-.5)*.5)))])}}disc(p,24,18,4,4,'#8a6212');disc(p,24,18,3,3,'#3aa3d8');p(22,16,2,2,'#d6f4ff');p(17,29,15,1,'#c8931f');p(23,28,3,9,'#e8506a');p(23,28,1,9,'#ff9aa8');glow(g,24,41,7,'255,170,70',.35);for(let i=0;i<5;i++){const a=Math.sin(t*3+i*2);if(a>.2)p([6,41,9,43,38][i],[10,14,28,30,5][i],1,1,'#fff')}},
'nolift'(g,p,t){const b=Math.sin(t*1.4);const u=(t*.25)%1;line(p,24,20+b,20,44,'#c4d2ea');dome(g,25,15+b,8,7,['#6b7a96','#93a7c9','#c4d2ea','#eef4ff']);p(23,22+b,4,2,'#6b7a96');for(let i=0;i<4;i++)p(33+i*3,18+b+Math.sin(t*9+i)*2,2,1,`rgba(220,232,250,${.9-i*.2})`);p(17,12+b,6,1,'rgba(60,76,104,.8)');p(19,14+b,1,3,'rgba(60,76,104,.8)')},
};
function beast(c,name,t,size=48){if(c.width!==size){c.width=c.height=size}const g=c.getContext('2d'),b=BEAST[name]||BEAST.none;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,size,size);if(size!==48){const k=beast.c||(beast.c=canvas(48,48)),q=k.getContext('2d');q.clearRect(0,0,48,48);b(q,pen(q),t);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(k,0,0,size,size)}else b(g,pen(g),t)}
const face=new Map();
/* a still, small one for the lines on the way down */
const icon=n=>{let u=face.get(n);if(!u){const c=canvas(26,26);beast(c,n,1,26);face.set(n,u=c.toDataURL())}return u};

/* ---------- the stage: scenery on one canvas at two screen pixels a dot, small things on another at one ---------- */
const st={k:'dive',m:0,to:0,W:0,V:0,w:0,h:0,scale:2,world:{},t:0,kr:null,bub:[],dots:[],wow:0,lives:3,view:'home',off:.5,deepUI:false,krill:{x:-99,y:0,vx:0,vy:0,tx:0,ty:0,next:0,left:false}};
let el,cx,fe,fx,last=0,full=0,tween=null;
const frac=(k,m)=>m<14000?m/14000*.72:Math.min(1,.72+(m-14000)/86000*.28);
const VIEW={home:.56,ask:.25,mid:.52};
function size(force){
  const w=innerWidth,h=innerHeight;if(!force&&w===full.w&&h<=full.h)return; // ignore the keyboard opening
  full={w,h};const sc=2;st.scale=sc;st.w=w;st.h=h;st.W=Math.ceil(w/sc);st.V=Math.ceil(h/sc);el.width=st.W;el.height=st.V;el.style.width=st.W*sc+'px';el.style.height=st.V*sc+'px';fe.width=w;fe.height=h;fe.style.width=w+'px';fe.style.height=h+'px';st.world={};readyWorld();
}
/* the climb takes a moment to paint, so it is done in small pieces while nothing else is going on (readyWorld) */
let easel=null;
const paint=all=>{if(!easel||easel.W!==st.W||easel.V!==st.V)easel={W:st.W,V:st.V,g:forest(st.W,st.V)};do{const s=easel.g.next();if(s.done){st.world.climb=s.value;easel=null;return true}}while(all);return false};
const readyWorld=()=>{if(st.world.climb||!st.W)return;const go=()=>{if(st.world.climb)return;if(!tween)paint();setTimeout(go,60)};setTimeout(go,900)};
const world=(k=st.k)=>{if(!st.world[k]){if(k==='dive')st.world.dive=sea(st.W,st.V);else paint(true)}return st.world[k]};
const cam=()=>{const w=world();if(st.k==='dive')return Math.round(Math.max(0,Math.min(w.H-st.V,w.top+st.m-st.V*st.off)));return Math.round((1-frac(st.k,st.m))*(w.H-st.V))};
/* where a depth or height sits on the screen, in screen pixels */
const at=(k,m)=>{const w=world(k);return k==='dive'?w.top+m:(1-frac(k,m))*(w.H-st.V)+st.V*.5};
const yOf=m=>(at(st.k,m)-cam())*st.scale;
const ease=u=>u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;
/* sink or float to a point, taking longer the further it is */
function go(m,ms){st.to=m;tween=ms?{a:st.m,b:m,t:0,d:ms/1000}:null;if(!ms)st.m=m}
/* a rush of bubbles from the box when an answer is wrong */
function fizz(){for(let i=0;i<16;i++)st.k==='dive'?st.bub.push([st.w*(.3+Math.random()*.4),st.h*(.8+Math.random()*.12),1+Math.random()*4.5]):st.dots.push([st.w*(.3+Math.random()*.4),st.h*.84,(Math.random()-.5)*70,-40-Math.random()*60,.5+Math.random()*.6,'#ff9dba',2])}
function burst(x,y,c,few){for(let i=0;i<(few?16:52);i++){const a=Math.random()*6.28,v=20+Math.random()*(few?80:130);st.dots.push([x,y,Math.cos(a)*v,Math.sin(a)*v,.5+Math.random()*.7,c,Math.random()<.3?3:2])}}
function ring(p,x,y,r,c){x=Math.round(x);y=Math.round(y);if(r<1.5){p(x,y,2,2,c);return}let a=Math.round(r),b=0,e=1-a;while(a>=b){for(const[i,j]of[[a,b],[b,a],[-b,a],[-a,b],[-a,-b],[-b,-a],[b,-a],[a,-b]])p(x+i,y+j,1,1,c);b++;if(e<0)e+=2*b+1;else{a--;e+=2*(b-a)+1}}}
function shadowFish(p,x,y,s,left,c){const f=left?-1:1;for(let i=-9;i<=9;i++){const h=Math.sqrt(Math.max(0,1-(i*i)/85))*3.6*s;p(x+i*s*f,y-h,Math.max(1,s),h*2,c)}for(let i=0;i<5;i++)p(x-(9+i)*s*f,y-(1+i*.7)*s,Math.max(1,s),(2+i*1.4)*s,c);p(x-1*s*f,y-5*s,3*s,2*s,c);p(x+6*s*f,y-1.4*s,1,1,'rgba(190,215,235,.55)')}
const blub=document.createElement('div');blub.className='blub';blub.textContent='blub!';blub.hidden=true;
function swim(dt,t){
  const K=st.krill,a=st.kr&&st.kr();if(!a){K.off=true;blub.hidden=true;return}
  const lift=st.k==='climb';if(K.off||K.x<-50){K.x=K.tx=(a.x0+a.x1)/2;K.y=K.ty=(a.y0+a.y1)/2;K.off=false}
  if(st.wow>.2){K.tx=st.w/2;K.ty=st.h*(lift?.33:.53);K.next=t+.6}
  else if(t>K.next||K.tx<a.x0-2||K.tx>a.x1+2||K.ty<a.y0-2||K.ty>a.y1+2){K.tx=a.x0+Math.random()*(a.x1-a.x0);K.ty=a.y0+Math.random()*(a.y1-a.y0);K.next=t+2.5+Math.random()*3;if(Math.random()<.22&&!lift){K.say=t+1.3;bubbles(3)}}
  const q=st.wow>.2?5:lift?.7:1.1;K.vx+=((K.tx-K.x)*q-K.vx)*Math.min(1,dt*2.6);K.vy+=((K.ty-K.y)*q-K.vy)*Math.min(1,dt*2.6);K.x+=K.vx*dt;K.y+=K.vy*dt;if(Math.abs(K.vx)>5)K.left=K.vx<0;
  K.rot=(K.rot||0)+((tween&&!lift?.5+Math.sin(t*2.2)*.3:0)-(K.rot||0))*Math.min(1,dt*3);
  krill(fx,K.x,K.y+Math.sin(t*1.8)*3,t,{lift,n:st.lives,wow:st.wow,left:K.left,rot:K.rot});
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
  if(st.wow>.05&&tween){const v=Math.min(1,Math.abs(ease(Math.min(1,tween.t/tween.d+.02))-ease(tween.t/tween.d))*18);st.zip=(st.zip||0)*.8+v*.2;const n=st.k==='climb'?26:16,s=st.k==='climb'?1:-1;for(let i=0;i<n;i++){const L=(30+hash(i,1)*120)*st.zip,X=hash(i,2)*st.w,Y=((hash(i,3)*1.6+t*(1.1+hash(i,4)*1.3))%1.6-.3)*st.h;if(L>6)q(X,s>0?Y:st.h-Y,1+(i%5===0),L,st.k==='climb'?`rgba(236,255,214,${.16+hash(i,5)*.3})`:`rgba(150,215,240,${.07+hash(i,5)*.14})`)}
    if(st.trail&&Math.random()<dt*46)st.dots.push([st.krill.x+(Math.random()-.5)*20,st.krill.y+(st.k==='climb'?26:-14),(Math.random()-.5)*36,st.k==='climb'?60:-70,.5+Math.random()*.5,st.trail,Math.random()<.4?3:2])}
  st.dots=st.dots.filter(d=>{d[4]-=dt;d[0]+=d[2]*dt;d[1]+=d[3]*dt;d[3]-=30*dt;fx.globalAlpha=Math.max(0,Math.min(1,d[4]*2));q(d[0],d[1],d[6],d[6],d[5]);fx.globalAlpha=1;return d[4]>0});
  swim(dt,t);st.tick&&st.tick();
}
const BOATS=['.....r................','.....rrr..............','.....rrrrr............','.....rrr..............','.....p................','.....p......ww........','.....p.....wwww.......','.....p.....wlwl.......','..hh.p..hhhwwwwhhhh...','oooooooooooooooooooooo','.odddddddddddddddddo..','..ooooooooooooooooo...'];
const boatS=spr(BOATS,{r:'#ff4d7f',p:'#1a2536',w:'#243349',l:'#f3c96a',h:'#2f425c',o:'#0f1826',d:'#1b2a3e'});
function sea2(t,y,w,p,q){
  const{W,V}=st,D=m=>w.top+m-y,on=(Y,h)=>Y>-h&&Y<V+h,put=(s,x,Y,left)=>cx.drawImage(left?s:mir(s),Math.round(x),Math.round(Y));let Y;
  if(y<w.top+8){const s=w.top-y,n=Math.min(6,Math.max(4,Math.round(W/90)));
    for(let i=0;i<n*2;i++){const c=w.clouds[i%4],sp=W+c.width*1.3,x=((i*.618*sp+t*(1.1+i%3*.5))%sp)-c.width,Y=s-V*(.09+((i*.37)%.52))-c.height*.6;if(Y>-c.height)cx.drawImage(i%2?c:mir(c),Math.round(x),Math.round(Y))}
    for(let i=0;i<3;i++){const X=(t*(5+i)+i*47)%(W+40)-20;cx.drawImage(BIRD[(t*3+i|0)%2],Math.round(X),Math.round(s-V*(.16+i*.05)+Math.sin(t+i)*3))}
    const wave=x=>Math.round(Math.sin(x*.045+t*1.1)*1.5+Math.sin(x*.021-t*.7)*1.6);
    for(let x=0;x<W;x++)if((x+Math.sin(t+x)*2|0)%3===0)p(x,s-3-(hash(x,1)*5|0)+wave(x),2+hash(x,2)*4,1,'rgba(90,150,190,.35)');
    const bx=Math.round(W*.25),b=wave(bx+10);cx.drawImage(boatS,bx,s-boatS.height+3+b);
    for(let x=0;x<W;x++){const a=wave(x);p(x,s+a,1,12,'#2c6b9c');p(x,s+a,1,1,'#eef8fb');p(x,s+a+1,1,1,(x+(t*6|0))%7<3?'#c9e8f0':'#79b4d2');p(x,s+a+2,1,2,'#4a90bd');p(x,s+a+4,1,2,'#3a7dad')}
    for(let i=0;i<W/6;i++){const x=(i*53+t*4)%W,a=.12+.16*Math.sin(t*2+i);if(a>0)p(x,s+9+(i*17)%46,3+i%7,1,`rgba(178,226,240,${a})`)}}
  // weed, moving with the swell
  for(const[wx,d,h,v,dark]of w.weeds){const H=Math.round(h/6)*6;Y=D(d)-H;if(Y>V||Y+H<-4)continue;const sh=d>520?2:dark>.55?1:0,f=((t*.9+v)%8|0);cx.drawImage(weed(H,Math.round(v)%5,sh,f),Math.round(wx-17),Math.round(Y))}
  // a silver shoal that turns together
  for(const[m,n,k]of[[70,26,1],[270,34,-1],[620,22,1]]){Y=D(m);if(!on(Y,60))continue;const X=W/2+Math.sin(t*.16*k+m)*W*.55,dir=Math.cos(t*.16*k+m)*k>0?1:-1;for(let i=0;i<n;i++){const a=i*2.4,R=Math.sqrt(i)*5.4,x=X+Math.cos(a+t*.3)*R*1.7,yy=Y+Math.sin(a+t*.3)*R*.8+Math.sin(t*2+i)*1.2,g=Math.sin(t*2.2-x*.07+yy*.05)>.72;p(x-2,yy,5,2,m<400?(g?'#f2fbff':'#7fb0cc'):(g?'#8fc4dc':'#2f5f80'));p(x-2,yy+1,5,1,m<400?'#3e6f92':'#1b3d58');p(x-dir*3,yy-1,1,1,m<400?'#5b8fb0':'#24506e');p(x-dir*3,yy+2,1,1,m<400?'#5b8fb0':'#24506e');p(x+dir*2,yy,1,1,'#0c1c2c')}}
  // black fish crossing, thinning out as it gets darker
  for(let i=0;i<34;i++){const m=18+i*46+(i%3)*17;Y=D(m)*2;if(!on(Y/2,12))continue;const left=i%2,span=st.w+80,x=((i*137+t*(11+i%4*5))%span)-40;shadowFish(q,left?st.w-x:x,Y+Math.sin(t+i)*4,.75+(i%4)*.17,left,m<500?'rgba(6,16,32,.86)':'rgba(2,6,14,.8)')}
  // coloured ones closer by
  for(let i=0;i<9;i++){Y=D(48+i*52);if(!on(Y,10))continue;const left=i%2===0,span=W+50,x=((i*61+t*(6+i%3*3))%span)-25,s=fishes[i%4];put(s,left?W-x:x,Y+Math.sin(t*1.4+i)*3,!left)}
  Y=D(205);if(on(Y,20)){const x=(t*5)%(W+90)-30;put(turtle,x,Y+Math.sin(t)*4)}
  Y=D(1010);if(on(Y,40)){cx.globalAlpha=.62;whale(cx,W+40-(t*7)%(W+190),Y,t);cx.globalAlpha=1}
  const J=[['#7a4aa8','#c9a0ea','#4a2a78','rgba(170,110,255,.07)'],['#2f7f9f','#9fdcec','#1b4f70','rgba(110,220,255,.07)'],['#b0487c','#ffb0d0','#6a2450','rgba(255,120,180,.07)']];
  for(let i=0;i<15;i++){Y=D(400+i*215)+Math.sin(t*.6+i)*7;if(on(Y,50))jelly(cx,W*((i%2?.8:.06)+((i*.37)%.14)),Y,5+i%4*2,t+i,J[i%3])}
  for(const[m,x,s]of[[760,.24,1],[1750,.72,2],[2900,.3,3],[4300,.66,4],[5600,.28,5]]){Y=D(m);if(on(Y,150))chain(cx,W*x,Y,44,t,s%2?['#2a8f98','#7ff5ea','#14505c','rgba(90,240,230,.13)']:['#8a5ac0','#e0b0ff','#452a70','rgba(200,130,255,.13)'],s)}
  for(const[m,s,k]of[[930,11,1],[2150,15,0],[3400,12,1],[5050,17,0]]){Y=D(m)+Math.sin(t*.5+m)*8;if(!on(Y,40))continue;const u=((t*(5+s*.3)+m)%(W+130))-65;squid(cx,k?W-u:u,Y,s,t,[['#b5384a','#ff8d86','#6a1c30'],['#8d4fa0','#e2a4e8','#4a2560']][k],k)}
  for(let i=0;i<9;i++){Y=D(1250+i*560);if(!on(Y,30))continue;const left=i%2===0,x=(t*5+i*90)%(W+70)-35,X=left?W-x:x,f=.5+Math.sin(t*3+i)*.3,lx=left?X+12:X+9;for(let r=20;r>2;r-=3){cx.fillStyle=`rgba(190,255,235,${f*.075})`;for(let k=-r;k<=r;k++){const n=Math.sqrt(r*r-k*k)|0;cx.fillRect(lx-n|0,Y+1+k|0,n*2+1,1)}}put(angler,X,Y,left);p(lx,Y+1,2,2,'#f4fff8')}
  if(st.m>700)for(let i=0;i<38;i++){const a=Math.sin(t*(.6+i%5*.2)+i*2);if(a>.1){const X=(i*61+Math.sin(t*.3+i)*8)%st.w,Z=((i*89-y*.8)%st.h+st.h)%st.h,c=['110,235,250','170,250,195','250,150,235'][i%3];q(X-2,Z-2,6,6,`rgba(${c},.12)`);q(X,Z,2,2,`rgba(${c},.85)`)}}
  // the sounder's trace, while the clock runs
  if(st.sonar)for(let i=0;i<Math.min(16,st.w/27);i++){const u=((t*.35+i/16)%1),k=Math.sin(u*3.14);q(st.w*.1+i*27,st.h*.76+Math.sin(i*.62+t*1.2)*21,4,4,`rgba(60,190,210,${.12+k*.55})`)}
}
function sky2(t,y,w,p){
  const{W,V}=st,D=m=>at('climb',m)-y,on=(Y,h)=>Y>-h&&Y<V+h,H=w.H;let Y;
  Y=D(60000);if(on(Y,20))cx.drawImage(sat,Math.round((t*5+30)%(W+60)-30),Math.round(Y+Math.sin(t*.3)*5));
  if(y<V*2.4){for(let i=0;i<22;i++){const a=Math.sin(t*(1+i%3*.5)+i*3);if(a>.4)p((i*73)%W,((i*47)%(V*2)-y),1,1,'#fff')}const u=(t%7)/1.1;if(u<1){for(let i=0;i<12;i++)p(W*.75-u*70-i*-1.4,V*.2+u*34-i*.7-y,1,1,`rgba(255,255,255,${1-i*.08})`)}}
  // the view behind moves slower than the trees in front of it
  const q=(w.can-y)/V,vy=Math.round(V*(-.02+(q-.8)*.115));
  if(q>-.2&&vy<V)cx.drawImage(w.view,0,vy);
  if(q>-.2&&vy<V*.5){const g=vy+V*.578;for(let i=0;i<9;i++){const a=Math.sin(t*1.7+i*2.1);if(a>0)p(W*(.3+((i*.381)%.42)),g+(i%4-1.5)*V*.007,2+a*3,1,`rgba(240,255,250,${a*.8})`)}}
  for(let i=0;i<3;i++){Y=D(2700+i*1500);if(on(Y,30))for(let j=0;j<5;j++){const x=(t*(9+i*3)+i*60)%(W+80)-20;cx.drawImage(BIRD[(t*4+j|0)%2],Math.round(x-j*7),Math.round(Y+Math.abs(j-2)*-4+j*3))}}
  // clouds: far ones small and slow, near ones large
  const cl=(i,n)=>{const c=w.clouds[i%5],sp=W+c.width*1.4,k=.5+(i%3)*.45,x=((i*.618*sp+t*k*1.6)%sp)-c.width*1.1,Y=D(2900+i*620+(i%4)*170);if(on(Y,c.height))cx.drawImage(i%2?c:mir(c),Math.round(x),Math.round(Y-c.height*.6))};
  for(let i=0;i<17;i++)cl(i);
  Y=D(10800);if(on(Y,20)){const x=(t*16)%(W+120)-40;for(let i=0;i<34;i++)p(x-6-i*2,Y+4,2,1,`rgba(255,255,255,${.7-i*.02})`);cx.drawImage(plane,Math.round(x),Math.round(Y))}
  // a hot-air balloon and a kite, for company
  Y=D(3700);if(on(Y,40)){const X=Math.round(W*.2+Math.sin(t*.12)*W*.1);Y=Math.round(Y+Math.sin(t*.5)*3);for(let j=-13;j<=13;j++){const a=j<4?Math.sqrt(1-(j/13.5)**2)*12:12*Math.sqrt(1-(4/13.5)**2)*(1-(j-4)/13);for(let i=-a|0;i<=a;i++)p(X+i,Y+j,1,1,[['#b5304a','#e8506a','#ff8d9b'],['#c98a2a','#f3bb4d','#ffe09a']][Math.abs(Math.floor(i/(a/2.6)))%2][i<-a*.35?2:i<a*.4?1:0])}p(X-3,Y+14,1,5,'#5b3a24');p(X+3,Y+14,1,5,'#5b3a24');p(X-4,Y+19,9,5,'#8a5a34');p(X-4,Y+19,9,1,'#c9935c');p(X-4,Y+23,9,1,'#5b3a24')}
  // the wood in front
  if(y+V>w.T)cx.drawImage(w.wood,0,w.T-y);
  Y=H-V-y;
  if(Y<V){for(let i=0;i<14;i++){const a=Math.sin(t*(1+i%4*.3)+i*1.9);if(a>.1){const X=W*((i*.381)%1)+Math.sin(t*.5+i)*9,q=Y+V*(.3+((i*.27)%.55))+Math.cos(t*.4+i*2)*7;p(X-1,q,3,1,'rgba(240,255,150,.3)');p(X,q-1,1,3,'rgba(240,255,150,.3)');p(X,q,1,1,a>.7?'#fffbd0':'#e8ff9a')}}
    const g=w.ground-y+V*.1;for(let i=0;i<7;i++){const a=(t*.5+i*.4)%1;p(W*.5-16+i*6+Math.sin(i*9)*9,g+(i%3-1)*3,3+a*4,1,`rgba(235,255,250,${.8-a*.7})`)}
    // leaves coming down, a butterfly by the pond
    for(let i=0;i<9;i++){const u=(t*(.035+i%3*.012)+i*.17)%1,X=W*(.08+i*.105)+Math.sin(t*1.1+i*3)*9,f=Math.sin(t*3+i)>0;p(X,Y+V*u,f?3:2,1,['#8ed05a','#c8e66a','#e6b450'][i%3]);p(X+(f?1:0),Y+V*u+1,f?1:2,1,['#5fa040','#93b84a','#b9803a'][i%3])}
    for(let i=0;i<2;i++){const X=W*(.32+i*.34)+Math.sin(t*.7+i*2)*14,Y1=g-14-i*9+Math.sin(t*1.3+i)*7,f=(t*9+i|0)%2;p(X,Y1,1,3,'#2a1c14');if(f){p(X-2,Y1-1,2,3,i?'#7fc8ff':'#ffae4a');p(X+1,Y1-1,2,3,i?'#b9e4ff':'#ffd08a')}else{p(X-1,Y1-1,1,3,i?'#7fc8ff':'#ffae4a');p(X+1,Y1-1,1,3,i?'#b9e4ff':'#ffd08a')}}}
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
return{st,size,camp,go,burst,fizz,beast,icon,yOf,bubbles,mount(c){el=c;cx=c.getContext('2d');fe=document.createElement('canvas');fe.id='fine';fe.setAttribute('aria-hidden','true');c.after(fe,blub);fx=fe.getContext('2d');size(true);addEventListener('resize',()=>size());requestAnimationFrame(frame)},krill,cam,at};
})();
