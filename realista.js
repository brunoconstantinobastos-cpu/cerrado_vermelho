// Visual realista: texturas e sprites gerados por código. Usado quando S.real está ligado.
const REAL={tex:{},ch:{}};
{
const rg=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const novo=(w,h,k=1)=>{const c=document.createElement('canvas');c.width=w*k;c.height=h*k;const g=c.getContext('2d');g.scale(k,k);return[c,g]};
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const cor=(a,b,t)=>`rgb(${a.map((v,i)=>v+(b[i]-v)*t|0).join()})`;
const linha=(g,d,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.stroke(new Path2D(d))};
const forma=(g,d,c)=>{g.fillStyle=c;g.fill(new Path2D(d))};
const oval=(g,x,y,a,b,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill()};
REAL.sombra=(g,x,y,a,b,f=.5)=>{g.save();g.translate(x,y);g.scale(1,b/a);const q=g.createRadialGradient(0,0,0,0,0,a);q.addColorStop(0,`rgba(20,8,4,${f})`);q.addColorStop(.5,`rgba(20,8,4,${f*.6})`);q.addColorStop(1,'rgba(20,8,4,0)');g.fillStyle=q;g.fillRect(-a,-a,a*2,a*2);g.restore()};
// ruído que se repete sem emenda
function ruido(n,cel,r){const L=Float32Array.from({length:cel*cel},r),o=new Float32Array(n*n),q=n/cel;for(let y=0;y<n;y++){const v=y/q,j=v|0,b=v-j,t=b*b*(3-2*b),j1=(j+1)%cel;for(let x=0;x<n;x++){const u=x/q,i=u|0,a=u-i,s=a*a*(3-2*a),i1=(i+1)%cel;const p=L[j*cel+i],p1=L[j*cel+i1],k=L[j1*cel+i],k1=L[j1*cel+i1];o[y*n+x]=(p+(p1-p)*s)*(1-t)+(k+(k1-k)*s)*t}}return o}
const CHAO={abrigo:['#6f3a24','#a4623f','#7b7540',.36],mata:['#573720','#8a5b38','#59632f',.62],pedreira:['#6b4635','#a17a62','#756552',.3],cidade:['#54494a','#857870','#5c6142',.34],vale:['#5a4c36','#8f7f5e','#5f6038',.42]};
REAL.chao=id=>{if(REAL.ch[id])return REAL.ch[id];const n=768,r=rg(id.length*91+7),A=ruido(n,5,r),B=ruido(n,14,r),D=ruido(n,48,r),E=ruido(n,170,r),M=ruido(n,7,r),[a,b,m,q]=CHAO[id],c0=hex(a),c1=hex(b),c2=hex(m);
  const h=new Float32Array(n*n);for(let i=0;i<h.length;i++)h[i]=A[i]*.4+B[i]*.3+D[i]*.17+E[i]*.13;
  const [c,g]=novo(n,n),im=g.createImageData(n,n),P=im.data;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x,k=((y+n-2)%n)*n+(x+n-2)%n,luz=(h[i]-h[k])*210+9,t=Math.max(0,Math.min(1,(h[i]-.3)*2.3)),v=Math.max(0,Math.min(1,(M[i]*.7+D[i]*.45-(1-q))*3.2))*.8,gr=(r()-.5)*15;
    for(let z=0;z<3;z++){let w=c0[z]+(c1[z]-c0[z])*t;w+=(c2[z]-w)*v;P[i*4+z]=w+luz+gr}P[i*4+3]=255}
  g.putImageData(im,0,0);
  for(let i=0;i<260;i++){const x=10+r()*(n-20),y=10+r()*(n-20),s=.8+r()*r()*5;oval(g,x+s*.5,y+s*.5,s*1.150,s*.8,'rgba(20,8,4,.45)');const t=r();oval(g,x,y,s,s*.7,cor(c0,[190,172,155],.35+t*.4));oval(g,x-s*.25,y-s*.25,s*.5,s*.3,'rgba(255,240,220,.3)')}
  for(let i=0;i<34;i++){let x=60+r()*(n-120),y=60+r()*(n-120),d=`M${x} ${y}`;for(let j=0;j<5;j++)d+=`l${(r()-.4)*20} ${(r()-.5)*18}`;linha(g,d,'rgba(35,14,8,.35)',1.200)}
  return REAL.ch[id]=c};
// massa de folhas iluminada pelo alto à esquerda
function folhas(g,bl,n,r,esc,cl,tam){for(const b of bl)oval(g,b[0]+1,b[1]+2,b[2]*.86,b[2]*.72,esc);const F=[];
  for(let i=0;i<n;i++){const b=bl[r()*bl.length|0],a=r()*6.283,q=Math.sqrt(r()),x=Math.cos(a)*q,y=Math.sin(a)*q,l=.46-x*.3-y*.45+(1-q)*.12+(r()-.5)*.36;F.push([b[0]+x*b[2]*1.060,b[1]+y*b[2]*.86,l,a])}
  F.sort((a,b)=>a[2]-b[2]);for(const f of F){const t=Math.max(0,Math.min(.999,f[2]))*(cl.length-1),i=t|0;g.fillStyle=cor(cl[i],cl[i+1],t-i);g.beginPath();g.ellipse(f[0],f[1],tam*(1+r()*.7),tam*.62,f[3]+r()*2,0,7);g.fill()}}
const graos=(g,w,h,n,r,a=.22)=>{g.globalCompositeOperation='source-atop';for(let i=0;i<n;i++){g.fillStyle=r()<.58?`rgba(20,8,4,${a*r()})`:`rgba(255,238,214,${a*.8*r()})`;const s=.4+r()*1.300;g.fillRect(r()*w,r()*h,s*(1+r()*2),s)}g.globalCompositeOperation='source-over'};
REAL.monta=SP=>{
  if(SP.r_arvore0)return;const k=3,add=(n,w,h,f)=>{const[c,g]=novo(w,h,k);f(g);SP['r_'+n]={c,w,h}};
  const verde=['#141c0c','#2b3a18','#4a5c27','#6f7f3a','#a2a75a'].map(hex),ipe=['#4a2a06','#8f5a0c','#cf8f17','#efbd3a','#ffe58c'].map(hex);
  for(let v=0;v<3;v++)for(const[n,cl,es]of[['arvore',verde,'#10170a'],['ipe',ipe,'#4a2c08']])add(n+v,124,150,g=>{const r=rg(v*31+(n=='ipe'?9:2));REAL.sombra(g,72,137,48,13,.55);
    const T='M61 138C64 120 52 110 59 88',G='M59 110C70 100 76 90 82 72M58 104C48 98 40 88 36 72M60 92C62 84 60 74 62 62';
    linha(g,G,'#23140d',6.500);linha(g,T,'#23140d',11);linha(g,G,'#5b4334',3.500);linha(g,'M60 137C62 120 50 110 57 90','#6b5140',5.500);linha(g,'M58 136C60 120 49 110 55 92','#a08672',1.500);
    for(let i=0;i<60;i++){const y=92+r()*44;linha(g,`M${55+r()*9} ${y}l${r()*3-1} ${2+r()*3}`,r()<.6?'#1c0f09aa':'#b69a8466',.7)}
    const bl=[];for(let i=0;i<13;i++){const a=i*2.400,q=8+Math.sqrt(i/13)*33;bl.push([60+Math.cos(a)*q,50+Math.sin(a)*q*.68,13+r()*8])}
    folhas(g,bl,2500,r,es,cl,1.350)});
  for(const n of['pedra','minerio'])add(n,72,62,g=>{const r=rg(n.length*7);REAL.sombra(g,40,51,36,11,.6);const D='M7 49L9 33 15 20 27 10 41 8 52 14 62 27 66 41 62 51 47 56 25 56z',p=new Path2D(D),q=g.createLinearGradient(14,8,56,58);const es=n=='minerio';q.addColorStop(0,es?'#a08d84':'#bcb4a8');q.addColorStop(.45,es?'#66544d':'#837a71');q.addColorStop(1,es?'#2a1f1c':'#3c3531');g.fillStyle=q;g.fill(p);g.save();g.clip(p);
    forma(g,'M41 8L46 28 40 56 70 60 70 10z','rgba(20,10,6,.24)');forma(g,'M15 20L27 10 41 8 46 28 24 33z','rgba(255,244,228,.16)');forma(g,'M24 33L46 28 40 56 20 56z','rgba(20,10,6,.08)');
    linha(g,'M15 20L24 33 20 56M24 33L46 28 41 8M46 28L40 56M46 28L64 34','rgba(25,12,8,.4)',.9);for(let i=0;i<7;i++){linha(g,`M${10+r()*46} ${14+r()*34}l${r()*9-4} ${r()*8}l${r()*8-4} ${r()*6}`,'rgba(20,8,4,.5)',.7)}
    if(es)for(let i=0;i<13;i++){const x=12+r()*46,y=14+r()*36,s=2+r()*3.500;forma(g,`M${x} ${y}l${s} ${-s*.6}l${s*.9} ${s*.7}l${-s*.4} ${s}l${-s*1.200} 0z`,'#a34f1f');forma(g,`M${x} ${y}l${s} ${-s*.6}l${s*.3} ${s*.6}z`,'#eb9a55')}
    else for(let i=0;i<70;i++)oval(g,10+r()*22,40+r()*15,1.300,.9,`rgba(${88+r()*40|0},${96+r()*30|0},52,.4)`);
    g.restore();graos(g,72,62,1500,r,.4)});
  add('arbusto',56,50,g=>{const r=rg(5);REAL.sombra(g,30,42,26,8,.55);folhas(g,[[18,32,12],[37,32,12],[27,23,13],[13,27,9],[43,26,9]],820,r,'#141c0c',verde,1.300);for(const p of[[16,28],[30,20],[38,31],[25,35],[42,23]]){oval(g,p[0]+.6,p[1]+.8,3.400,3.400,'#3a2206');oval(g,p[0],p[1],3,3,'#a9951f');oval(g,p[0]-.9,p[1]-1,1.300,1.100,'#f2df86')}});
  add('capim',40,40,g=>{const r=rg(8);REAL.sombra(g,21,36,16,5,.4);for(let i=0;i<46;i++){const x=20+(r()-.5)*9,f=(r()-.5)*34,h=14+r()*20;linha(g,`M${x} 37Q${x+f*.25} ${37-h*.7} ${x+f} ${37-h}`,cor([92,78,34],[216,190,112],r()),.8+r()*.6)}});
  add('tufo',30,24,g=>{const r=rg(3);for(let i=0;i<20;i++){const x=15+(r()-.5)*7,f=(r()-.5)*20,h=6+r()*12;linha(g,`M${x} 22Q${x+f*.2} ${22-h*.7} ${x+f} ${22-h}`,cor([84,72,34],[198,172,98],r()),.8)}});
  add('javali',64,44,g=>{const r=rg(12);oval(g,28,22,20,12,'#2b1b14');oval(g,24,19,16,9,'#38241a');oval(g,45,23,10,8,'#2b1b14');oval(g,55,26,5,4,'#4e342a');oval(g,58,26,2,2.500,'#17100c');forma(g,'M38 16l2-8 6 7z','#221510');
    for(let i=0;i<520;i++){const a=r()*6.283,q=Math.sqrt(r()),x=28+Math.cos(a)*q*20,y=21+Math.sin(a)*q*12,l=(33-y)/24;linha(g,`M${x} ${y}l${-3-r()*3} ${.5+r()*2}`,cor([30,18,13],[142,108,82],Math.max(0,Math.min(1,l*.75+(r()-.5)*.5))),.7)}
    for(let i=0;i<60;i++){const x=10+r()*32;linha(g,`M${x} ${13-Math.sin((x-10)/32*3.140)*4}l${-3-r()*2} ${-3-r()*2}`,'#18100c',.9)}for(let i=0;i<90;i++)linha(g,`M${38+r()*13} ${17+r()*11}l-3 1`,cor([40,25,18],[128,98,76],r()*.8),.6);
    linha(g,'M52 28q4-1 4-6','#e9dcc0',1.500);oval(g,48,20,1.300,1.200,'#0b0605');oval(g,47.700,19.600,.4,.4,'#fff')});
  for(const n of['galho','seixo','cupim','caixa','carro','mochilaChao','queda','registro','gerador','geradorL','antena','posto','moto']){const s=SP[n];add(n,s.w,s.h,g=>{g.drawImage(s.c,0,0,s.w,s.h);g.globalCompositeOperation='source-atop';g.fillStyle='rgba(92,76,62,.2)';g.fillRect(0,0,s.w,s.h);const q=g.createLinearGradient(0,0,s.w*.5,s.h);q.addColorStop(0,'rgba(255,236,206,.3)');q.addColorStop(.45,'rgba(0,0,0,0)');q.addColorStop(1,'rgba(15,6,3,.42)');g.fillStyle=q;g.fillRect(0,0,s.w,s.h);const r=rg(n.length*13);if(n=='carro')for(let i=0;i<46;i++){const x=8+r()*96,y=10+r()*48;oval(g,x,y,1+r()*6,1+r()*3,`rgba(${70+r()*40|0},${34+r()*16|0},18,.4)`)}g.globalCompositeOperation='source-over';graos(g,s.w,s.h,s.w*s.h*.32,r,.4)})}
  // madeira, pedra e reboco para as construções
  const t=(n,f)=>{const[c,g]=novo(48,48,k);f(g,rg(n.length*17));REAL.tex[n]=c};
  t('madeira',(g,r)=>{for(let i=0;i<4;i++){const q=g.createLinearGradient(i*12,0,i*12+12,0),b=r()*.25;q.addColorStop(0,cor([128,92,60],[90,62,40],b));q.addColorStop(.75,cor([104,72,46],[70,46,30],b));q.addColorStop(1,'#1d110a');g.fillStyle=q;g.fillRect(i*12,0,12,48);for(let j=0;j<16;j++){const x=i*12+1+r()*9;linha(g,`M${x} 0C${x+r()*3-1} 16 ${x+r()*3-1} 32 ${x} 48`,r()<.6?'rgba(35,18,8,.35)':'rgba(214,172,124,.16)',.5+r()*.5)}oval(g,i*12+5,8+r()*32,1.700,2.600,'rgba(30,14,6,.6)');oval(g,i*12+5,3,.8,.8,'#15100e')}});
  t('piso',(g,r)=>{for(let i=0;i<3;i++){const b=r()*.4;g.fillStyle=cor([134,98,64],[104,74,48],b);g.fillRect(0,i*16,48,16);for(let j=0;j<18;j++){const y=i*16+1+r()*14;linha(g,`M0 ${y}C16 ${y+r()*2-1} 32 ${y+r()*2-1} 48 ${y}`,r()<.65?'rgba(40,20,8,.26)':'rgba(224,184,134,.15)',.5+r()*.5)}g.fillStyle='#24140a';g.fillRect(0,i*16,48,1.200);g.fillRect([14,33,22][i],i*16,1.200,16)}});
  t('pedra',(g,r)=>{g.fillStyle='#38312d';g.fillRect(0,0,48,48);for(let y=0;y<4;y++)for(let x=-1;x<3;x++){const a=x*20+(y%2)*10,w=19,b=r();g.fillStyle=cor([112,104,96],[154,145,134],b);g.beginPath();g.roundRect(a+.7,y*12+.7,w-.6,10.800,2);g.fill();g.fillStyle='rgba(255,246,232,.2)';g.fillRect(a+2,y*12+1,w-4,1.200);g.fillStyle='rgba(15,8,5,.28)';g.fillRect(a+2,y*12+9.600,w-4,1.600)}graos(g,48,48,1000,r,.36)});
  t('reboco',(g,r)=>{g.fillStyle='#a3917d';g.fillRect(0,0,48,48);for(let i=0;i<34;i++)oval(g,r()*48,r()*48,3+r()*8,2+r()*6,r()<.6?'rgba(66,48,38,.13)':'rgba(222,208,188,.12)');linha(g,'M8 0l5 12-4 9 7 13-2 14','rgba(30,16,10,.5)',.8);graos(g,48,48,1100,r,.34)});
};
// tira o ar de desenho de uma imagem pronta: luz, desgaste e grão
REAL.gasta=(c,g,w,h,s)=>{const r=rg(s);g.globalCompositeOperation='source-atop';g.fillStyle='rgba(84,70,58,.26)';g.fillRect(0,0,w,h);const q=g.createLinearGradient(0,h*.3,w*.6,h);q.addColorStop(0,'rgba(255,236,206,.2)');q.addColorStop(.4,'rgba(0,0,0,0)');q.addColorStop(1,'rgba(15,6,3,.5)');g.fillStyle=q;g.fillRect(0,0,w,h);for(let i=0;i<120;i++){const y=r()*h;linha(g,`M${r()*w} ${y}l${r()*14} ${r()*2-1}`,r()<.6?'rgba(25,12,6,.26)':'rgba(255,232,200,.12)',.6)}g.globalCompositeOperation='source-over';graos(g,w,h,w*h*.25,r,.36)};
// parede em dois planos: topo claro e frente escura
REAL.bloco=(g,tex,x,y,h,emenda)=>{const c=REAL.tex[tex],k=c.width/48;REAL.sombra(g,x+32,y+44,40,18,.32);g.drawImage(c,x,y-h,48,48);g.fillStyle='rgba(255,236,206,.1)';g.fillRect(x,y-h,48,48);if(!emenda){g.drawImage(c,0,0,48*k,h*k,x,y+48-h,48,h);const q=g.createLinearGradient(0,y+48-h,0,y+48);q.addColorStop(0,'rgba(15,6,3,.34)');q.addColorStop(1,'rgba(15,6,3,.66)');g.fillStyle=q;g.fillRect(x,y+48-h,48,h);g.fillStyle='rgba(255,236,206,.28)';g.fillRect(x,y+47-h,48,1)}};
REAL.vinheta=(g,w,h)=>{let v=REAL.v;if(!v||v.w!=w||v.h!=h){const[c,q]=novo(256,256),G=q.createRadialGradient(128,128,70,128,128,182);G.addColorStop(0,'rgba(24,9,5,0)');G.addColorStop(1,'rgba(24,9,5,.4)');q.fillStyle=G;q.fillRect(0,0,256,256);v=REAL.v={c,w,h}}g.fillStyle='rgba(255,196,120,.05)';g.fillRect(0,0,w,h);g.drawImage(v.c,0,0,w,h)};
// pessoa com proporção humana
REAL.pessoa=(g,x,y,o,arma)=>{
  const s=(o.s||1)*1.080,sw=Math.sin(o.w)*6,z=o.zumbi,f=o.dx<-.1?-1:1,costas=o.dy<-.5;REAL.sombra(g,x+5,y+1,19*s,7*s,.6);g.save();g.translate(x,y);g.scale(s*f,s);
  const perna=(a,b,c,l)=>{linha(g,`M${a} -26L${a+b*.45+1} -13L${a+b} -2`,c,5.600);linha(g,`M${a-1.300} -25L${a+b*.45-.4} -13L${a+b-1.300} -5`,l,1.300);linha(g,`M${a+b-.5} -1.500h4`,'#1a100c',3.800)};
  perna(3,-sw,z?'#29231f':'#2c2824',z?'#4a4038':'#4d463e');perna(-3,sw,z?'#352d27':'#39332d',z?'#5a4d42':'#645a4e');
  if(o.pc)for(const[a,b]of[[3,-sw],[-3,sw]]){const q=o.pc;if(q.cal){g.globalAlpha=.8;linha(g,`M${a} -26L${a+b*.45+1} -13L${a+b} -4`,q.cal.cor2,5.400);if(q.cal.tj!='roupa')oval(g,a+b*.45+1.500,-14,2.600,3,q.cal.cor);g.globalAlpha=1}if(q.bot){linha(g,`M${a+b*.95} -6L${a+b} -2`,q.bot.cor2,5.800);linha(g,`M${a+b-.5} -1.500h4.500`,q.bot.cor,4)}}
  g.translate(z?2:0,-Math.abs(sw)*.22);if(z)g.rotate(.1);
  const M=z?['#3e463c','#272d26','#5c6656']:['#5b8492','#3a5964','#8db4bf'];if(z&&o.camisa=='#7a3f58'){M[0]='#57333c';M[1]='#361f26';M[2]='#7a525b'}
  if(z)linha(g,`M5 -43L13 ${-38+Math.sin(o.w*.7)*2}L22 -40`,'#6d7455',3.600);else linha(g,`M6 -43L${8-sw*.4} -33L${11-sw*.6} -26`,M[1],4.600);
  if(o.bag&&!costas){g.fillStyle=o.bag.id=='mochilag'?'#3f3018':'#363b22';g.beginPath();g.roundRect(-13,-46,8,20,3);g.fill();g.fillStyle='#575d38';g.fillRect(-12,-44,2,15)}
  forma(g,'M-7.500 -46Q0 -49.500 7.500 -46L8 -35 6.500 -24H-6.500L-8 -35z',M[0]);forma(g,'M2 -48Q6 -47.500 7.500 -46L8 -35 6.500 -24H1.500Q4.500 -35 2 -48z',M[1]);linha(g,'M-6.700 -45L-7 -35 -5.600 -25',M[2],1);linha(g,'M-3 -44l2 7-2 6M1 -31l-3 5','rgba(15,8,5,.35)',.8);
  if(!z){g.fillStyle='#1f1510';g.fillRect(-6.600,-26,13.200,2.200);g.fillStyle='#a88b4c';g.fillRect(-.5,-26,2.400,2.200)}
  if(o.pc?.cam){const I=o.pc.cam,c=I.tj!='roupa',tr=c&&I.tj!='colete'&&I.cor;if(tr){g.globalAlpha=.72;forma(g,'M-7.500 -46Q0 -49.500 7.500 -46L8 -35 6.500 -24H-6.500L-8 -35z',tr);g.globalAlpha=1}else forma(g,'M-7 -45L-3 -47 -1 -42 3 -47 7 -45 7.500 -29H-7.500z',c?'#707a80':'#63402a');forma(g,'M2 -44L7 -45 7.500 -29H2z',c?'#474f54':'#422818');linha(g,'M-6.300 -44V-30',c?'#b9c3c8':'#96694a',.9)}
  if(o.bag&&costas){g.fillStyle=o.bag.id=='mochilag'?'#4e3d20':'#42482a';g.beginPath();g.roundRect(-7,-46,14,20,3);g.fill();g.fillStyle='#636a42';g.fillRect(-5,-37,10,8);g.fillStyle='#22261a';g.fillRect(-7,-40,14,1.200)}
  if(z){oval(g,-2,-37,3,4,'rgba(82,14,10,.72)');oval(g,3,-31,2,3.200,'rgba(82,14,10,.6)');forma(g,'M-6 -24l2.500 5 1.500-5 2 6 2.500-6z',M[1])}
  const pe=z?['#8b9170','#5c6348','#a9ae8b']:['#a8714b','#744a30','#cf9a70'];linha(g,'M0 -48v-3',pe[1],4.200);oval(g,.6,-55,5.900,7,pe[0]);if(!costas){forma(g,'M2 -61.500Q8 -59 6.400 -53 5 -48 1.500 -48.200Q4.500 -54 2 -61.500z',pe[1]);oval(g,-2,-57,1.800,2.400,pe[2])}
  if(z)forma(g,'M-5.600 -55C-7 -64 5 -65 6 -59L2 -60 0 -57.500 -3 -59z','#1d1814');
  else{if(costas)oval(g,.3,-55.500,6.100,6.800,'#24160f');else linha(g,'M-5 -55q-.5 4 1.500 6.500M0 -48.600q4 .4 5.500 -3','#2c1b12',1.600);const H=o.pc?.cab;if(H&&H.tj!='roupa'&&H.tj!='colete'){if(H.tj=='patrulha'){oval(g,5,-59.500,6.500,1.800,H.cor2);forma(g,'M-5.900 -58.500C-6 -67 6.600 -67 6.800 -59z',H.cor)}else{forma(g,'M-6.800 -53C-9 -69 9 -69 7.400 -57L6.500 -58.500H-2L-3.500 -52z',H.cor);forma(g,'M2 -65.500Q8 -64 7.400 -57L3 -58z',H.cor2);if(H.tj=='blindado'&&!costas)linha(g,'M0 -55.500h6.500','#141c22',4)}}else{oval(g,1,-59,11,3.300,'#4b3520');oval(g,.4,-59.700,10.500,2.700,'#8b683e');forma(g,'M-5.600 -60C-5.600 -68.500 6.500 -68.500 6.600 -60Q0 -57.700 -5.600 -60z','#7b5a34');forma(g,'M1.500 -66.300Q6.500 -66 6.600 -60 4 -59 2 -59z','#543c22');linha(g,'M-5.500 -60.500Q0 -58.300 6.500 -60.500',H?.tj=='colete'?H.cor:'#2b1a10',H?2.200:1.500)}}
  if(!costas){if(z){oval(g,1.500,-55,1.400,1.200,'#1a1410');oval(g,5,-55,1.200,1.100,'#1a1410');oval(g,1.700,-55,.7,.6,'#e8dc96');oval(g,5.100,-55,.6,.6,'#e8dc96');forma(g,'M1 -51.200l4.500 .3 -1 2 -2.600 -.2z','#3a0f0c')}else{oval(g,2,-55.200,.8,.9,'#140b07');oval(g,5.200,-55.200,.7,.9,'#140b07');linha(g,'M2.500 -51l2.500 .1','#5c3422',.8)}}
  if(z){const a=Math.sin(o.w*.7)*2.500;linha(g,`M-6 -43L4 ${-37-a}`,M[0],4.800);linha(g,`M4 ${-37-a}L16 ${-38-a}`,'#8b9170',3.500);linha(g,`M16 ${-38-a}l3.500-1.500M16 ${-38-a}l3.800 .8`,'#8b9170',1.300)}
  else{g.save();g.translate(-6,-43);g.rotate((o.sw?-Math.sin(o.sw*3.140)*1.300:0)+sw*.02);linha(g,'M0 0L-1.500 9',M[0],5);linha(g,'M-1.400 1L-2.800 9',M[2],.9);linha(g,'M-1.500 9L7 14',pe[0],3.600);oval(g,8,14.500,2.200,2.200,pe[0]);if(o.arma){g.translate(8,14);g.scale(.8,.8);arma(g,o.arma);}g.restore()}
  if(o.hit>0){g.globalAlpha=.4;oval(g,0,-36,11,32,'#b5271a')}g.restore()};
}
