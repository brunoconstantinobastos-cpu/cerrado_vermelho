// Sons do Cerrado Vermelho: efeitos gravados (som/efeitos.bin), ambientes contínuos e três músicas.
// O jogo só diz o que aconteceu (SOM.toca) e, a cada quadro, como está o mundo (SOM.quadro).
{
const SOM=window.SOM={vol:{ef:.8,am:.7,mu:.5,vo:1},mudo:false,log:null};
try{const v=JSON.parse(localStorage.getItem('cv-som'));for(const k in SOM.vol)if(v?.[k]>=0&&v[k]<=1)SOM.vol[k]=v[k]}catch{}
let A=null,sai,bus={},dados=null,B={},ult={},vozes=0,camas={},mus={},ouv={x:0,y:0},abrindo=null,faixa='',quente=0;
const lim=(v,a,b)=>Math.max(a,Math.min(b,v)),rd=Math.random;
const pega=u=>fetch(u).then(r=>{if(!r.ok)throw Error(u+' '+r.status);return r.arrayBuffer()});
// os arquivos vêm antes; o áudio só pode começar depois do primeiro toque na tela
const efe=pega('som/efeitos.bin').catch(e=>(console.warn('sem sons',e),null));
const nivel=v=>v*v*1.6;
function abre(){
  if(A){if(A.state!='running'&&!document.hidden)A.resume().catch(()=>{});return}
  try{A=new(window.AudioContext||window.webkitAudioContext)()}catch{return}
  A.resume?.().catch(()=>{});const c=A.createDynamicsCompressor();c.threshold.value=-14;c.ratio.value=4;c.attack.value=.004;c.release.value=.2;sai=A.createGain();// o último estágio arredonda os picos, para nunca estourar
  const l=A.createWaveShaper(),q=new Float32Array(2049);for(let i=0;i<2049;i++){const x=(i/1024-1)*3,a=Math.abs(x);q[i]=Math.sign(x)*(a<.6?a:.6+.36*Math.tanh((a-.6)/.36))}l.curve=q;const e=A.createGain();e.gain.value=.8/3;SOM.fim=l;sai.connect(c).connect(e).connect(l).connect(A.destination);sai.gain.value=SOM.mudo?0:1;
  for(const k of['ef','am','mu','vo']){bus[k]=A.createGain();bus[k].gain.value=nivel(SOM.vol[k]);bus[k].connect(sai)}
  abrindo=carrega()}
async function carrega(){const b=await efe;if(!b)return;const n=new DataView(b).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));
  // poucos por vez, para não travar o celular
  const f=[...h];const um=async()=>{for(let i;i=f.shift();)try{const a=await A.decodeAudioData(b.slice(4+n+i.o,4+n+i.o+i.t));let s=0;if(!i.l){const c=a.getChannelData(0);while(s<c.length&&Math.abs(c[s])<.006)s++;s=Math.max(0,s/a.sampleRate-.001)}(B[i.n]??=[]).push({a,s,d:i.d})}catch(e){console.warn('som',i.n,e)}};await Promise.all([um(),um(),um()]);
  // chuva e trovão são gerados aqui mesmo: ruído filtrado
  {const sr=A.sampleRate,faz=(s,f)=>{const a=A.createBuffer(1,s*sr|0,sr),c=a.getChannelData(0);f(c,c.length);return a},m=.4*sr|0;
    B.l_chuva=[{a:faz(5,(c,n)=>{let l=0,b=0;for(let i=0;i<n;i++){const w=rd()*2-1;l+=(w-l)*.28;b+=(l-b)*.02;c[i]=(l-b)*.3*(rd()<.0009?1.6:1)}const L=4.5*sr|0,o=.06*sr|0;for(let i=0;i<m;i++){const k=i/m;c[o+i]=c[o+i]*k+c[o+L+i]*(1-k)}}),s:0,d:4.5}];
    B.trovao=[{a:faz(3.6,(c,n)=>{let l=0,q=0;for(let i=0;i<n;i++){const t=i/sr;l+=((rd()*2-1)-l)*.018;q+=(l-q)*.09;c[i]=q*5*Math.min(1,t*9)*Math.exp(-t*1.25)*(1+.5*Math.sin(t*7)*Math.sin(t*2.3))}}),s:0}]}
  SOM.pronto=true}
const emLaco=(b,d,saida)=>{const s=A.createBufferSource();s.buffer=b;s.loop=true;s.loopStart=.06;s.loopEnd=.06+d;const g=A.createGain();g.gain.value=0;s.connect(g).connect(saida);s.start(0,.06+rd()*d*.9);return g};
const vai=(g,v,t=.5)=>g.gain.setTargetAtTime(v,A.currentTime,t);
/* ---------- efeitos ---------- */
// o:{x,y} lugar no mundo, v volume, r velocidade, min intervalo mínimo entre dois iguais, at atraso
SOM.toca=(n,{x,y,v=1,r=1,min=.03,at=0,alc=260,var:va=.06}={})=>{
  SOM.log?.push(n);if(!A||A.state!='running'||SOM.mudo)return;const L=B[n];if(!L)return;const t=A.currentTime;if(t-(ult[n]?.t??-9)<min||vozes>26)return;
  let i=rd()*L.length|0;if(L.length>1&&i==ult[n]?.i)i=(i+1)%L.length;let pan=0;
  if(x!=null){const dx=x-ouv.x,d=Math.hypot(dx,y-ouv.y);if(d>alc*3.2)return;v*=1/(1+(d/alc)**2);pan=lim(dx/420,-.8,.8)}if(v<.012)return;
  ult[n]={t,i};const q=L[i],s=A.createBufferSource(),g=A.createGain();s.buffer=q.a;s.playbackRate.value=r*(1+(rd()*2-1)*va);g.gain.value=v*(.88+rd()*.24);let f=s.connect(g);if(pan&&A.createStereoPanner){const p=A.createStereoPanner();p.pan.value=pan;f=f.connect(p)}f.connect(bus.ef);vozes++;s.onended=()=>vozes--;s.start(t+at,q.s)};
/* ---------- volumes ---------- */
SOM.ajusta=(k,v)=>{SOM.vol[k]=lim(v,0,1);if(A)vai(bus[k],nivel(SOM.vol[k])*(fal&&(k=='am'||k=='mu')?.28:1),.04);if(k=='vo'&&!SOM.vol.vo)SOM.calaFala();try{localStorage.setItem('cv-som',JSON.stringify(SOM.vol))}catch{}};
SOM.cala=m=>{if(m==SOM.mudo)return;SOM.mudo=m;if(m)SOM.calaFala();if(A)vai(sai,m?0:1,.05)};
/* ---------- falas da história: baixam a música enquanto tocam ---------- */
let fal=null;SOM.narra=()=>!!SOM.vol.vo&&!SOM.mudo;
const fundo=v=>{for(const k of['am','mu'])if(bus[k])vai(bus[k],nivel(SOM.vol[k])*v,.3)};
SOM.calaFala=()=>{const f=fal;fal=null;if(f?.s)try{f.s.stop()}catch{}if(f)fundo(1)};
SOM.fala=async id=>{SOM.calaFala();if(!A||!SOM.narra())return;const f=fal={id,t:null};try{const b=await A.decodeAudioData(await pega('voz/'+id+'.mp3'));if(fal!=f)return;const s=f.s=A.createBufferSource();s.buffer=b;s.connect(bus.vo);s.onended=()=>{if(fal==f){fal=null;fundo(1)}};fundo(.28);f.t=A.currentTime+.05;s.start(f.t)}catch(e){console.warn('fala',id,e);if(fal==f)fal=null}};
// o que está tocando e há quantos segundos
SOM.falando=()=>fal&&{id:fal.id,t:fal.t==null?-1:A.currentTime-fal.t};
/* ---------- músicas: entram e saem aos poucos ---------- */
const DUR={dia:82.285714,noite:80,luta:34.285714};
function musica(n){if(n==faixa||!A)return;faixa=n;for(const k in mus)vai(mus[k].g,k==n?1:0,k==n?(n=='luta'?.5:1.6):(k=='luta'?1.8:1.1));if(n&&!mus[n]){mus[n]={};mus[n].g=A.createGain();mus[n].g.gain.value=0;mus[n].g.connect(bus.mu);pega('som/'+n+'.mp3').then(b=>A.decodeAudioData(b)).then(b=>{const g=emLaco(b,DUR[n],mus[n].g);g.gain.value=1;if(faixa==n)vai(mus[n].g,1,n=='luta'?.5:1.6)}).catch(e=>{console.warn('música',n,e);delete mus[n];if(faixa==n)faixa=''})}}
function cama(n,v){if(!B[n])return;if(!camas[n]){if(v<.01)return;camas[n]={g:emLaco(B[n][0].a,B[n][0].d,bus.am),v:-1}}const c=camas[n];if(Math.abs(c.v-v)>.015||(!v&&c.v)){c.v=v;vai(c.g,v,.6)}}
/* ---------- a cada quadro ---------- */
const sabe=new WeakMap(),GR=k=>k=='gigante'||k=='colosso';let passoT=0,peU=0,ambT=3,coT=0,zVoz=0,uiT=0,porta={};
SOM.capa=()=>{if(!A)return;ouv={x:0,y:0};musica('dia');cama('l_fogo',.5);cama('l_vento',.35);cama('l_grilos',.3);ambT-=.016;if(ambT<0){ambT=7+rd()*9;SOM.toca('zumbi',{x:rd()<.5?-300:300,y:0,v:.4,r:.9})}};
SOM.quadro=(J,dt)=>{SOM.cala(!!J.S.mudo);if(!A)return;const{S,Z,en,T}=J;ouv=S;
  // passos: no 3D seguem o pé que encosta no chão; no 2D, um ritmo fixo
  const pe=J.pe;let pisou=false;if(J.anda){if(pe!=null){pisou=pe!=peU;peU=pe}else if((passoT-=dt)<=0){passoT=.4;pisou=true}}else{passoT=.12;if(pe!=null)peU=pe}
  if(pisou&&!J.pausa){const c=J.piso;SOM.toca(c=='madeira'?'p_madeira':c=='pedra'?'p_pedra':J.Z.id=='mata'?'p_grama':'p_terra',{v:.85,min:.16,var:.08})}
  let perto=0,nz=0;
  for(const e of en){let q=sabe.get(e);if(!q)sabe.set(e,q={ag:false,cd:e.cd||0,t:1+rd()*7,p:0});if(J.pausa)continue;const d=Math.hypot(e.x-S.x,e.y-S.y),jv=e.k=='javali',av=e.k=='galinha'?'cacareja':e.k=='peru'?'gluglu':'',gr=GR(e.k),r=gr?.62:e.k=='corredor'?1.16:e.k=='soldado'?.92:1;
    if(e.ag&&d<520){perto++;if(!jv)nz++}
    if(e.ag&&!q.ag)jv?SOM.toca('j_grita',{x:e.x,y:e.y,v:.8,min:.3}):SOM.toca(gr?'g_ruge':'z_alerta',{x:e.x,y:e.y,r:gr?1:r,min:.35,alc:gr?420:280});
    if((e.cd||0)>q.cd+.3)jv?SOM.toca('j_grunhe',{x:e.x,y:e.y,r:1.2}):SOM.toca(gr?'g_ruge':'z_ataca',{x:e.x,y:e.y,r:gr?1.25:r,min:.18});
    q.ag=e.ag;q.cd=e.cd||0;
    if((q.t-=dt)<0){q.t=(e.ag?2.2:5)+rd()*(e.ag?3:8);av?SOM.toca(av,{x:e.x,y:e.y,v:.6,alc:190}):jv?SOM.toca('j_grunhe',{x:e.x,y:e.y,v:.6,alc:170}):SOM.toca('zumbi',{x:e.x,y:e.y,v:e.ag?.95:.7,r:r*(gr?.9:1),min:.45,alc:gr?380:230})}
    if(gr&&d<700&&Math.hypot(e.x-(q.x??e.x),e.y-(q.y??e.y))>.2&&(q.p-=dt)<0){q.p=.62;SOM.toca('p_gigante',{x:e.x,y:e.y,alc:300})}q.x=e.x;q.y=e.y}
  // vida baixa: coração
  cama('coracao',!J.pausa&&S.hp<25?1.4:0);
  // portas
  for(const[k,a]of J.portas||[]){if(porta[k]!=null&&porta[k]!=a)SOM.toca(a?'porta':'porta_f',{v:.9,min:.25});porta[k]=a}
  if((uiT+=dt)<.2)return;const pa=uiT;uiT=0;
  // ambiente: hora do dia, região e o que está por perto
  const n=J.noite,c=Z.id=='cidade'||Z.id=='vale',p=Z.id=='pedreira',m=Z.id=='mata',pr=(d,a)=>lim(1-d/a,0,1)**1.4;
  cama('l_passaros',(1-n)*(c?.12:p?.2:m?.95:.7));cama('l_mata',(1-n)*(m?.8:c||p?0:.45));cama('l_vento',c?.95:p?.8:.28+n*.15);cama('l_grilos',n*(c?.35:.9));cama('l_grilos2',n*(m?.8:c?.1:.45));cama('l_fogo',pr(J.fogo,330)*1.1);cama('l_agua',pr(J.agua,330)*.8);cama('l_chuva',J.chuva?.9:0);if(J.chuva&&!J.pausa&&rd()<pa/16)SOM.toca('trovao',{v:.7,min:6,var:.2});
  if((ambT-=pa)<0&&!J.pausa){ambT=9+rd()*14;const x=S.x+(rd()<.5?-1:1)*(180+rd()*200),y=S.y-150;if(J.agua<450&&(n>.4||rd()<.3))SOM.toca('sapo',{x,y,v:.8,alc:350});else if((c||p)&&n<.5)SOM.toca('corvo',{x,y,alc:400,var:.12});else if(n>.5)SOM.toca('zumbi',{x:x+(x>S.x?260:-260),y,v:.5,r:.82,alc:400})}
  // música: a de combate segura uns segundos depois que o perigo passa
  if(nz>1||perto>2||en.some(e=>e.ag&&GR(e.k)&&Math.hypot(e.x-S.x,e.y-S.y)<700))quente=6;else if(perto&&quente>0)quente=Math.max(quente,2);quente-=pa;musica(quente>0?'luta':n>.5?'noite':'dia')};
SOM.info=()=>({estado:A?.state,tipos:Object.keys(B).length,faixa,quente,camas:Object.fromEntries(Object.entries(camas).filter(([,c])=>c.v>0).map(([k,c])=>[k,+c.v.toFixed(2)])),mus:Object.keys(mus),vozes});
SOM.bus=()=>({A,sai,bus});
for(const e of['pointerdown','pointerup','keydown','touchend'])addEventListener(e,abre,{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>{if(!A)return;document.hidden?A.suspend().catch(()=>{}):A.resume().catch(()=>{})});
}
