{
const $=i=>document.getElementById(i),C=48,DIA=480,NOITE=320,KEY='cerrado-vermelho';
const cv=$('cv'),rnd=Math.random,hyp=Math.hypot,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
let X=cv.getContext('2d');
let VIS=(()=>{try{return localStorage.getItem('cv-visual')||'3d'}catch{return'3d'}})(),erro3='',prog3=0,gesto='golpe';const em3=()=>VIS=='3d'&&!!window.M3D?.pronto;
let S=null,Z=null,playing=false,panel=null,W=0,H=0,zoom=1,dpr=1,cam={x:0,y:0},T=0;
let en=[],shots=[],fx=[],hold={},keys={},joy=null,auto=false,autoT=null,bad=new Set(),face={x:0,y:1},walk=0,cd=0,swing=0,hurtT=0,obra=null,horda=0,shake=0,saveT=0;

/* ---------- som ---------- */
let ac=null;
const toca=(n,o)=>window.SOM?.toca(n,o);

/* ---------- estado e salvamento ---------- */
const novo=rev=>({v:1,rev,clock:20,lvl:1,xp:0,hp:100,food:90,water:85,bag:[],eq:{},zona:'abrigo',x:0,y:0,seed:1+(rnd()*1e9|0),gone:{},
  base:{seed:1+(rnd()*1e9|0),gone:{},st:{},fl:{}},grave:null,m:0,ct:{},hordaDia:-1,mudo:false,dev1:1,mv:2,hi:[],gid:'g'+Math.random().toString(36).slice(2,9)});
const SID=Math.random().toString(36).slice(2);
let doc=null,cloudOK=false,remote=null,writing=false,pend=false,frozen=false,lastRev=0;
const readLocal=()=>{try{return JSON.parse(localStorage.getItem(KEY))}catch{return null}};
/* gravação no aparelho: o localStorage é imediato, mas o navegador só o grava de vez depois de alguns segundos.
   O IndexedDB confirma quando gravou, então fechar o app logo em seguida não perde nada. */
let banco=null,noDisco=null,gravando=null,fila=null;
const pedido=q=>new Promise((r,x)=>{q.onsuccess=()=>r(q.result);q.onerror=()=>x(q.error)}),prazo=(p,ms)=>Promise.race([p,new Promise((_,x)=>setTimeout(()=>x(Error('demorou')),ms))]);
const abreBanco=()=>banco||=(()=>{const q=indexedDB.open(KEY,1);q.onupgradeneeded=()=>q.result.createObjectStore('jogo');return pedido(q)})();
async function doDisco(k){try{const b=await prazo(abreBanco(),2500),v=await prazo(pedido(b.transaction('jogo').objectStore('jogo').get(k)),2500);return v?JSON.parse(v):null}catch{return null}}
async function noBanco(k,t){const b=await abreBanco();let x;try{x=b.transaction('jogo','readwrite',{durability:'strict'})}catch{x=b.transaction('jogo','readwrite')}await new Promise((r,e)=>{x.oncomplete=r;x.onerror=x.onabort=()=>e(x.error);x.objectStore('jogo').put(t,k)})}
// só a versão mais nova espera na fila
function grava(t){fila=t;return gravando||=(async()=>{try{while(fila){const t=fila;fila=null;await noBanco('atual',t)}}catch{}gravando=null})()}
// a última janela em que se entrou no jogo é a dona do salvamento; as outras param de gravar por cima
const DONO=KEY+'-dono',assumeDono=()=>{try{localStorage.setItem(DONO,SID)}catch{}},souDono=()=>{try{const d=localStorage.getItem(DONO);return!d||d==SID}catch{return true}};
// cópias automáticas: uma por dia de jogo e a cada entrada, as 8 mais recentes
let copias=[],copiaD=0;function copia(s){const u=copias[0]?.s;copiaD=dia(s.clock);if(u&&u.lvl==s.lvl&&dia(u.clock)==copiaD)return;copias=[{t:Date.now(),s:JSON.parse(JSON.stringify(s))},...copias].slice(0,8);noBanco('copias',JSON.stringify(copias)).catch(()=>{})}
/* ---------- vários jogos: o que não está em uso fica guardado aqui, com o id dele (gid) ----------
   j = jogos por id; x = ids apagados, para não voltarem de outro aparelho */
const MAXJ=4,GAV=KEY+'-jogos';let gav={j:{},x:[]},doc2=null;const gidDe=s=>s?.gid||'g1',clona=o=>JSON.parse(JSON.stringify(o));
function juntaGav(o){let mudou=false;if(!o||typeof o!='object')return false;for(const g of Array.isArray(o.x)?o.x:[])if(typeof g=='string'&&!gav.x.includes(g)&&!gav.j[g]){gav.x.push(g);mudou=true}
  for(const g in o.j||{}){const s=o.j[g];if(s?.v!==1||gav.x.includes(g))continue;if(!gav.j[g]||s.rev>gav.j[g].rev){gav.j[g]=s;mudou=true}}return mudou}
async function gravaGav(){const t=JSON.stringify(gav);let ok=false;try{localStorage.setItem(GAV,t);ok=true}catch{}try{await prazo(noBanco('jogos',t),3000);ok=true}catch{}if(doc2&&cloudOK)try{await doc2.set({json:t,sid:SID});ok=true}catch{}return ok}
const leGav=()=>{try{return JSON.parse(localStorage.getItem(GAV))}catch{return null}};
// guarda um jogo; volta uma promessa que confirma se ficou gravado
function guardaJogo(s,forca){if(s?.v!==1)return Promise.resolve(false);const g=gidDe(s),v=gav.j[g];if(gav.x.includes(g)){if(!forca)return Promise.resolve(false);gav.x=gav.x.filter(q=>q!=g)}if(v&&v.rev>=s.rev)return Promise.resolve(true);gav.j[g]={...clona(s),gid:g,em:Date.now()};return gravaGav()}
const outros=()=>{const a=gidDe(atual());return Object.values(gav.j).filter(s=>s.gid!=a||!atual()).sort((p,q)=>(q.em||0)-(p.em||0))};
const revMax=()=>Math.max(0,...[S,remote,readLocal(),noDisco,hotData].map(s=>s?.rev||0));
async function trocaJogo(s,nova){const a=atual();if(a){if(playing&&!frozen)save();if(!await guardaJogo(a,1))return aviso('Não consegui guardar o jogo atual. Nada foi trocado.');copia(a)}
  s=clona(s);delete s.em;delete s.cr;s.rev=revMax()+1;gav.x=gav.x.filter(g=>g!=s.gid);noDisco=null;remote=null;hotData=null;frozen=false;S=s;comeca(nova);aviso(nova?'Novo jogo. O anterior está em Meus jogos.':'Você voltou para o jogo do '+quem(s))}
const linhaJ=(s,x)=>`<div class="cop"><span>${quem(s).replace(/^d/,'D')}<small>${REGIOES[s.zona]?.n||'Abrigo'}, ${Object.keys(s.base?.st||{}).length} construções</small></span>${x}</div>`;
function telaJogos(){const a=atual(),L=outros();open('jogos','Meus jogos',`${a?`<h3>Em uso</h3>${linhaJ(a,'<b>Em uso</b>')}`:''}${L.length?`<h3>Guardados</h3>${L.map(s=>linhaJ(s,`<span class="stk" style="margin:0"><button class="btn" data-a="jogo:${s.gid}">Jogar</button><button class="btn alt" data-a="apagaj:${s.gid}">Apagar</button></span>`)).join('')}`:''}<p style="font-weight:500;margin-top:12px">Ao trocar, o jogo em uso é guardado como está. Você pode ter até ${MAXJ} jogos.</p><div class="stk">${L.length+(a?1:0)<MAXJ?'<button class="btn" data-a="zerar">Novo jogo</button>':'<p style="font-weight:500">Para começar outro, apague um dos guardados.</p>'}</div>`)}
function save(){if(!S||frozen)return;if(!souDono()){frozen=true;return open('janela','O jogo continuou em outra janela','<p>Você abriu o jogo em outro lugar deste aparelho, e o progresso está sendo salvo por lá. Esta janela parou de salvar para não apagar nada.</p><div class="stk"><button class="btn" data-a="aqui">Continuar aqui</button></div>')}
  S.rev++;saveT=0;const t=JSON.stringify(S);try{localStorage.setItem(KEY,t)}catch{}grava(t);if(dia(S.clock)!=copiaD)copia(S);push()}
async function continuaAqui(){noDisco=await doDisco('atual');S=[readLocal(),noDisco,S].filter(s=>s?.v===1).sort((a,b)=>b.rev-a.rev)[0];noDisco=null;frozen=false;comeca(false)}
async function push(){
  if(!cloudOK||!S||frozen)return; if(writing){pend=true;return}
  writing=true;pend=false;const rev=S.rev;
  const dono=S;try{await doc.set({json:JSON.stringify(S),rev,sid:SID});lastRev=rev;dono.cr=rev;status('Progresso salvo na sua conta.')}catch(e){status('Sem conexão com a nuvem. Salvo neste aparelho.')}
  writing=false;if(pend)push();
}
let stTxt='';const status=t=>{stTxt=t;$('cloud').textContent=t;const e=$('mstat');if(e)e.textContent=t};
function gotRemote(s){
  const d=s.exists?s.data():null;
  if(!d&&s.metadata?.fromCache)return;
  if(!s.metadata?.fromCache){cloudOK=true}
  if(d&&d.sid!==SID&&d.rev>lastRev){
    let r;try{r=JSON.parse(d.json)}catch{return}r.gid=gidDe(r);
    lastRev=d.rev;r.cr=d.rev;
    if(!playing){remote=r}
    else if(d.rev!==S.cr){frozen=true;remote=r;askRemote()}
  }
  if(!playing)ready();
}
function askRemote(){
  const dif=gidDe(remote)!=gidDe(S);
  open('sync','Progresso em outro aparelho',`<p>Você jogou em outro aparelho: nível ${+remote.lvl||1}, dia ${dia(+remote.clock||0)}. Aqui você está no nível ${S.lvl}, dia ${dia(S.clock)}.</p><p>${dif?'São jogos diferentes. Qual quer usar agora? O outro fica guardado em Meus jogos.':'Qual progresso quer manter? O outro será substituído.'}</p><div class="stk"><button class="btn" data-a="remoto">Usar o do outro aparelho</button><button class="btn alt" data-a="daqui">Manter este</button></div>`);
}
/* ---------- levar o progresso entre o Claude e o app ----------
   código: CV1.<conferência>.<tamanho>.<dados>  (CV0 = sem compactar) */
const APP=!!window.CVAPP,CRC=b=>{let c=~0;for(const x of b){c^=x;for(let i=0;i<8;i++)c=c>>>1^(c&1?0xEDB88320:0)}return(~c>>>0).toString(16).padStart(8,'0')};
const passa=async(b,f)=>new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(f)).arrayBuffer());
async function fazCodigo(s){let b=new TextEncoder().encode(JSON.stringify(s)),v=0;const h=CRC(b);if(window.CompressionStream)try{b=await passa(b,new CompressionStream('deflate'));v=1}catch{}
  let t='';for(let i=0;i<b.length;i+=8192)t+=String.fromCharCode(...b.subarray(i,i+8192));t=btoa(t).replace(/\+/g,'-').replace(/\//g,'_').replace(/=/g,'');return`CV${v}.${h}.${t.length}.${t}`}
async function leCodigo(txt){const m=/CV([01])\.([0-9a-f]{8})\.(\d+)\.([\w-]+)/.exec(txt.replace(/\s+/g,''));if(!m)throw'Isso não parece um código de progresso. Copie o código inteiro, desde o CV do começo.';
  if(m[4].length<+m[3])throw'O código está incompleto. Copie de novo, até o final.';let b,o;const ruim='O código foi alterado no caminho. Copie de novo.';
  try{b=Uint8Array.from(atob(m[4].slice(0,+m[3]).replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));if(m[1]=='1')b=await passa(b,new DecompressionStream('deflate'))}catch{throw ruim}
  if(CRC(b)!=m[2])throw ruim;try{o=JSON.parse(new TextDecoder().decode(b))}catch{throw ruim}return confere(o)}
// monta um progresso limpo a partir do código: só entra o que o jogo conhece
function confere(o){const nova='Este código veio de uma versão diferente do jogo. Atualize os dois e copie de novo.',tem=(T,k)=>typeof k=='string'&&Object.hasOwn(T,k),num=(v,d=0)=>Number.isFinite(v)?v:d,exige=c=>{if(!c)throw nova};
  exige(o&&o.v===1&&o.base&&Array.isArray(o.bag));const it=i=>{exige(i&&tem(ITENS,i.id));const r={id:i.id,n:Math.max(1,Math.floor(num(i.n,1)))};if(Number.isFinite(i.d))r.d=i.d;return r},lista=l=>(Array.isArray(l)?l:[]).slice(0,60).map(it),mapa=(m,re,f)=>Object.fromEntries(Object.entries(m||{}).filter(([k])=>re.test(k)).map(([k,v])=>[k,f(v)]));
  const s=novo(0),b=o.base;for(const k of['clock','lvl','xp','hp','food','water','x','y','seed','m','hordaDia','rosto','nz','mv'])if(Number.isFinite(o[k]))s[k]=o[k];s.lvl=Math.max(1,Math.floor(s.lvl));s.m=Math.max(0,Math.floor(s.m));for(const k of['mudo','real'])s[k]=!!o[k];for(const k of['dev1','vh'])if(o[k])s[k]=1;else delete s[k];
  s.gid=/^g\w{1,12}$/.test(o.gid)?o.gid:'g1';if(!Number.isFinite(o.mv))delete s.mv;if(Array.isArray(o.hi))s.hi=o.hi.filter(i=>HIST.some(h=>h.id===i));
  s.bag=lista(o.bag);for(const k of['w','w2','bag',...Object.keys(PECAS)])if(o.eq?.[k])s.eq[k]=it(o.eq[k]);exige(tem(REGIOES,o.zona));s.zona=o.zona;s.gone=mapa(o.gone,/^\d+$/,num);s.ct=mapa(o.ct,/^\w+$/,num);
  s.base={seed:num(b.seed,1),gone:mapa(b.gone,/^\d+$/,num),fl:mapa(b.fl,/^\d+,\d+$/,()=>1),st:mapa(b.st,/^\d+,\d+$/,q=>{exige(q&&tem(OBRAS,q.t));const r={t:q.t,hp:num(q.hp,1),c:num(q.c)};if([1,2,3].includes(q.r))r.r=q.r;if(ehBau(q.t))r.it=lista(q.it);if(q.t=='horta'){if(q.p)exige(tem(PLANTAS,q.p));r.p=q.p||null}if(FOGO[q.t]&&q.f)r.f={t:num(q.f.t),L:(Array.isArray(q.f.L)?q.f.L:[]).filter(i=>tem(TEMPO_FORNO,i)).slice(0,FOGO[q.t].max),p:Object.fromEntries(Object.entries(q.f.p||{}).filter(([i,n])=>tem(TEMPO_FORNO,i)&&n>0))};return r})};if(b.cai)s.base.cai=mapa(b.cai,/^\d+,\d+$/,t=>{exige(tem(OBRAS,t));return t});if(b.cr)s.base.cr=mapa(b.cr,/^\d+,\d+$/,num);
  if(o.grave&&tem(REGIOES,o.grave.z))s.grave={z:o.grave.z,...(o.grave.nv>1?{nv:num(o.grave.nv,1)}:{}),x:num(o.grave.x),y:num(o.grave.y),it:lista(o.grave.it)};
  // eventos e pedidos
  for(const k of['evP','pedD'])if(Number.isFinite(o[k]))s[k]=o[k];if(tem(EVENTOS,o.evU))s.evU=o.evU;if(Array.isArray(o.pedU))s.pedU=o.pedU.filter(Number.isInteger).slice(0,3);if(Array.isArray(o.pac))s.pac=lista(o.pac);
  if(Array.isArray(o.ped))s.ped=o.ped.slice(0,3).map(p=>{exige(p&&tem(PEDIDOS,String(p.i))&&tem(ITENS,p.r?.[0]));const r={i:+p.i,n:Math.max(1,num(p.n,1)),b:num(p.b),r:[p.r[0],Math.max(1,num(p.r[1],1))]};if(p.av)r.av=1;return r});
  const e=o.ev;if(e&&tem(EVENTOS,e.k)&&Number.isFinite(e.ini)&&Number.isFinite(e.fim)&&(e.k!='caixa'||tem(ACESSO,e.z))){const r=s.ev={k:e.k,ini:e.ini,fim:e.fim};if(e.z)r.z=e.z;if(Number.isFinite(e.x)&&Number.isFinite(e.y)){r.x=e.x;r.y=e.y}if(e.av)r.av=1;if(e.it)r.it=lista(e.it);if(e.k=='merc')r.of=(Array.isArray(e.of)?e.of:[]).slice(0,4).filter(q=>tem(TROCAS,String(q?.[0]))).map(q=>[+q[0],num(q[1])])}
  return s}
let trazido=null,codigo='';const ANTES=KEY+'-antes',quem=s=>`dia ${dia(s.clock)}, nível ${s.lvl}`,atual=()=>playing?S:best(),guardado=()=>{try{return JSON.parse(localStorage.getItem(ANTES))}catch{return null}};
function telaProg(){const s=atual(),g=guardado(),outro=APP?'no Claude':'no app';codigo='';
  open('prog','Levar progresso',`<h3>Levar daqui</h3>${s?`<p style="font-weight:500">Seu jogo aqui: ${quem(s)}. Copie o código e cole nesta mesma tela ${outro}.</p><textarea id="cSai" readonly rows="2" aria-label="Código do seu progresso">Preparando…</textarea><div class="stk"><button class="btn" data-a="copiacod">Copiar código</button></div>`:'<p style="font-weight:500">Ainda não há progresso neste aparelho.</p>'}
  <h3>Trazer para cá</h3><p style="font-weight:500">Cole o código que você copiou ${outro}.</p><textarea id="cEntra" rows="3" placeholder="CV1…" aria-label="Código para trazer" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea><p id="cAv" role="status"></p><div class="stk"><button class="btn" data-a="lecod">Conferir código</button></div>
  ${g?`<h3>Desfazer</h3><p style="font-weight:500">Antes da última troca, o jogo aqui estava no ${quem(g)}.</p><div class="stk"><button class="btn alt" data-a="desfazcod">Voltar para ele</button></div>`:''}
  ${copias.length?`<h3>Cópias automáticas</h3><p style="font-weight:500">O jogo guarda sozinho os últimos momentos neste aparelho.</p>${copias.map((c,i)=>`<div class="cop"><span>${quem(c.s)}<small>${new Date(c.t).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})}</small></span><button class="btn alt" data-a="copia${i}">Voltar</button></div>`).join('')}`:''}`);
  if(s){if(playing)save();fazCodigo(s).then(c=>{codigo=c;const e=$('cSai');if(e)e.value=c})}}
async function copiaCod(){const e=$('cSai');if(!codigo||!e)return;let ok=false;try{await navigator.clipboard.writeText(codigo);ok=true}catch{e.focus();e.select();try{ok=document.execCommand('copy')}catch{}}aviso(ok?'Código copiado':'Não consegui copiar. Segure o dedo no código e escolha Copiar.')}
async function lerCod(){const t=$('cEntra').value;$('cAv').textContent='';try{trazido=await leCodigo(t)}catch(e){const a=$('cAv');if(a)a.textContent=typeof e=='string'?e:'Não consegui ler o código.';return}
  const s=atual();open('trazer','Trazer este progresso?',`<p>O código tem um jogo no <b>${quem(trazido)}</b>.</p><p>${s?`${gidDe(s)!=gidDe(trazido)?`O jogo daqui, no <b>${quem(s)}</b>, é outro e fica guardado em Meus jogos.`:`Ele vai substituir o jogo daqui, que está no <b>${quem(s)}</b>. Dá para desfazer nesta mesma tela.`}`:'Não há outro jogo aqui para substituir.'}</p><div class="stk"><button class="btn" data-a="usacod">Usar este progresso</button><button class="btn alt" data-a="p:prog">Cancelar</button></div>`)}
async function assume(s){const a=atual();if(!s)return;s=JSON.parse(JSON.stringify(s));s.rev=Math.max(S?.rev||0,remote?.rev||0,readLocal()?.rev||0,noDisco?.rev||0,hotData?.rev||0)+1;delete s.cr;s.gid=gidDe(s);gav.x=gav.x.filter(g=>g!=s.gid);if(a){copia(a);if(gidDe(a)!=s.gid&&!await guardaJogo(a,1))return aviso('Não consegui guardar o jogo atual. Nada foi trocado.')}assumeDono();noDisco=null;try{a?localStorage.setItem(ANTES,JSON.stringify(a)):localStorage.removeItem(ANTES);localStorage.setItem(KEY,JSON.stringify(s))}catch{}
  const ok=grava(JSON.stringify(s));
  trazido=null;remote=null;hotData=null;frozen=false;if(playing){S=s;comeca(false)}else{panel=null;$('veil').hidden=true;ready()}copia(s);await prazo(ok,3000).catch(()=>{});aviso('Progresso trazido e salvo: '+quem(s))}
async function cloud(){
  if(APP){status('Progresso salvo neste aparelho.');return ready()}
  const to=setTimeout(()=>{if(!cloudOK){status('A nuvem não respondeu. Jogando com o progresso deste aparelho.');ready()}},10000);
  try{
    const c=window.claude;if(!c?.use)throw 0;
    const [db,user]=await Promise.all([c.use('db'),c.use('user')]);const id=user&&await user.id();
    if(!db||!id)throw 0;
    doc=db.doc(`data/users/${id}/save`);doc2=db.doc(`data/users/${id}/jogos`);
    doc2.onSnapshot(s=>{if(s.metadata?.fromCache)return;let r=null;try{r=s.exists?JSON.parse(s.data().json):null}catch{}cloudOK=true;juntaGav(r);if(!playing)ready();
      // manda de volta só se aqui houver algo que a nuvem não tem
      if(Object.keys(gav.j).some(g=>!(r?.j?.[g]?.rev>=gav.j[g].rev))||gav.x.some(g=>!r?.x?.includes(g)))gravaGav()},()=>{doc2=null});
    doc.onSnapshot(s=>{if(!s.metadata?.fromCache)clearTimeout(to);gotRemote(s);if(cloudOK&&!playing)status('Progresso sincronizado entre celular e computador.')},()=>{clearTimeout(to);cloudOK=false;status('Sem acesso à nuvem. Salvo só neste aparelho.');ready()});
  }catch{clearTimeout(to);status('Sem acesso à nuvem. O progresso fica só neste aparelho.');ready()}
}
let hotData=null;
function best(){return [readLocal(),noDisco,remote,hotData].filter(s=>s&&s.v===1).sort((a,b)=>b.rev-a.rev)[0]||null}
let capaS=null,espera=false;
function ready(){const b=capaS=best();if(b)for(const s of[readLocal(),noDisco,remote,hotData])if(s?.v===1&&gidDe(s)!=gidDe(b))guardaJogo(s);$('bGo').disabled=false;$('bGo').textContent=b?'Continuar':'Começar';$('sinfo').textContent=b?`Dia ${dia(b.clock)}, nível ${b.lvl}, ${REGIOES[b.zona]?.n||'Abrigo'}`:'Colete, construa seu abrigo e sobreviva aos infectados.';$('bNew').hidden=!b;$('bNew').textContent='Meus jogos';$('bImp').hidden=!!b&&!APP;st3()}
const dia=c=>Math.floor(c/DIA)+1;
// horda de 5 em 5 dias; depois que a noite do dia começa, a próxima já é a seguinte
const HORDA=5,proxH=()=>{const d=dia(S.clock),h=Math.ceil(d/HORDA)*HORDA;return h==d&&S.clock%DIA>=NOITE?h+HORDA:h};
const txtH=()=>{const d=dia(S.clock),h=proxH();return S.hordaDia==d&&S.clock%DIA>=NOITE&&Z.id=='abrigo'&&naHorda()?ondas.q>1?`Horda: onda ${ondas.i} de ${ondas.q}`:'Horda atacando o abrigo!':h==d?'Horda hoje à noite!':`Próxima horda: dia ${h}`};

/* ---------- mundo ---------- */
const key=(x,y)=>x+','+y,cel=v=>Math.floor(v/C);
function gera(id){
  const R=REGIOES[id],base=id=='abrigo',r=rng(base?S.base.seed:S.seed),sz=R.sz,m=sz*C,z={id,sz,m,nodes:[],agua:new Set(),ruina:new Set(),piso:[],deco:[],patch:[],gone:base?S.base.gone:S.gone};
  const mid=sz/2;
  if(R.lago){const lx=base?6:8+r()*(sz-16),ly=base?6:7+r()*6;z.lago={x:lx*C,y:ly*C};for(let y=0;y<sz;y++)for(let x=0;x<sz;x++)if(hyp((x+.5-lx)/3.200,(y+.5-ly)/2.300)<1)z.agua.add(key(x,y))}
  if(R.ruina)for(let gx=0;gx<3;gx++)for(let gy=0;gy<3;gy++){if(gx==1&&(gy==2||R.antenas&&gy==1))continue;
    const w=7+(r()*3|0),h=6+(r()*3|0),x0=4+gx*14,y0=4+gy*13;z.piso.push([x0,y0,w,h]);
    for(let x=0;x<w;x++)for(let y=0;y<h;y++)if((x==0||y==0||x==w-1||y==h-1)&&r()>.2&&!(y==h-1&&Math.abs(x-(w>>1))<2))z.ruina.add(key(x0+x,y0+y))}
  for(let i=0;i<sz*1.6;i++)z.patch.push([r()*m,r()*m,60+r()*170,30+r()*80,1+(r()*3|0)]);
  for(let i=0;i<sz*9;i++)z.deco.push([r()*m,r()*m,r()*4|0,.6+r()*.8]);
  z.sx=m/2;z.sy=base?m/2:m-C*3;
  if(R.antenas)fixosVale(z);
  let i=0;
  for(const k in R.gen)for(let n=0;n<R.gen[k];n++){
    let x,y,ok=false;
    for(let t=0;t<40&&!ok;t++){
      x=(1.5+r()*(sz-3))*C;y=(1.5+r()*(sz-3))*C;const c=key(cel(x),cel(y));
      ok=!z.agua.has(c)&&!z.ruina.has(c)&&hyp(x-z.sx,y-z.sy)>(base?(COISAS[k].r?270:90):130)&&!z.nodes.some(o=>hyp(o.x-x,o.y-y)<(COISAS[k].r&&COISAS[o.k].r?58:34)+(R.antenas?COISAS[o.k].r*.6:0));
      if(k=='caixa'&&R.ruina&&n<11){const p=z.piso[n%z.piso.length],px=(p[0]+1.500+r()*(p[2]-3))*C,py=(p[1]+1.500+r()*(p[3]-3))*C;if(!z.nodes.some(o=>hyp(o.x-px,o.y-py)<50)){x=px;y=py;ok=true}}
    }
    if(ok)z.nodes.push({i,k,x,y,hp:COISAS[k].hp,v:r()*3|0,s:.85+r()*.35,sh:0});
    i++;
  }
  if(!base)poeRegistro(z,id,r);
  z.nodes=z.nodes.filter(n=>z.gone[n.i]==null||n.off!==undefined||(n.off=true));
  return z;
}
const vivo=n=>Z.gone[n.i]==null;
const aqui=()=>S.grave&&S.grave.z==Z.id&&(S.grave.nv||1)==Z.nv?S.grave:null;
function entra(id,fresh,nv){
  S.zona=id;if(fresh)S.nz=id=='abrigo'?1:id=='vale'?VALE:Math.min(3,nv||1);if(fresh&&id!='abrigo'){S.seed=1+(rnd()*1e9|0);S.gone={}}
  Z=gera(id);Z.nv=S.nz||1;agenda=[];en=[];shots=[];fx=[];auto=false;bad.clear();obra=null;horda=0;ondas=null;
  if(fresh){S.x=Z.sx;S.y=Z.sy}
  destrava();
  const tr={...REGIOES[id].en};if(id!='abrigo'){const x=EXTRA_EN[id][Z.nv];for(const k in x)tr[k]=(tr[k]||0)+x[k]}
  for(const k in tr)for(let i=0;i<tr[k];i++)for(let t=0;t<30;t++){const x=C*2+rnd()*(Z.m-C*4),y=C*2+rnd()*(Z.m-C*4);if(hyp(x-S.x,y-S.y)>380&&!bate(x,y,BICHOS[k].r,false)){nasce(k,x,y);break}}
  if(fresh&&S.ev?.k=='caixa')S.ev.x=null;poeEv();
  cam.x=S.x;cam.y=S.y;conta('v_'+id);if(Z.nv>1){conta('nv2');if(Z.nv>2)conta('nv3')}
}
// no abrigo, os infectados acompanham o nível do jogador
const nasce=(k,x,y,caca)=>{const P=PERIGO[Z.nv],g=Z.id=='abrigo'&&!BICHOS[k].fera?1+Math.max(0,S.lvl-4)*.13:1,hp=Math.round(BICHOS[k].hp*P.hp*g);en.push({k,x,y,hp,max:hp,dm:P.dmg*(1+(g-1)*.6),nv:Z.nv,cd:0,w:rnd()*9,dx:0,dy:1,t:0,dv:0,sd:0,ag:!!caca,caca,hit:0,vx:0,vy:0})};
// colisão com células; devolve a estrutura atingida ou true
function bate(x,y,r,eu){
  if(x<C+r||y<C+r||x>Z.m-C-r||y>Z.m-C-r)return true;
  for(let cy=cel(y-r);cy<=cel(y+r);cy++)for(let cx=cel(x-r);cx<=cel(x+r);cx++){const k=key(cx,cy);
    const px=clamp(x,cx*C,cx*C+C),py=clamp(y,cy*C,cy*C+C);if(hyp(px-x,py-y)>=r)continue;
    if(Z.agua.has(k)||Z.ruina.has(k))return true;
    if(Z.id=='abrigo'){const s=S.base.st[k];if(s&&!OBRAS[s.t].soft&&!(eu&&ehPorta(s.t)))return s}}
  return false;
}
// quem ficou dentro de uma parede (renasceu ou carregou o jogo ali) vai para o espaço livre mais perto
function destrava(){
  if(Number.isFinite(S.x+S.y)&&!bate(S.x,S.y,14,true))return;if(!Number.isFinite(S.x+S.y)){S.x=Z.sx;S.y=Z.sy}
  let b=null,bd=1e9;for(let cy=1;cy<Z.sz-1;cy++)for(let cx=1;cx<Z.sz-1;cx++){const x=cx*C+24,y=cy*C+24,d=hyp(x-S.x,y-S.y);if(d<bd&&!bate(x,y,14,true)&&!Z.nodes.some(n=>vivo(n)&&COISAS[n.k].r&&hyp(n.x-x,n.y-y)<COISAS[n.k].r+14)){bd=d;b=[x,y]}}
  if(b)[S.x,S.y]=b}
function move(o,dx,dy,r,eu){
  if(!Number.isFinite(dx+dy))return null;
  let h=null,b;
  if(!(b=bate(o.x+dx,o.y,r,eu)))o.x+=dx;else h=b;
  if(!(b=bate(o.x,o.y+dy,r,eu)))o.y+=dy;else h=h&&h!==true?h:b;
  for(const n of Z.nodes){const nr=COISAS[n.k].r;if(!nr||!vivo(n))continue;const ex=o.x-n.x,ey=o.y-n.y,d=hyp(ex,ey),m=nr+r*.8;
    if(d<m&&d>.01){const nx=n.x+ex/d*m,ny=n.y+ey/d*m;if(!bate(nx,ny,r,eu)){o.x=nx;o.y=ny}}}
  return h;
}

/* ---------- itens ---------- */
const cap=()=>15+(ITENS[S.eq.bag?.id]?.bag||0),PILHA=20,ehBau=t=>t=='bau'||t=='baug',capB=s=>s.t=='baug'?40:20;
const tem=id=>S.bag.reduce((a,s)=>a+(s.id==id?s.n:0),0);
function poe(list,max,id,n,d){const I=ITENS[id];
  if(I.dur||I.bag||I.arm){while(n>0&&list.length<max){list.push({id,n:1,d:d??I.dur});n--}return n}
  for(const s of list)if(s.id==id&&s.n<PILHA){const q=Math.min(n,PILHA-s.n);s.n+=q;n-=q;if(!n)return 0}
  while(n>0&&list.length<max){const q=Math.min(n,PILHA);list.push({id,n:q});n-=q}return n}
function ganha(id,n,d){const r=poe(S.bag,cap(),id,n,d),g=n-r;if(g){conta('g_'+id,g);texto(S.x,S.y-50,`+${g} ${ITENS[id].n}`)}if(r)aviso('Mochila cheia');return g}
function tira(id,n){for(let i=S.bag.length-1;i>=0&&n>0;i--)if(S.bag[i].id==id){const q=Math.min(n,S.bag[i].n);S.bag[i].n-=q;n-=q;if(!S.bag[i].n)S.bag.splice(i,1)}}
const pode=c=>Object.keys(c).every(k=>tem(k)>=c[k]);
function conta(k,n=1){S.ct[k]=(S.ct[k]||0)+n;while(S.m<MISSOES.length){const m=MISSOES[S.m];if((S.ct[m[1]]||0)<m[2])break;S.m++;xp(12+S.m*4);aviso('Missão cumprida: '+m[0]);toca('missao')}}
const xpMax=()=>Math.round(38*Math.pow(S.lvl,1.35)*(1+.06*Math.max(0,S.lvl-4)));
function xp(n){S.xp+=n;while(S.xp>=xpMax()){S.xp-=xpMax();S.lvl++;S.hp=100;setTimeout(()=>aviso('Nível '+S.lvl+'! Novas receitas podem estar liberadas.'),900);toca('nivel')}}
let tt;function aviso(t){$('toast').textContent=t;$('toast').classList.add('on');clearTimeout(tt);tt=setTimeout(()=>$('toast').classList.remove('on'),2300)}
const texto=(x,y,t,c='#fff')=>fx.push({x:x+rnd()*16-8,y,t,c,l:1.1});
const lasca=(x,y,c,n=6)=>{for(let i=0;i<n;i++)fx.push({x,y,c,l:.5,vx:rnd()*160-80,vy:-rnd()*130})};
const serve=I=>I.food||I.water||I.heal||I.w||I.arm||I.bag;
function usa(i,vai){if(!serve(ITENS[S.bag[i].id]))return;{const b=ITENS[S.bag[i].id].bag;if(b&&S.bag.length>15+b)return aviso('Esvazie um pouco a mochila antes de trocar por uma menor')}const s=S.bag[i],I=ITENS[s.id];
  if(I.food||I.water||I.heal){S.food=clamp(S.food+(I.food||0),0,100);S.water=clamp(S.water+(I.water||0),0,100);S.hp=clamp(S.hp+(I.heal||0)-(I.hurt||0),1,100);s.n--;if(!s.n)S.bag.splice(i,1);toca(I.food?'come':I.water?'bebe':'pano',{var:.04});return}
  const e=I.w?(vai||'w'):I.sl||'bag',old=S.eq[e];S.bag.splice(i,1);
  // de tipos diferentes e com a secundária vaga: a arma que estava na mão vira a secundária
  if(old&&e=='w'&&!vai&&!S.eq.w2&&!ITENS[old.id].amo!=!I.amo)S.eq.w2=old;else if(old)S.bag.splice(i,0,old);S.eq[e]=s;conta('e_'+s.id);if(I.tj&&conjunto(S)==I.tj){conta('conj_'+I.tj);aviso(TRAJES[I.tj].n+' completo!')}toca(I.w?(I.amo?(I.amo=='flecha'?'couro':'recarrega'):'faca'):I.sl&&/colete|blindado|tatico/.test(s.id)?'metal':I.bag?'couro':'pano')}
function rapido(tipo){let b=-1,v=0;S.bag.forEach((s,i)=>{const I=ITENS[s.id],q=I.hurt?0.1:(I[tipo]||0)*(tipo!='food'&&I.food?.01:1);if(q>v&&I[tipo]){v=q;b=i}});
  if(b<0)return aviso({heal:'Sem bandagens. Crie com 4 fibras.',food:'Sem comida. Procure pequi nos arbustos.',water:'Sem água limpa. Dá para beber no lago.'}[tipo]);
  if(S[{heal:'hp',food:'food',water:'water'}[tipo]]>=99)return aviso('Já está cheio');const n=ITENS[S.bag[b].id].n;usa(b);aviso('Usou: '+n)}
function gasta(s,where){if(!s?.d)return;s.d--;if(s.d<=0){if(where){const m=S.eq.w==s;S.eq[m?'w':'w2']=null;if(m&&S.eq.w2){S.eq.w=S.eq.w2;S.eq.w2=null}}else S.bag.splice(S.bag.indexOf(s),1);aviso(ITENS[s.id].n+' quebrou');toca('quebra')}}

/* ---------- eventos surpresa: mais ou menos um por dia ---------- */
const entre=(a,b)=>a+(rnd()*(b-a+1)|0),sorteia=(L,n)=>{L=[...L];const r=[];while(r.length<n&&L.length)r.push(L.splice(rnd()*L.length|0,1)[0]);return r},faixaN=()=>S.lvl>=11?3:S.lvl>=7?2:1;
const temEv=k=>S.ev?.k==k&&S.clock>=S.ev.ini&&S.clock<S.ev.fim,minSeg=s=>`${s/60|0}:${String(Math.floor(s%60)).padStart(2,'0')}`,evFalta=()=>minSeg(Math.max(0,S.ev.fim-S.clock));
const evTxt=()=>{const e=S.ev;return e.k=='caixa'?`Suprimentos: ${REGIOES[e.z].n}. ${evFalta()}`:e.k=='lua'&&S.clock<e.ini?'Hoje à noite: lua vermelha':`${EVENTOS[e.k].n}. ${evFalta()}`};
const alvoEv=()=>{const e=S.ev;return e&&e.x!=null&&(e.k=='caixa'&&Z.id==e.z||e.k=='merc'&&Z.id=='abrigo')?{x:e.x,y:e.y,n:e.k=='merc'?'Comerciante':'Suprimentos'}:null};
const pecaDe=t=>{const ids=Object.keys(PECAS).map(k=>t+'_'+k),f=ids.filter(i=>!tem(i)&&!Object.values(S.eq).some(e=>e?.id==i));return sorteia(f.length?f:ids,1)[0]},pecaNv=()=>S.lvl>=14&&rnd()<.35?'blindado':['',S.lvl<4?'roupa':'colete','patrulha','tatico'][faixaN()];
const lista1=a=>{const[id,n]=a.split(':');return{id,n:+n}};
function novoEvento(k){const d=dia(S.clock),h=S.clock%DIA,i0=(d-1)*DIA;
  if(!k){const L=['caixa','chuva'];if(h<NOITE-110)L.push('merc');if(d%HORDA&&h<NOITE)L.push('lua');k=sorteia(L.filter(q=>q!=S.evU),1)[0]}
  const e={k,ini:S.clock,fim:S.clock+360};
  if(k=='caixa'){const L=Object.keys(ACESSO).filter(z=>S.lvl>=ACESSO[z][0]),o=L.filter(z=>z!=Z.id);e.z=sorteia(o.length?o:L,1)[0]}
  else if(k=='chuva')e.fim=S.clock+120;
  else if(k=='merc'){e.fim=i0+NOITE;const L=TROCAS.map((t,i)=>i).filter(i=>S.lvl>=TROCAS[i][4]);const a=sorteia(L.slice(-6),2);e.of=[...a,...sorteia(L.filter(i=>!a.includes(i)),2)].map(i=>[i,2])}
  else{e.ini=i0+NOITE;e.fim=i0+DIA}
  S.ev=e;aviso({caixa:`Suprimentos caíram: ${REGIOES[e.z]?.n}!`,chuva:'Uma tempestade chegou!',merc:'Um comerciante chegou ao abrigo!',lua:'Esta noite terá lua vermelha.'}[k]);toca(k=='chuva'?'trovao':'radio');poeEv();save()}
// coloca no mundo a caixa ou o comerciante, quando o evento é nesta região
function poeEv(){const e=S.ev;if(!e)return;
  const livre=(x,y,r)=>!bate(x,y,r,false)&&!Z.nodes.some(n=>vivo(n)&&hyp(n.x-x,n.y-y)<(COISAS[n.k].r?COISAS[n.k].r+34:26));
  if(e.k=='caixa'&&Z.id==e.z){if(e.x==null){let b=null,bd=0;for(let t=0;t<400&&bd<520;t++){const x=C*3+rnd()*(Z.m-C*6),y=C*3+rnd()*(Z.m-C*6),d=hyp(x-S.x,y-S.y);if(d>bd&&livre(x,y,30)){b=[x,y];bd=d}}if(!b)return;[e.x,e.y]=b}
    if(!e.it){const L=sorteia(QUEDA[Z.nv],4).map(lista1);L.push({id:pecaDe(rnd()<.5&&Z.nv<2?'roupa':['','colete','patrulha','tatico'][Z.nv]),n:1});if(rnd()<QUEDA_ARMA[0]){const id=sorteia(QUEDA_ARMA[Z.nv],1)[0];L.unshift({id,n:1,d:ITENS[id].dur})}e.it=L}
    delete S.gone[9001];Z={...Z,nodes:[...Z.nodes.filter(n=>n.i!=9001),{i:9001,k:'queda',x:e.x,y:e.y,hp:1,v:0,s:1,sh:0}]};
    for(let i=0;i<3+Z.nv;i++)for(let t=0;t<20;t++){const a=rnd()*6.283,d=80+rnd()*110,x=e.x+Math.cos(a)*d,y=e.y+Math.sin(a)*d;if(!bate(x,y,16,false)&&hyp(x-S.x,y-S.y)>260){nasce(i?'lento':'corredor',x,y);break}}}
  else if(e.k=='merc'&&Z.id=='abrigo'&&e.x==null){let b=null,bd=1e9;const st=Object.keys({...S.base.st,...S.base.fl}).map(k=>k.split(',').map(Number));
    for(const perto of[2,1,0]){for(let y=3;y<Z.sz-3;y++)for(let x=3;x<Z.sz-3;x++){const px=x*C+24,py=y*C+24,d=hyp(px-S.x,py-S.y);if(d<150||d>=bd||st.some(q=>Math.max(Math.abs(q[0]-x),Math.abs(q[1]-y))<=perto)||!livre(px,py,18))continue;bd=d;b=[px,py]}if(b)break}
    if(b)[e.x,e.y]=b}}
function fimEvento(t){const e=S.ev;if(e.k=='caixa'&&Z.id==e.z)S.gone[9001]=Math.round(S.clock);S.evU=e.k;S.evP=S.clock+entre(200,400);S.ev=null;aviso(t||{caixa:'Os suprimentos foram levados.',merc:'O comerciante foi embora.',chuva:'A tempestade passou.',lua:'A lua vermelha se foi.'}[e.k]);save()}
function abreQueda(){cd=.4;swing=1;gesto='mexe';hold.use=false;auto=false;bAutoUI();const e=S.ev;if(e?.k!='caixa')return;const arma=e.it.find(s=>ITENS[s.id].w);e.it=e.it.filter(s=>(s.n-=ganha(s.id,s.n,s.d))>0);toca('caixa');
  if(e.it.length)return aviso('Mochila cheia, ainda restam itens');conta('queda');xp(Math.round(xpMax()*.08));lasca(e.x,e.y-14,'#dda566',12);fimEvento(arma?`Você achou uma arma: ${ITENS[arma.id].n}!`:'Você pegou todos os suprimentos!')}
function evPasso(dt){
  if(!Number.isFinite(S.evP))S.evP=S.clock+40;
  if(!S.ev){if(S.clock>=S.evP&&S.lvl>=3)novoEvento()}
  else if(S.clock>=S.ev.fim)fimEvento();
  else if(temEv('chuva')){S.water=Math.min(100,S.water+dt*.35);for(const k in S.base.st){const s=S.base.st[k];if(s.t=='coletor')s.c-=dt*3;else if(s.t=='horta'&&s.p)s.c-=dt}}
  else if(temEv('lua')&&!S.ev.av){S.ev.av=1;depois(2.6,()=>aviso('A lua está vermelha: tudo dos infectados vale o dobro!'));toca('horda',{v:.5})}
  if(S.ct.vitoria)pedPasso()}
/* ---------- pedidos do rádio: três por dia, liberados depois da horda do rádio ---------- */
const pedQ=p=>{const D=PEDIDOS[p.i];return Math.min(p.n,Math.max(0,D.e?tem(D.e):(S.ct[D.k]||0)-p.b))},pedOk=p=>pedQ(p)>=p.n,pedT=p=>PEDIDOS[p.i].t.replace('#',p.n);
function pedPasso(){const d=dia(S.clock);
  if(S.pedD!==d){const novos=S.pedD==null;S.pedD=d;// o que já foi cumprido espera você receber; o resto vence
    S.ped=(S.ped||[]).filter(p=>PEDIDOS[p.i].k&&pedOk(p));const L=PEDIDOS.map((D,i)=>i).filter(i=>S.lvl>=PEDIDOS[i].l&&!S.ped.some(p=>p.i==i)&&!(S.pedU||[]).includes(i));
    for(const i of sorteia(L,3-S.ped.length)){const D=PEDIDOS[i];let r;do r=lista1(sorteia(PREMIOS[faixaN()],1)[0]);while(r.id==D.e);S.ped.push({i,n:entre(...D.n),b:D.k&&S.ct[D.k]||0,r:[r.id,r.n]})}
    S.pedU=S.ped.map(p=>p.i);depois(5.2,()=>aviso(novos?'O posto tem pedidos para você! Toque em Pedidos.':'Chegaram novos pedidos pelo rádio.'));save()}
  for(const p of S.ped)if(!p.av&&PEDIDOS[p.i].k&&pedOk(p)){p.av=1;aviso('Pedido cumprido! Receba no abrigo.');toca('missao')}}
function pedRecebe(j){const p=S.ped[j];if(!p||!pedOk(p))return;if(Z.id!='abrigo')return aviso('Volte ao abrigo para receber');
  const D=PEDIDOS[p.i],c=structuredClone(S.bag);if(D.e)tira(D.e,p.n);if(poe(S.bag,cap(),...p.r)){S.bag=c;return aviso('Libere espaço na mochila')}
  S.ped.splice(j,1);conta('pedido');xp(Math.round(xpMax()*.1));aviso(`Você recebeu: ${ITENS[p.r[0]].n} (${p.r[1]})`);toca('missao');
  if(S.ct.pedido%3==0){S.pac=[...(S.pac||[]),{id:pecaDe(pecaNv()),n:1},lista1(sorteia(PREMIOS[faixaN()],1)[0])];setTimeout(()=>aviso('Você ganhou um pacote extra!'),2400)}
  save();painel('pedidos')}
function pacRecebe(){if(Z.id!='abrigo')return aviso('Volte ao abrigo para receber');S.pac=S.pac.filter(s=>(s.n=poe(S.bag,cap(),s.id,s.n,s.d))>0);aviso(S.pac.length?'Mochila cheia, ainda restam itens':'Pacote extra recebido!');toca('caixa');save();painel('pedidos')}
function troca2(j){const o=S.ev?.k=='merc'&&S.ev.of[j];if(!o||!o[1])return;const[a,n,b,q]=TROCAS[o[0]],c=structuredClone(S.bag);if(tem(a)<n)return;tira(a,n);if(poe(S.bag,cap(),b,q)){S.bag=c;return aviso('Libere espaço na mochila')}o[1]--;aviso(`Você recebeu: ${ITENS[b].n} (${q})`);toca('cria');save();painel('merc')}
const svgI=s=>`<div class="ic"><svg viewBox="0 0 24 24" aria-hidden="true">${s}</svg></div>`,itI=(id,n)=>`<span><svg viewBox="0 0 24 24" aria-hidden="true">${ITENS[id].s}</svg>${ITENS[id].n} <b>${n}</b></span>`;
function telaPed(){const casa=Z.id=='abrigo',P0=S.pac||[],f=(S.ct.pedido||0)%3;
  open('pedidos','Pedidos do rádio',`<p style="font-weight:500">Os pedidos vencem ao amanhecer, em <b>${minSeg(DIA-S.clock%DIA)}</b>. ${casa?'':'Volte ao abrigo para receber os prêmios. '}${f?`${f==2?'Falta 1':'Faltam 2'} para o próximo pacote extra.`:'A cada 3 pedidos, você ganha um pacote extra com uma peça de traje.'}</p>
  ${P0.length?`<div class="row">${svgI(EVENTOS.caixa.s)}<div>Pacote extra<div class="ing">${P0.map(s=>itI(s.id,s.n)).join('')}</div></div><button class="btn" data-a="pacote" ${casa?'':'disabled'}>Receber</button></div>`:''}
  ${(S.ped||[]).map((p,j)=>{const D=PEDIDOS[p.i],ok=pedOk(p);return`<div class="row">${svgI(ITENS[D.e||D.i].s)}<div>${pedT(p)} <b style="white-space:nowrap">(${pedQ(p)}/${p.n})</b><small>${D.q}</small><div class="ing"><small style="align-self:center">Prêmio:</small>${itI(...p.r)}</div></div><button class="btn" data-a="pedido${j}" ${ok&&casa?'':'disabled'}>${D.e?'Entregar':'Receber'}</button></div>`}).join('')||'<p style="margin-top:12px">Tudo entregue por hoje. Novos pedidos chegam ao amanhecer.</p>'}`)}
function telaMerc(){if(S.ev?.k!='merc')return;open('merc','Comerciante',`<p style="font-weight:500">“Troco por coisa boa, mas só até escurecer.” Ele vai embora em <b>${evFalta()}</b>.</p>${S.ev.of.map(([i,r],j)=>{const[a,n,b,q]=TROCAS[i];return`<div class="row">${svgI(ITENS[b].s)}<div>${ITENS[b].n} (${q})<small>${r?r==1?'Resta 1 troca':`Restam ${r} trocas`:'Esgotado'}</small>${custoI({[a]:n})}</div><button class="btn" data-a="troca${j}" ${r&&tem(a)>=n?'':'disabled'}>Trocar</button></div>`}).join('')}`)}
function telaEv(){const e=S.ev;if(!e)return;const E=EVENTOS[e.k];open('evento',E.n,`<div class="row" style="border:0;grid-template-columns:50px minmax(0,1fr)">${svgI(E.s)}<div>${e.k=='caixa'?`Local: ${REGIOES[e.z].n}. `:''}${S.clock<e.ini?`Começa em ${minSeg(e.ini-S.clock)}`:`Termina em ${evFalta()}`}<small>${E.d}</small></div></div><div class="stk">${e.k=='caixa'&&Z.id!=e.z||e.k=='merc'&&Z.id!='abrigo'?'<button class="btn" data-a="p:map">Abrir Mapa</button>':''}<button class="btn alt" data-a="fechar">Entendi</button></div>`)}
// chuva por cima do cenário, igual nos três visuais
function chuva(g){if(!temEv('chuva'))return;const f=Math.min(1,(S.clock-S.ev.ini)/4,(S.ev.fim-S.clock)/4);g.save();g.globalAlpha=.3*f;g.fillStyle='#22323f';g.fillRect(0,0,W,H);g.globalAlpha=.38*f;g.strokeStyle='#cfe3ee';g.lineWidth=1.4;g.beginPath();const n=Math.min(150,W*H/3600|0);for(let i=0;i<n;i++){const v=620+i%7*60,x=((i*137.5+T*v*-.22)%(W+60)+W+60)%(W+60)-20,y=(i*211.3+T*v)%(H+60)-30,l=13+i%5*4;g.moveTo(x,y);g.lineTo(x-l*.22,y+l)}g.stroke();g.restore()}
function marcaEv(g,x,y,n){const b=Math.sin(T*4)*4;ph(g,`M${x-11} ${y+b-2}h22l-11 17z`,'#34160f');ph(g,`M${x-7} ${y+b}h14l-7 11z`,'#4fc3e8');g.font='800 13px "Nunito Sans",sans-serif';g.textAlign='center';g.lineWidth=4;g.lineJoin='round';g.strokeStyle='#34160f';g.strokeText(n,x,y+b-8);g.fillStyle='#fff';g.fillText(n,x,y+b-8);g.textAlign='start'}

/* ---------- ações ---------- */
function alvoUso(){
  let b=null,bd=1e9;const t=(d,o)=>{if(d<bd){bd=d;b=o}};
  for(const n of Z.nodes){const D=COISAS[n.k];if(D.deco||!vivo(n)||ligado(n))continue;const d=hyp(n.x-S.x,n.y-S.y)-D.r;if(d<42)t(d,{n,nome:D.n})}
  if(Z.id=='abrigo'){const cx=cel(S.x),cy=cel(S.y);for(let y=cy-1;y<=cy+1;y++)for(let x=cx-1;x<=cx+1;x++){const s=S.base.st[key(x,y)];if(s&&['fogueira','bau','baug','coletor','horta','forno','radio',...Object.keys(MESAS)].includes(s.t))t(hyp(x*C+24-S.x,y*C+24-S.y)-34,{s,nome:{fogueira:'Cozinhar',bau:'Abrir',baug:'Abrir',coletor:'Água',horta:s.p?faseH(s,S.clock)<1?'Ver':'Colher':'Plantar',forno:'Fundir',radio:S.ct.vitoria?'Pedidos':'Ligar',...MESAS}[s.t]})}}
  if(S.ev?.k=='merc'&&alvoEv()){const d=hyp(S.ev.x-S.x,S.ev.y-S.y);if(d<70)t(d-24,{merc:1,nome:'Trocar'})}
  if(aqui()){const d=hyp(S.grave.x-S.x,S.grave.y-S.y);if(d<55)t(d-20,{g:1,nome:'Recuperar'})}
  if(!b&&Z.lago){for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]])if(Z.agua.has(key(cel(S.x+dx*40),cel(S.y+dy*40)))){b={l:1,nome:'Beber'};break}}
  return b;
}
function usar(){
  if(cd>0||panel)return;const a=alvoUso();if(!a)return;
  if(a.n)return coleta(a.n);
  cd=.4;if(a.merc){hold.use=false;return painel('merc')}
  if(a.l){S.water=clamp(S.water+22,0,100);S.hp=Math.max(1,S.hp-3);texto(S.x,S.y-50,'+22 sede, -3 vida');toca('agua');toca('bebe',{at:.18})}
  else if(a.g){const g=S.grave;g.it=g.it.filter(s=>{s.n=poe(S.bag,cap(),s.id,s.n,s.d);return s.n>0});if(!g.it.length){S.grave=null;aviso('Você recuperou suas coisas')}else aviso('Mochila cheia, ainda restam itens');save()}
  else{const s=a.s;hold.use=false;mesaS=s;
    if(ehBau(s.t))painel('bau',s);
    else if(FOGO[s.t]){fornoS=s;qtR={};painel('forno')}
    else if(s.t=='recicla'){recI=-1;painel('recicla')}
    else if(s.t=='oficina')painel('oficina');
    else if(MESAS[s.t])painel('craft',s.t);
    else if(s.t=='coletor'){const q=aguaC(s);if(!q)return aviso('Ainda está juntando água');const g=ganha('agua',q);if(g)s.c=q-g?S.clock-(q-g)*60:S.clock}
    else if(s.t=='horta'){const p=PLANTAS[s.p];if(!p)return painel('horta',s);if(faseH(s,S.clock)<1)return aviso(`${ITENS[p.g].n}: colheita em ${Math.ceil(p.t-S.clock+s.c)} s`);if(ganha(p.g,p.q)){ganha(s.p,1+(rnd()<.4?1:0));conta('h_'+s.p);conta('horta');s.p=null;xp(5);toca('folhas');save()}}
    else if(s.t=='radio'){if(S.ct.vitoria)return painel('pedidos');if(horda)return aviso('Resista à horda!');horda=2;solta(16,true);nasceBorda('gigante');aviso('O rádio chiou alto. A horda está vindo!');shake=.6;toca('radio');toca('horda',{at:.8})}}
}
function coleta(n){
  if(n.k=='queda')return abreQueda();if(COISAS[n.k].esp)return especial(n);
  const D=COISAS[n.k];let t=null;
  if(D.tool){t=ferramenta(D.tool);if(!t){cd=.6;auto=false;hold.use=false;return aviso(`Precisa de ${ITENS[D.tool].n.toLowerCase()}`)}}
  if(D.g&&S.bag.length>=cap()&&!S.bag.some(s=>s.id==D.g&&s.n<PILHA)){cd=.6;auto=false;hold.use=false;return aviso('Mochila cheia')}
  vira(n.x-S.x,n.y-S.y);cd=D.tool?.42:.3;swing=1;const q=D.tool?golpe('c_'+D.tool):0;const f=Math.min(t&&ITENS[t.id].forca||1,n.hp);if(D.tool){ferr=t.id;ferrT=T+.75}if(!D.tool)gesto='mexe';n.hp-=f;depois(q,()=>{n.sh=.25;if(D.tool=='picareta'){if(n.hp>0)lascaPedra(n)}else lasca(n.x,n.y-14,D.tool?'#dda566':'#8fae3c')});xp(Math.round(D.xp*f*(1+(Z.nv-1)*.7)));
  if(D.loot){conta('cx');const L=Z.nv>1?[...(LOOT[Z.id]||[]),...LOOT_NV[Z.id][Z.nv],...LOOT_NV[Z.id][Z.nv]]:LOOT[Z.id]||LOOT.mata;for(let i=0;i<1+Z.nv+(rnd()*2|0);i++){const[a,q]=L[rnd()*L.length|0].split(':');ganha(a,1+(rnd()*q|0))}achaPeca(LOOT_TRAJE[Z.id]?.[Z.nv]);pecaMoto('caixa');toca('caixa')}
  else{// golpe forte rende o mesmo que os golpes que ele poupa
    ganha(D.g,f*(D.q||1)*(D.tool||n.k=='carro'?Z.nv:1));const q=RARO[Z.id]?.[Z.nv]?.[n.k];if(q)for(let i=0;i<f;i++)if(rnd()<q[1])ganha(q[0],1)}
  const as=ACHA_SEM[n.k];if(as)for(const[i,c]of[...(as['']||[]),...(as[Z.id]||[])])for(let j=0;j<f;j++)if(rnd()<c)ganha(i,1);
  if(t)gasta(t,t==S.eq.w||t==S.eq.w2);
  // o som bate junto com a lâmina na animação, não no toque do botão
  if(D.tool){toca('pesado',{v:.55});if(D.tool=='machado')n.hp<=0?toca('cai',{at:.13,var:0}):toca('machado',{at:.13});else n.hp<=0?toca('racha',{at:.13}):toca(n.k=='minerio'?'minerio':'picareta',{at:.13})}
  else if(!D.loot)toca({galho:'galho',seixo:'seixo',carro:'lataria'}[n.k]||'folhas',{at:.06});
  if(n.hp<=0){Z.gone[n.i]=Math.round(S.clock);n.cai=T+(D.tool=='picareta'?Math.max(q,.17):q);if(D.tool=='machado')tomba(n);if(D.tool=='picareta')quebraPedra(n);if(n.k=='carro'){gasolinaDe();pecaMoto('carro')}}
}
// árvore tombando, para o lado oposto ao do jogador. Segue o relógio de verdade, como o som: estala em 0,13 s e bate no chão 1,58 s depois
const QUEDA_T=1580,QUEDA_F=2900;
function tomba(n){const d=hyp(n.x-S.x,n.y-S.y)||1;n.q0=performance.now()+130;n.qx=(n.x-S.x)/d;n.qy=(n.y-S.y)/d;n.qb=0}
// volta o ângulo (0 em pé, 1 deitada) e quanto já sumiu; nulo quando não está caindo
function caindo(n){if(!n.q0||vivo(n))return null;const t=performance.now()-n.q0;if(t>QUEDA_F)return null;const u=clamp(t/QUEDA_T,0,1),b=(t-QUEDA_T)/1000;return{a:b<0?.04*u+.96*u**3.4:1-.05*Math.abs(Math.sin(b*9))*Math.exp(-b*7),s:clamp((t-2350)/(QUEDA_F-2350),0,1)}}
function baqueArvore(n){n.qb=1;if(performance.now()-n.q0>QUEDA_T+300)return;shake=Math.max(shake,.22);for(let i=1;i<6;i++){const x=n.x+n.qx*i*22,y=n.y+n.qy*i*22;lasca(x,y,'#d9c39a',3);if(i>2)lasca(x,y-8,n.k=='ipe'?'#efbd3a':'#6f8a3c',6)}}
// pedra partindo: cada golpe abre mais as rachaduras; no último, os pedaços se soltam, caem com peso, quicam e ficam no chão antes de sumir
const PARTE_S=2600,PARTE_F=3300;
function partindo(n){if(!n.r0||vivo(n))return null;const t=performance.now()-n.r0;return t>PARTE_F||t<0?null:{t:t/1000,s:clamp((t-PARTE_S)/(PARTE_F-PARTE_S),0,1)}}
// movimento de cada pedaço, calculado uma vez. L: {x,z,h,r} em volta da pedra; devolve onde cada um está em t segundos
function voa(n,L){const r=rng(n.i*77+(n.r0|0)),O=L.map(p=>{const d=hyp(p.x,p.z)||1,v=(26+r()*58)*(.45+Math.min(1,d/24)),q={x:p.x,z:p.z,h:p.h,a:0},ch=Math.min(p.r*.55,p.h),F=[];let vx=p.x/d*v+(n.rx||0)*(14+r()*30),vz=p.z/d*v+(n.ry||0)*(14+r()*30),vh=46+p.h*1.5+r()*62,w=(r()<.5?-1:1)*(2.5+r()*5),toca=0,bate=0;
    for(let i=0;i<96;i++){F.push([q.x,q.z,q.h,q.a]);const dt=1/60;vh-=820*dt;q.x+=vx*dt;q.z+=vz*dt;q.h+=vh*dt;q.a+=w*dt;if(q.h<=ch){q.h=ch;if(!toca)toca=(i+1)/60;if(vh<-55&&bate++<3){vh*=-.24;vx*=.6;vz*=.6;w*=.5}else{vh=0;vx*=.84;vz*=.84;w*=.8}}}
    return{F,toca,ex:r()-.5,ez:r()-.5,r:p.r}});
  return O.map(o=>({...o,em:t=>{const u=clamp(t*60,0,94.99),i=u|0,f=u-i,A=o.F[i],B=o.F[i+1];return A.map((v,k)=>v+(B[k]-v)*f)}}))}
const pedrinha=(g,x,y,f)=>{const a=f.g+f.l*9,r=f.p;ph(g,`M${x+Math.cos(a)*r} ${y+Math.sin(a)*r}L${x+Math.cos(a+1.8)*r*1.2} ${y+Math.sin(a+1.8)*r}L${x+Math.cos(a+3)*r} ${y+Math.sin(a+3)*r}L${x+Math.cos(a+4.7)*r*.8} ${y+Math.sin(a+4.7)*r}z`,f.c)};
// poeira: nuvens macias que crescem e somem
let po=[];const poeira=(x,y,h,r,d,c,at=0,vx=0)=>{if(po.length<60)po.push({x,y,h,r,d,c,vx,t:performance.now()+at})};
function pintaPo(g,Q){const A=performance.now();po=po.filter(p=>A-p.t<p.d);for(const p of po){const k=(A-p.t)/p.d;if(k<0)continue;const e=1-(1-k)**3,X0=p.x+p.vx*e,[x,y]=Q(X0,p.y,p.h+e*9),R=Math.abs(Q(X0+p.r*(.45+e),p.y,p.h+e*9)[0]-x);if(!(R>0))continue;const G=g.createRadialGradient(x,y,0,x,y,R),a=.5*(1-k)**1.6;G.addColorStop(0,`rgba(${p.c},${a})`);G.addColorStop(.55,`rgba(${p.c},${a*.55})`);G.addColorStop(1,`rgba(${p.c},0)`);g.fillStyle=G;g.fillRect(x-R,y-R,R*2,R*2)}}
const corPo=n=>n.k=='minerio'?'168,120,92':'196,178,158',corLa=n=>n.k=='minerio'?['#5d4c44','#c8743a','#8a6f62']:['#8d857b','#c2bab0','#6b635b'];
const estilha=(n,x,y,q)=>{const c=corLa(n);for(let i=0;i<q;i++)fx.push({x,y,c:c[i%3],p:1.6+rnd()*2.8,g:rnd()*6,l:.45+rnd()*.3,vx:rnd()*190-95,vy:-40-rnd()*130})};
// golpe que ainda não quebra: abre a rachadura e solta lascas do lado da picareta
function lascaPedra(n){n.rac=1-n.hp/COISAS[n.k].hp;const d=hyp(S.x-n.x,S.y-n.y)||1,x=n.x+(S.x-n.x)/d*16,y=n.y+(S.y-n.y)/d*10;estilha(n,x,y-14,5);poeira(x,y,12,15,520,corPo(n))}
function quebraPedra(n){const d=hyp(n.x-S.x,n.y-S.y)||1;n.rx=(n.x-S.x)/d;n.ry=(n.y-S.y)/d;n.r0=performance.now()+130;n.rb=0;n.vo=null}
function estouraPedra(n){n.rb=1;if(performance.now()-n.r0>400)return;shake=Math.max(shake,.13);estilha(n,n.x,n.y-16,12);const c=corPo(n);for(let i=0;i<5;i++){const a=i*1.257;poeira(n.x+Math.cos(a)*14,n.y+Math.sin(a)*9,8,26,1000,c,0,Math.cos(a)*20)}}
// quem desenha chama uma vez, com os pedaços do seu visual
const solta1=(n,L)=>{n.vo=voa(n,L);n.vo.forEach(o=>{if(!o.toca)return;const p=o.em(o.toca);poeira(n.x+p[0],n.y+p[1],2,8+o.r*.7,650,corPo(n),o.toca*1000-(performance.now()-n.r0))});return n.vo};
// 2D: recorta o desenho em pedaços irregulares que se encaixam
const PARTES={};function partes2(n){const s=spr(n.k+n.v)||spr(n.k),id=n.k+n.v+(S.real?'r':'');if(PARTES[id]?.s==s)return PARTES[id];const w=s.c.width,h=s.c.height,e=w/s.w,c0=document.createElement('canvas');c0.width=w;c0.height=h;const g0=c0.getContext('2d');g0.drawImage(s.c,0,0);// tira a sombra pintada junto com a pedra
  const D=g0.getImageData(0,0,w,h),B=D.data;let x0=w,x1=0,y0=h,y1=0;for(let i=3;i<B.length;i+=4)if(B[i]<225)B[i]=0;else{const x=(i>>2)%w,y=(i>>2)/w|0;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}g0.putImageData(D,0,0);
  const r=rng(31+n.v*7+n.k.length),K=[];for(let t=0;t<400&&K.length<9;t++){const x=x0+(x1-x0)*(.08+r()*.84),y=y0+(y1-y0)*(.1+r()*.82);if(B[((y|0)*w+(x|0))*4+3]&&K.every(k=>hyp(k[0]-x,k[1]-y)>(x1-x0)*(.17+r()*.1)))K.push([x,y])}
  const AR=[],L=K.map((k,i)=>{let P=[[-9,-9],[w+9,-9],[w+9,h+9],[-9,h+9]];K.forEach((o,j)=>{if(j==i)return;const a=o[0]-k[0],b=o[1]-k[1],m=(o[0]*o[0]+o[1]*o[1]-k[0]*k[0]-k[1]*k[1])/2,f=p=>p[0]*a+p[1]*b-m,N=[];P.forEach((p,q)=>{const u=P[(q+1)%P.length],F=f(p),G=f(u);if(F<=0)N.push(p);if(F*G<0){const t=F/(F-G);N.push([p[0]+(u[0]-p[0])*t,p[1]+(u[1]-p[1])*t])}});P=N});
    const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),J=[];P.forEach((p,q)=>{const u=P[(q+1)%P.length],l=hyp(u[0]-p[0],u[1]-p[1]),n=Math.max(1,l/(w*.09)|0),j0=J.length;AR.push({J,a:j0,b:j0+n,d:hyp((p[0]+u[0])/2-(x0+x1)/2,((p[1]+u[1])/2-y0-(y1-y0)*.2)*1.1)});for(let z=0;z<n;z++){const t=z/n;const sd=Math.sin((p[0]+(u[0]-p[0])*t)*12.9+(p[1]+(u[1]-p[1])*t)*78.2)*w*.012;J.push([p[0]+(u[0]-p[0])*t+(z?sd:0),p[1]+(u[1]-p[1])*t+(z?sd*.7:0)])}});
    g.beginPath();J.forEach((p,q)=>q?g.lineTo(...p):g.moveTo(...p));g.closePath();g.save();g.clip();g.drawImage(c0,0,0);g.restore();g.globalCompositeOperation='source-atop';g.lineJoin='round';g.strokeStyle='rgba(25,14,9,.55)';g.lineWidth=e*3;g.stroke();g.translate(e*.9,e*.9);g.strokeStyle='rgba(255,244,226,.35)';g.lineWidth=e*1.1;g.stroke();
    const A=Math.abs(P.reduce((a,p,q)=>{const u=P[(q+1)%P.length];return a+Math.max(0,Math.min(w,p[0]))*Math.max(0,Math.min(h,u[1]))-Math.max(0,Math.min(w,u[0]))*Math.max(0,Math.min(h,p[1]))},0)/2);return{c,x:k[0],y:k[1],r:Math.sqrt(A)*.42/e}});
  // rachaduras nascem perto do topo e se espalham a cada golpe
  AR.sort((a,b)=>a.d-b.d);const rach=[.34,.67,1].map((f,z)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.lineCap=g.lineJoin='round';for(const[cor,lar,de]of[['rgba(255,244,226,.4)',1.1,1.1],['#1b110d',.9+z*.65,0]]){g.strokeStyle=cor;g.lineWidth=e*lar;g.beginPath();for(const q of AR.slice(0,AR.length*f|0)){for(let i=q.a;i<=q.b;i++){const p=q.J[i%q.J.length];i==q.a?g.moveTo(p[0]+de*e,p[1]+de*e):g.lineTo(p[0]+de*e,p[1]+de*e)}}g.stroke()}g.globalCompositeOperation='destination-in';g.drawImage(c0,0,0);return c});
  return PARTES[id]={s,L,e,rach,cx:(x0+x1)/2,cy:(y0+y1)/2,y1}}
function pintaPartida(g,n,c){const D=partes2(n),q=n.s,s=D.s,w=s.w*q,h=s.h*q,k=q/D.e,x=n.x-w/2+(n.sh>0?Math.sin(n.sh*60)*2:0),y=n.y-h+s.h*.22*q;
  if(!c){g.drawImage(s.c,x,y,w,h);g.drawImage(D.rach[clamp(Math.ceil((n.rac||0)*4)-1,0,2)],x,y,w,h);return}
  // altura vem do quanto o pedaço estava acima da base da pedra
  const V=n.vo||solta1(n,D.L.map((p,i)=>({x:(p.x-D.cx)*k*.85,z:(i*5%7-3)*2.6,h:Math.max(2,(D.y1-p.y)*k*.75),r:p.r*q})));const H=D.L.map((p,i)=>{const m=V[i].em(c.t);return{p,m,i,z:m[1]}}).sort((a,b)=>a.z-b.z),b=y+D.y1*k-6;g.save();g.globalAlpha=1-c.s;
  for(const{p,m}of H){const e=1/(1+m[2]*.03);el(g,x+D.cx*k+m[0]+2,b+m[1]*.6+p.r*.32,p.r*q*1.05*e,p.r*q*.45*e,'rgba(35,14,8,.3)')}
  const u=clamp(c.t*5,0,1);for(const{p,m,i}of H){const y0=y+p.y*k,y1=b+m[1]*.6-m[2];g.save();g.translate(x+D.cx*k+m[0],y0+(y1-y0)*u);g.rotate(m[3]*.55);const e=1-.1*u;g.drawImage(p.c,-p.x*k*e,-p.y*k*e,w*e,h*e);g.restore()}g.restore()}
// sequência de golpes: cada ataque em seguida usa o próximo movimento da arma, e o efeito acontece quando ela encosta
const TGOLPE={facao:.135,lanca:.14,mao:.115,c_machado:.15,c_picareta:.155};// ao cortar ou quebrar, a ferramenta aparece na mão no lugar da arma e volta logo depois
let ferr='',ferrT=-9;const naMao=()=>T<ferrT?ferr:S.eq.w?.id;
let seq=0,seqT=-9,seqA='',agenda=[];
function golpe(a){const n=window.M3D?.golpes?.[a]||3;seq=seqA==a&&T-seqT<1.3?(seq+1)%n:0;seqA=a;seqT=T;gesto='g_'+a+'_'+seq;return em3()?M3D.impacto[a]?.[seq]||.15:TGOLPE[a]||.15}
const depois=(t,f)=>agenda.push({t:T+t,f});
function vira(x,y){const d=hyp(x,y)||1;face.x=x/d;face.y=y/d}
// alterna entre a arma da mão e a secundária
const feitio=id=>ITENS[id]?.feitio||id;
// a ferramenta que serve para o trabalho: a de ferro primeiro, depois a que está equipada
const ferramenta=id=>[S.eq.w,S.eq.w2,...S.bag].filter(s=>s&&feitio(s.id)==id).sort((a,b)=>(ITENS[b.id].forca||1)-(ITENS[a.id].forca||1))[0],temT=id=>!!ferramenta(id);
function troca(){if(panel||!S.eq.w2)return;const a=S.eq.w;S.eq.w=S.eq.w2;S.eq.w2=a||null;ferrT=-9;cd=Math.max(cd,.22);const I=ITENS[S.eq.w.id];toca(I.amo?(I.amo=='flecha'?'couro':'recarrega'):'faca');if(I.amo&&!tem(I.amo))aviso(I.n+(I.amo=='flecha'?': sem flechas':': sem munição'));hud()}
function atacar(){
  if(cd>0||panel)return;const w=S.eq.w,I=w?ITENS[w.id]:{dmg:5,cd:.42,rng:56};cd=I.cd;swing=1;ferrT=-9;gesto='tiro';const q=I.amo?0:golpe(w?feitio(w.id):'mao');
  let b=null,bd=1e9;for(const e of en){const d=hyp(e.x-S.x,e.y-S.y)-BICHOS[e.k].r,p=d+(BICHOS[e.k].foge?40:0);if(d<I.rng&&p<bd){bd=p;b=e}}
  if(I.amo){if(!tem(I.amo)){toca('vazio',{min:.3});return aviso(I.amo=='flecha'?'Sem flechas':'Sem munição')};if(b)vira(b.x-S.x,b.y-S.y);tira(I.amo,1);gasta(w,1);const v=I.amo=='flecha'?560:980;shots.push({x:S.x,y:S.y-14,vx:face.x*v,vy:face.y*v,l:(I.rng+60)/v,d:I.dmg,b:I.amo!='flecha'});if(v>600){lasca(S.x+face.x*26,S.y-16+face.y*20,'#ffd35a',4);shake=Math.max(shake,.08);return toca(w.id,{var:.03})}return toca('arco')}
  toca(!w?'mao':w.id=='lanca'?'lanca':w.id=='facao'?'corte':'pesado');
  if(b){vira(b.x-S.x,b.y-S.y);depois(q,()=>{if(!en.includes(b)||hyp(b.x-S.x,b.y-S.y)-BICHOS[b.k].r>I.rng*1.35)return;fere(b,I.dmg*(.85+rnd()*.3),{lanca:'fura',facao:'fura',machado:'racha_corpo',guerra:'racha_corpo',picareta:'racha_corpo',maca:'pancada'}[feitio(w?.id)]||'soco');if(w&&S.eq.w==w)gasta(w,1)})}
}
function fere(e,d,som='fura'){d=Math.round(d*(e.cs>0?1.5:1));e.hp-=d;e.hit=.15;const B=BICHOS[e.k];if(B.foge){e.fg=1.5;e.can=0}else e.ag=true;const a=hyp(e.x-S.x,e.y-S.y)||1,f=BICHOS[e.k].s>1.5?50:190;e.vx=(e.x-S.x)/a*f;e.vy=(e.y-S.y)/a*f;texto(e.x,e.y-46,d,'#ffe07a');lasca(e.x,e.y-20,e.k=='javali'?'#7a4a30':B.foge?'#e8dcc4':'#6f8f35',B.foge?9:undefined);{const p={x:e.x,y:e.y},jv=e.k=='javali',gr=BICHOS[e.k].s>1.5,at=0;toca(som,{...p,at});if(B.foge)toca(e.k=='peru'?'gluglu':'a_grita',{...p,at:.04,r:e.hp<=0?.85:1});else if(e.hp<=0)toca(jv?'j_morre':gr?'g_morre':'z_morre',{...p,at:.1,r:e.k=='corredor'?1.12:1});else if(rnd()<.6)toca(jv?'j_grita':gr?'g_ruge':'z_dor',{...p,at:.1,r:gr?1.3:1,min:.3,v:.8})}
  if(e.hp<=0){en.splice(en.indexOf(e),1);const dobro=temEv('lua')&&!B.fera?2:1;xp(Math.round(B.xp*PERIGO[e.nv].xp*dobro));texto(e.x,e.y-66,B.n||({gigante:'Gigante',colosso:'Colosso',soldado:'Soldado infectado',cuspidor:'Cuspidor'}[e.k]||'Infectado')+' derrotado','#ffc21f');conta(B.foge?'k_ave':e.k=='javali'?'k_javali':'k_inf');if(B.solta)for(const k in B.solta){const[a,b]=B.solta[k];ganha(k,(a+(rnd()*(b-a+1)|0))*PERIGO[e.nv].it)}if(e.k=='gigante'||e.k=='colosso')conta('k_'+e.k);for(const k in B.loot)if(rnd()<B.loot[k])ganha(k,(e.k=='colosso'?3:e.k=='gigante'?2:e.k=='javali'?1+(rnd()*2|0):1)*PERIGO[e.nv].it*dobro);achaPeca(QUEDA_TRAJE[e.k]?.[e.nv]);if(e.k=='gigante')pecaMoto('gigante');if(e.k=='colosso')plantaMoto();lasca(e.x,e.y-10,'#d9c39a',12)}}
const NOME={lento:'Um infectado',corredor:'Um infectado corredor',gigante:'O gigante',soldado:'Um soldado infectado',colosso:'O Colosso',cuspidor:'Um cuspidor',javali:'Um javali'};let avT=-99;
// proteção total somada peça por peça
const protecao=()=>Object.keys(PECAS).reduce((a,k)=>a+(S.eq[k]?ITENS[S.eq[k].id].arm:0),0);
const conjunto=s=>{const t=ITENS[s.eq.cab?.id]?.tj;return t&&Object.keys(PECAS).every(k=>ITENS[s.eq[k]?.id]?.tj==t)?t:null};
// jogos salvos antes das peças: o traje inteiro vira as 4 peças
function separa(s){const ks=Object.keys(PECAS),abre=L=>L.flatMap(i=>i&&TRAJES[i.id]?ks.map(k=>({id:i.id+'_'+k,n:1})):[i]);
  const a=s.eq.arm;delete s.eq.arm;if(a&&TRAJES[a.id])for(const k of ks)s.eq[k]=s.eq[k]||{id:a.id+'_'+k,n:1};
  s.bag=abre(s.bag);if(s.grave?.it)s.grave.it=abre(s.grave.it);for(const k in s.base.st)if(s.base.st[k].it)s.base.st[k].it=abre(s.base.st[k].it);
  const t=conjunto(s);if(t&&!s.ct['conj_'+t])s.ct['conj_'+t]=1}
// acha uma peça do traje, dando preferência às que ainda faltam
function achaPeca(q){if(!q||rnd()>=q[1])return;const id=pecaDe(q[0]);if(ganha(id,1))aviso('Você achou: '+ITENS[id].n)}
function apanha(d,e,fura){const a=protecao()*(fura?.75:1);d=Math.max(1,Math.round(d*(1-a)));S.hp-=d;hurtT=.3;shake=.2;texto(S.x,S.y-52,'-'+d,'#ff8a70');toca('dor',{min:.15});if(S.hp<=0)return morre(NOME[e.k]+' te derrubou.');
  if(T-avT>9){avT=T;aviso(S.hp<40?'Vida baixa! Toque na barra de vida para usar bandagem, ou fuja.':NOME[e.k]+' está te atacando! Toque em Atacar.')}
  if(e.k=='javali'){const a=hyp(e.x-S.x,e.y-S.y)||1;e.vx=(e.x-S.x)/a*330;e.vy=(e.y-S.y)/a*330}}
function morre(causa){
  if(S.bag.length)S.grave={z:Z.id,nv:Z.nv,x:S.x,y:S.y,it:S.bag};S.bag=[];S.hp=100;S.food=Math.max(S.food,60);S.water=Math.max(S.water,60);
  const tinha=S.grave;entra('abrigo',true);hold={};joy=null;save();toca('morre');
  open('fim','Você caiu',`<p><b>${causa}</b></p><p>Você acordou no abrigo, com a arma e a roupa que estava usando.</p>${tinha?`<p>Sua mochila ficou em: <b>${REGIOES[tinha.z].n}${nvT(tinha.z,tinha.nv)}</b>. Volte lá e siga a seta amarela. Se cair de novo com itens na mochila, a anterior se perde.</p>`:''}<div class="stk"><button class="btn" data-a="fechar">Levantar</button></div>`);
}
function nasceBorda(k){for(let t=0;t<40;t++){const a=rnd()*4|0,p=C*2+rnd()*(Z.m-C*4),bo=Math.max(C*1.6,C+BICHOS[k].r+4),q=a%2?bo:Z.m-bo,x=a<2?p:q,y=a<2?q:p;if(!bate(x,y,BICHOS[k].r,false))return nasce(k,x,y,true)}}
function solta(n){for(let i=0;i<n;i++)nasceBorda(rnd()<.28&&dia(S.clock)>1?'corredor':S.lvl>7&&rnd()<.3?'soldado':'lento')}

/* ---------- construção ---------- */
// organiza o baú: junta pilhas iguais e agrupa por tipo; armas e trajes mantêm o desgaste
const ORDEM=Object.keys(ITENS),grupo=id=>{const I=ITENS[id];return I.w?0:/^(flecha|municao)$/.test(id)?1:I.arm||I.bag?2:I.heal&&!I.food?3:I.food||I.water?4:/^sem/.test(id)?5:6};
function organiza(it){const L=[];for(const s of it){const I=ITENS[s.id];if(I.dur||I.bag||I.arm)L.push(s);else{let n=s.n;for(const o of L)if(o.id==s.id&&o.n<PILHA&&n){const q=Math.min(n,PILHA-o.n);o.n+=q;n-=q}if(n)L.push({...s,n})}}
  L.sort((a,b)=>grupo(a.id)-grupo(b.id)||ORDEM.indexOf(a.id)-ORDEM.indexOf(b.id)||b.n-a.n||(b.d||0)-(a.d||0));it.splice(0,it.length,...L)}
// guarda no baú aberto, e só nele, o que já existe ali: o jogador abre cada baú e memoriza o que tem dentro
// ferramentas, armas, trajes e a munição da arma equipada ficam com o jogador
const fica=id=>{const I=ITENS[id];return!!(I.dur||I.arm||I.bag||movel(id)||['w','w2'].some(k=>S.eq[k]&&ITENS[S.eq[k].id].amo==id))};
const paraG=()=>[...new Set(S.bag.map(s=>s.id))].filter(id=>!fica(id)&&bau.it.some(s=>s.id==id));
const botaoG=()=>{const n=paraG().length;return`<button class="btn" id="bGuarda" data-a="guardatudo" ${n?'':'disabled'}>Guardar neste baú${n?` (${n})`:''}</button>`};
function guardaTudo(){if(panel!='bau')return;let q=0,sobra=0;
  for(const id of paraG()){const n=tem(id),r=poe(bau.it,capB(bau),id,n);tira(id,n-r);q+=n-r;if(r)sobra++}
  if(q)toca('caixa');save();aviso(q?`${q} ${q>1?'itens guardados':'item guardado'}${sobra?'. O resto não coube.':''}`:'Este baú está cheio');painel('bau')}
// melhorar o baú comum no lugar: desconta a madeira do antigo e aceita material da mochila ou do próprio baú
const MELHORA={...OBRAS.baug.c,madeira:OBRAS.baug.c.madeira-OBRAS.bau.c.madeira},temB=id=>tem(id)+bau.it.reduce((a,s)=>a+(s.id==id?s.n:0),0);
const podeMel=()=>S.lvl>=OBRAS.baug.l&&Object.keys(MELHORA).every(k=>temB(k)>=MELHORA[k]);
const melhoraUI=()=>`<div class="row" style="margin-top:10px"><div class="ic"><svg viewBox="0 0 24 24">${OBRAS.baug.s}</svg></div><div>Melhorar para baú grande<small>Passa de 20 para 40 espaços, com os itens dentro. Vale o material da mochila e deste baú.</small><div class="ing">${Object.keys(MELHORA).map(k=>`<span class="${temB(k)<MELHORA[k]?'no':''}"><svg viewBox="0 0 24 24" aria-hidden="true">${ITENS[k].s}</svg>${ITENS[k].n} <b>${temB(k)}/${MELHORA[k]}</b></span>`).join('')}</div></div><button class="btn" data-a="melhorabau" ${podeMel()?'':'disabled'}>${S.lvl<OBRAS.baug.l?'Nível '+OBRAS.baug.l:'Melhorar'}</button></div>`;
function melhoraBau(){if(bau.t!='bau'||!podeMel())return;for(const k in MELHORA){const n=Math.min(MELHORA[k],tem(k));let r=MELHORA[k]-n;tira(k,n);for(let i=bau.it.length-1;i>=0&&r>0;i--){const s=bau.it[i];if(s.id==k){const q=Math.min(r,s.n);s.n-=q;r-=q;if(!s.n)bau.it.splice(i,1)}}}
  bau.t='baug';bau.hp=OBRAS.baug.hp;conta('b_baug');xp(3);toca('constroi');save();aviso('Baú melhorado: agora são 40 espaços');painel('bau')}
// guarda na mochila uma construção pronta, sem perder nada do que está nela
const movel=t=>MOVEL.includes(t);
function guardaObra(k,ja){const s=S.base.st[k];if(!s)return;const O=OBRAS[s.t],av=t=>{aviso(t)};if(!movel(s.t))return av(O.n+' não dá para guardar. Use Demolir.');
  if(s.it?.length)return av('Esvazie o baú antes');if(FOGO[s.t]){fornoAnda(s);if(s.f&&(s.f.L.length||prontoF(s)))return av(`Recolha tudo ${FOGO[s.t].do} antes`)}if(s.p)return av('Colha a horta antes de guardar');
  if(!ehBau(s.t)){if(horda||naHorda())return av('Espere a horda acabar para guardar');if(s.hp<O.hp-.5)return av(O.n+' danificada. Conserte antes de guardar.'.replace('danificada',/^(Forno|Coletor)/.test(O.n)?'danificado':'danificada'))}
  const agua=s.t=='coletor'?aguaC(s):0,v=structuredClone(S.bag);if(agua&&poe(S.bag,cap(),'agua',agua)||poe(S.bag,cap(),s.t,1)){S.bag=v;return av('Mochila cheia')}
  if(agua)conta('g_agua',agua);ultG[s.t]=s.r||0;delete S.base.st[k];toca('caixa');save();if(!ja)av(`${O.n} na mochila${agua?', com a água que estava pronta':''}. Toque no item para colocar em outro lugar.`);return true}
const ondeSt=s=>Object.keys(S.base.st).find(k=>S.base.st[k]===s);
// quem tem a construção guardada usa ela em vez de gastar material
const custoO=t=>movel(t)&&tem(t)?{[t]:1}:OBRAS[t].c;
// parede pronta vira parede com janela no lugar, pagando só a diferença
const custoT=t=>{const c={},b=OBRAS[OBRAS[t].troca].c;for(const k in OBRAS[t].c){const q=OBRAS[t].c[k]-(b[k]||0);if(q>0)c[k]=q}return c},ehPorta=t=>t=='porta'||t=='portaf',ehPar=t=>/^(parede|muro|janela)/.test(t||'');
// girar antes de colocar: o que tem frente aparece "fantasma" no chão até você confirmar
const giravel=t=>['bau','baug','coletor','forno','radio',...Object.keys(MESAS)].includes(t),ultG={};
let gir=0,fant=null,obraA=null;// gir: quartos de volta; fant: espaço escolhido com um toque
function impede(t,cx,cy){const k=key(cx,cy),B=S.base,O=OBRAS[t];if(hyp(cx*C+24-S.x,cy*C+24-S.y)>C*6)return'Longe demais. Chegue mais perto.';
  if(cx<1||cy<1||cx>=Z.sz-1||cy>=Z.sz-1||Z.agua.has(k)||(O.floor?B.fl[k]:B.st[k]))return'Esse espaço está ocupado';
  if(Z.nodes.some(n=>vivo(n)&&COISAS[n.k].r&&hyp(n.x-cx*C-24,n.y-cy*C-24)<COISAS[n.k].r+20))return'Tem algo no caminho';
  if(!O.floor&&!O.soft&&!ehPorta(t)&&Math.abs(cx*C+24-S.x)<39&&Math.abs(cy*C+24-S.y)<39)return'Você está em cima desse espaço'}
// sem toque, o fantasma acompanha o jogador, no espaço livre mais perto da frente dele
function lugarF(){if(!obra||!giravel(obra)||Z?.id!='abrigo')return null;let c=fant;
  if(!c){const fx=S.x+face.x*76,fy=S.y+face.y*76,cx=cel(fx),cy=cel(fy);let m=1e9;c=[cx,cy];for(let y=cy-2;y<=cy+2;y++)for(let x=cx-2;x<=cx+2;x++){const d=hyp(x*C+24-fx,y*C+24-fy);if(d<m&&!impede(obra,x,y)){m=d;c=[x,y]}}}
  return{x:c[0],y:c[1],t:obra,r:gir,ok:!impede(obra,...c)&&pode(custoO(obra))}}
const giraO=()=>{if(!obra||!giravel(obra))return;gir=(gir+1)%4;ultG[obra]=gir;toca('clique',{min:.06})},poeO=()=>{const f=lugarF();if(f)constroi(f.x,f.y)};
function tocaObra(cx,cy){if(!giravel(obra))return constroi(cx,cy);if(fant&&fant[0]==cx&&fant[1]==cy)return constroi(cx,cy);fant=[cx,cy];const m=impede(obra,cx,cy);if(m)aviso(m)}
// espaço marcado no chão e seta apontando para a frente do objeto
function marcaF(g,P,f){const q=(a,b)=>P(f.x*C+24+a,f.y*C+24+b),c=f.ok?'#8fd04a':'#ff4a2a',v=[[-23,-23],[23,-23],[23,23],[-23,23]].map(p=>q(...p)),[dx,dy]=[[0,1],[1,0],[0,-1],[-1,0]][f.r],s=[[dx*50,dy*50],[dx*33-dy*12,dy*33+dx*12],[dx*33+dy*12,dy*33-dx*12]].map(p=>q(...p)),d=L=>'M'+L.map(p=>p.join(' ')).join('L')+'z';
  ph(g,d(v),c+'44');ln(g,d(v),c,2.500);ln(g,d(s),'#34160f',5);ph(g,d(s),c)}
function constroi(cx,cy){
  const k=key(cx,cy),B=S.base;if(hyp(cx*C+24-S.x,cy*C+24-S.y)>C*6)return aviso('Longe demais. Chegue mais perto.');
  if(obra=='guardar'){guardaObra(k);return obraTxt()}
  if(obra=='demolir'){const s=B.st[k],t=s?s.t:B.fl[k]?'piso':null;if(!t)return;if(s?.it?.length)return aviso('Esvazie o baú antes');if(s?.f&&(s.f.L.length||prontoF(s)))return aviso(`Recolha tudo ${FOGO[s.t].do} antes`);s?delete B.st[k]:delete B.fl[k];for(const c in OBRAS[t].c){const q=OBRAS[t].c[c]>>1;if(q)poe(S.bag,cap(),c,q)}toca('quebra');return obraTxt()}
  const O=OBRAS[obra],v=B.st[k];
  if(O.troca&&v?.t==O.troca){const c=custoT(obra);if(!pode(c))return aviso('Falta material');for(const i in c)tira(i,c[i]);v.hp=Math.max(1,Math.round(O.hp*v.hp/OBRAS[v.t].hp));v.t=obra;toca(obra=='janelam'?'pedra_obra':'constroi');lasca(cx*C+24,cy*C+30,'#dda566');save();return obraTxt()}
  {const m=impede(obra,cx,cy);if(m)return aviso(m)}
  const cu=custoO(obra),mud=!!cu[obra];if(!pode(cu))return aviso('Falta material');if(!O.floor&&B.cai)delete B.cai[k];
  for(const c in cu)tira(c,cu[c]);
  if(O.floor)B.fl[k]=1;else B.st[k]={t:obra,hp:O.hp,c:Math.round(S.clock),...(ehBau(obra)?{it:[]}:{}),...(giravel(obra)&&gir?{r:gir}:{})};fant=null;
  for(const n of Z.nodes)if(vivo(n)&&!COISAS[n.k].r&&cel(n.x)==cx&&cel(n.y)==cy)Z.gone[n.i]=S.clock+1e9;
  if(!mud){conta('b_'+obra);if(obra=='janela')conta('b_parede');xp(3)}toca(/muro|forno|janelam/.test(obra)?'pedra_obra':'constroi');lasca(cx*C+24,cy*C+30,'#dda566');if(mud&&!tem(obra)){obra=null;save()}obraTxt();
}
// ingredientes com miniatura; fica vermelho só o que falta
const custoI=c=>`<div class="ing">${Object.keys(c).map(k=>`<span class="${tem(k)<c[k]?'no':''}"><svg viewBox="0 0 24 24" aria-hidden="true">${ITENS[k].s}</svg>${ITENS[k].n} <b>${tem(k)}/${c[k]}</b></span>`).join('')}</div>`;
const custo=c=>Object.keys(c).map(k=>`${ITENS[k].n} ${tem(k)}/${c[k]}`).join(', ');
function obraTxt(){if(obra!=obraA){obraA=obra;fant=null;gir=ultG[obra]||0}const gv=giravel(obra);$('bGira').hidden=$('bPoe').hidden=!gv;$('build').hidden=!obra;$('acts').hidden=!!obra;if(!obra)return;$('btxt').textContent=obra=='guardar'?'Toque no que quer guardar na mochila: baú, fogueira, coletor, horta, forno ou mesa. Nada se perde.':obra=='demolir'?'Toque numa construção para demolir. Você recupera metade do material.':`${OBRAS[obra].n}: ${gv?'toque no chão para escolher o lugar. A seta mostra a frente.'+(ultP=='mouse'?' Botão direito gira.':''):'toque onde quer colocar.'} ${custo(custoO(obra))}${OBRAS[obra].troca?`. Ou toque ${{janela:'numa parede pronta',janelam:'num muro pronto',portaf:'numa porta pronta'}[obra]} para trocar: ${custo(custoT(obra))}`:''}`;$('bDem').hidden=gv||obra=='demolir';$('bGua').hidden=gv||obra=='guardar'}

/* ---------- laço ---------- */
function passo(dt){
  T+=dt;for(let i=0;i<agenda.length;i++)if(agenda[i].t<=T)agenda.splice(i--,1)[0].f();const antes=noite();S.clock+=dt;cd-=dt;swing=Math.max(0,swing-dt*4.500);hurtT-=dt;shake=Math.max(0,shake-dt);
  S.food=Math.max(0,S.food-dt*.13);S.water=Math.max(0,S.water-dt*.17);
  if(!S.food||!S.water){S.hp-=dt*.8;if(S.hp<=0)return morre(S.water?'Você ficou sem comer por tempo demais.':'Você ficou sem beber por tempo demais.')}else if(S.food>50&&S.water>50)S.hp=Math.min(100,S.hp+dt*.5);
  for(const[k,n,f]of[['food','fome','Fome'],['water','sede','Sede']]){const v=S[k],q=v<=0?2:v<25?1:0;if(q>(alerta[k]||0))aviso(q==2?`Você está perdendo vida de ${n}! Toque na barra ${f}.`:`${f} baixa. Toque na barra ${f} para ${k=='food'?'comer':'beber'}.`);alerta[k]=q}
  let mx=0,my=0;
  if(keys.esq||keys.arrowleft)mx--;if(keys.dir||keys.arrowright)mx++;if(keys.cima||keys.arrowup)my--;if(keys.baixo||keys.arrowdown)my++;
  if(joy&&joy.on){mx=joy.dx;my=joy.dy}
  if(mx||my){auto=false;bAutoUI()}else if(auto)[mx,my]=guia(dt);
  const l=hyp(mx,my);if(l>1){mx/=l;my/=l}
  if(l>.12){destrava();move(S,mx*172*dt,my*172*dt,14,true);if(cd<.1||!swing)vira(mx,my);walk+=dt*10*Math.min(1,l)}else walk=0;
  if(hold.atk)atacar();if(hold.use)usar();
  const N=noite(),lua=temEv('lua');evPasso(dt);
  if(Z.id=='abrigo'){
    if(N&&!antes){const d=dia(S.clock);if(d%HORDA==0&&S.hordaDia!=d){S.hordaDia=d;comecaHorda(d)}else aviso('Anoiteceu. Fique perto do fogo.')}
    if(N&&!horda&&!ondas&&en.filter(e=>e.caca).length<Math.min(6,1+dia(S.clock))+(lua?3:0)&&rnd()<dt*(lua?.1:.06))solta(1);
    if(!N&&antes&&!(ondas&&!ondas.L.length&&en.filter(e=>e.hd).length<=3))aviso(proxH()==dia(S.clock)?'Amanheceu. A horda ataca hoje à noite!':'Amanheceu');
    if(ondas)passaHorda(dt,N);
    if(!N&&!horda)for(let i=en.length-1;i>=0;i--)if(en[i].caca&&rnd()<dt*.15){lasca(en[i].x,en[i].y-10,'#d9c39a',10);en.splice(i,1)}
    if(horda&&!en.some(e=>e.caca)){horda=0;conta('vitoria');save();open('fim','O rádio respondeu!',`<p>“Aqui é o posto do Planalto. Recebemos seu sinal. Há outros sobreviventes, mas os locais mais perigosos precisam ser limpos. Contamos com você.”</p><p>Você venceu a horda no dia ${dia(S.clock)}. Novas missões foram liberadas.</p><div class="stk"><button class="btn" data-a="fechar">Continuar</button></div>`);window.SOM?.fala('radio')}
    for(const i in S.base.gone)if(S.clock-S.base.gone[i]>600){const n=Z.nodes.find(n=>n.i==i);if(!n||(hyp(n.x-S.x,n.y-S.y)>120&&!S.base.st[key(cel(n.x),cel(n.y))]&&!S.base.fl[key(cel(n.x),cel(n.y))])){delete S.base.gone[i];if(n)n.hp=COISAS[n.k].hp}}
  }
  for(const e of[...en])if(en.includes(e)){bicho(e,dt,N);if(panel=='fim')return}
  for(let i=shots.length-1;i>=0;i--){const s=shots[i];s.x+=s.vx*dt;s.y+=s.vy*dt;s.l-=dt;const e=en.find(e=>hyp(e.x-s.x,e.y-14-s.y)<BICHOS[e.k].r+9);if(e){fere(e,s.d);shots.splice(i,1)}else if(s.l<0||Z.ruina.has(key(cel(s.x),cel(s.y))))shots.splice(i,1)}
  for(let i=fx.length-1;i>=0;i--){const f=fx[i];f.l-=dt;if(f.t!=null)f.y-=34*dt;else{f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=420*dt}if(f.l<0)fx.splice(i,1)}
  for(const n of Z.nodes){if(n.sh>0)n.sh-=dt;if(n.q0&&!n.qb&&performance.now()-n.q0>=QUEDA_T)baqueArvore(n);if(n.r0&&!n.rb&&!vivo(n)&&performance.now()>=n.r0)estouraPedra(n);if(n.rac&&vivo(n)&&n.hp>=COISAS[n.k].hp)n.rac=0}
  cam.x+=(S.x-cam.x)*Math.min(1,dt*8);cam.y+=(S.y-cam.y)*Math.min(1,dt*8);
  if((saveT+=dt)>15)save();
}
const alerta={};
const noite=()=>S.clock%DIA>NOITE;
function guia(dt){
  if(autoT&&(!vivo(autoT.n)||(autoT.t-=dt)<0)){if(vivo(autoT.n))bad.add(autoT.n.i);autoT=null}
  if(!autoT){let b=null,bd=700;for(const n of Z.nodes){const D=COISAS[n.k];if(D.deco||D.esp||!vivo(n)||bad.has(n.i))continue;if(D.tool&&!temT(D.tool))continue;const d=hyp(n.x-S.x,n.y-S.y);if(d<bd){bd=d;b=n}}
    if(!b){auto=false;bAutoUI();bad.clear();aviso('Nada para coletar por perto');return[0,0]}autoT={n:b,t:bd/110+5}}
  if(en.some(e=>e.ag&&hyp(e.x-S.x,e.y-S.y)<130)){auto=false;bAutoUI();aviso('Cuidado! Coleta interrompida.');return[0,0]}
  const n=autoT.n,dx=n.x-S.x,dy=n.y-S.y,d=hyp(dx,dy);if(d-COISAS[n.k].r<32){if(cd<=0)coleta(n);return[0,0]}return[dx/d,dy/d];
}
// construção derrubada pelos infectados: fica anotada para o conserto poder reerguer
const caiu=(k,t)=>{const r=S.base.st[k]?.r;if(r)(S.base.cr=S.base.cr||{})[k]=r;else delete S.base.cr?.[k];delete S.base.st[k];(S.base.cai=S.base.cai||{})[k]=t};
// infectado batendo numa construção
function baque(e,h,f=1){const B=BICHOS[e.k];h.hp-=B.dmg*(1+(e.dm-1)*.5)*f;toca('parede',{x:e.x,y:e.y,min:.12});for(const k in S.base.st)if(S.base.st[k]===h){const[x,y]=k.split(',');lasca(x*C+24,y*C+20,'#dda566',4);if(h.hp<=0){caiu(k,h.t);aviso(OBRAS[h.t].n+(/^(mur|janelam|forn|bau|cole|radi)/.test(h.t)?' destruído!':h.t=='espinhos'?' destruídas!':' destruída!'));if(ehBau(h.t)&&h.it.length)S.grave={z:'abrigo',x:x*C+24,y:y*C+24,it:[...h.it,...(S.grave?.z=='abrigo'?S.grave.it:[])]}}}}
/* ================= história, forno, mesas, oficina e vale (os dados estão em historia.js) ================= */
const nvT=(id,nv)=>id!='vale'&&nv>1?' nível '+nv:'';
const temTudo=id=>{let q=tem(id);const c=L=>{for(const s of L||[])if(s.id==id)q+=s.n};for(const k in S.base.st)c(S.base.st[k].it);c(S.grave?.it);return q};
// item da história nunca se perde por mochila cheia
function ganhaCerto(id,n=1){const r=poe(S.bag,cap(),id,n);if(r)S.bag.push({id,n:r});conta('g_'+id,n);texto(S.x,S.y-50,`+${n} ${ITENS[id].n}`)}

// ---------- forno com tempo: L = fila de fornadas, t = início da primeira, p = o que está pronto ----------
let fornoS=null,mesaS=null;const recF=id=>RECEITAS.find(r=>FOGO[r.st]&&r.id==id),prontoF=s=>Object.values(s.f?.p||{}).reduce((a,b)=>a+b,0);
function fornoAnda(s){const f=s.f;if(!f?.L.length)return;while(f.L.length&&S.clock-f.t>=TEMPO_FORNO[f.L[0]]){const id=f.L.shift();f.t+=TEMPO_FORNO[id];f.p[id]=(f.p[id]||0)+(recF(id).q||1);if(!f.L.length&&Z?.id=='abrigo'){aviso(FOGO[s.t].fim);toca('cria')}}}
const faltaF=f=>Math.max(1,Math.ceil(f.L.reduce((a,id)=>a+TEMPO_FORNO[id],0)-(S.clock-f.t)));
// fornada atual: quanto já andou (0 a 1) e quantos segundos faltam
const atualF=f=>{const d=TEMPO_FORNO[f.L[0]],q=clamp(S.clock-f.t,0,d);return{id:f.L[0],k:q/d,s:Math.max(1,Math.ceil(d-q))}},tempoF=s=>s<60?`${s} s`:`${Math.floor(s/60)} min${s%60?` ${s%60} s`:''}`;
function filaF(f,F){if(!f.L.length)return`<p style="font-weight:500">${F.livre}</p>`;const a=atualF(f),I=ITENS[a.id],tot=f.L.reduce((q,id)=>q+TEMPO_FORNO[id],0),fal=faltaF(f),n={},barra=(k,t)=>`<div class="fb" role="progressbar" aria-label="${t}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(k*100)}"><i style="width:${(k*100).toFixed(1)}%"></i></div>`;for(const id of f.L.slice(1))n[id]=(n[id]||0)+1;
  return`<h3>No fogo</h3><div class="row"><div class="ic"><svg viewBox="0 0 24 24" aria-hidden="true">${I.s}</svg></div><div style="flex:1"><div class="fl"><span>${I.n}${recF(a.id).q?` (${recF(a.id).q})`:''}</span><b id="foS">${tempoF(a.s)}</b></div>${barra(a.k,I.n)}</div></div>${f.L.length>1?`<p style="margin:10px 0 6px;font-weight:500">Na fila, ${f.L.length-1} de ${F.max-1}. Tudo pronto em <b id="foT">${tempoF(fal)}</b>.</p><div class="ing">${Object.keys(n).map(k=>`<span><svg viewBox="0 0 24 24" aria-hidden="true">${ITENS[k].s}</svg>${ITENS[k].n} <b>${n[k]}</b></span>`).join('')}</div>`:''}`}
// barra em cima do forno, para acompanhar enquanto joga
function barraF(g,x,y,f){const a=atualF(f),i=icone(a.id),t=tempoF(a.s);rr(g,x-40,y-11,80,22,11,'#34160f');el(g,x-29,y,9.500,9.500,'#f6e6c6');if(i.complete&&i.naturalWidth)g.drawImage(i,x-36,y-7,14,14);rr(g,x-16,y+3,50,5,2.500,'#7a4a34');const w=50*a.k;if(w>1)rr(g,x-16,y+3,w,5,Math.min(2.500,w/2),'#ffc21f');g.save();g.fillStyle='#fff';g.font='800 11px "Nunito Sans",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,x+9,y-3);g.restore()}
// com o painel do forno aberto o resto do jogo espera, mas os fornos continuam
let fornoV='',dedo=false;for(const[t,v]of[['pointerdown',true],['pointerup',false],['pointercancel',false]])addEventListener(t,()=>{v?dedo=true:setTimeout(()=>dedo=false,60)},true);
const marcaFo=f=>f?f.L.length+'|'+Object.values(f.p).join():'';
function fornoAberto(dt){for(const k in S.base.st){const f=S.base.st[k].f;if(f?.L.length)f.t-=dt}const s=fornoS;if(!s?.f)return;fornoAnda(s);
  if(marcaFo(s.f)!=fornoV){if(dedo)return;const b=$('pbody'),y=b.scrollTop,q=document.activeElement?.dataset?.a;telaForno();b.scrollTop=y;if(q)b.querySelector(`[data-a="${q}"]`)?.focus({preventScroll:true});return}
  if(!s.f.L.length)return;const a=atualF(s.f),b=$('pbody').querySelector('.fb');if(!b)return;b.firstChild.style.width=(a.k*100).toFixed(1)+'%';b.setAttribute('aria-valuenow',Math.round(a.k*100));const pos=(i,t)=>{const o=$(i);if(o&&o.textContent!=t)o.textContent=t};pos('foS',tempoF(a.s));pos('foT',tempoF(faltaF(s.f)))}
// quantidade escolhida por receita: de 1 até o que o material e a fila permitem
let qtR={};const maxF=(r,livre)=>Math.min(livre,...Object.keys(r.c).map(k=>Math.floor(tem(k)/r.c[k]))),qtF=(i,m)=>Math.min(m,qtR[i]||1);
function mudaQt(i,d){const r=RECEITAS[i],s=fornoS;if(!s||!r)return;const m=maxF(r,FOGO[s.t].max-(s.f?.L.length||0));qtR[i]=d=='m'?m:clamp(qtF(i,m)+ +d,1,Math.max(1,m));const b=$('pbody'),y=b.scrollTop;telaForno();b.scrollTop=y;const o=b.querySelector(`[data-a="fq:${i}:${d}"]`);(o?.disabled?b.querySelector(`[data-a^="fun:${i}:"]`):o)?.focus({preventScroll:true})}
function telaForno(s){if(s&&s!=fornoS)qtR={};s=fornoS=s||fornoS;if(!s)return fecha();fornoAnda(s);fornoV=marcaFo(s.f);const f=s.f||{L:[],p:{}},pr=Object.keys(f.p).filter(k=>f.p[k]),F=FOGO[s.t],livre=F.max-f.L.length;
  open('forno',OBRAS[s.t].n,`${pr.length?`<h3>Pronto</h3><div class="ing">${pr.map(k=>`<span><svg viewBox="0 0 24 24" aria-hidden="true">${ITENS[k].s}</svg>${ITENS[k].n} <b>${f.p[k]}</b></span>`).join('')}</div><div class="stk" style="margin-top:8px"><button class="btn" data-a="frec">Recolher</button></div>`:''}
  ${filaF(f,F)}
  <p style="font-weight:500">${F.ele} trabalha enquanto você faz outras coisas, mesmo longe do abrigo. Com este painel aberto, ${F.so}: fome, sede e infectados esperam.</p>
  ${RECEITAS.map((r,i)=>{if(r.st!=s.t)return'';const m=maxF(r,livre),n=qtF(i,m),v=Math.max(1,n),N=ITENS[r.id].n,c={};for(const k in r.c)c[k]=r.c[k]*v;return`<div class="row"><div class="ic"><svg viewBox="0 0 24 24">${ITENS[r.id].s}</svg></div><div style="grid-column:2/-1">${N}${r.q?` (${r.q*v})`:''}<small>${s.t=='fogueira'?r.d+' ':''}${TEMPO_FORNO[r.id]} segundos${v>1?` cada, ${tempoF(TEMPO_FORNO[r.id]*v)} no total`:''}</small>${custoI(c)}</div><div class="qt"><button class="btn alt" data-a="fq:${i}:-1" aria-label="Diminuir ${N}" ${n>1?'':'disabled'}>−</button><output aria-live="polite">${n}</output><button class="btn alt" data-a="fq:${i}:1" aria-label="Aumentar ${N}" ${n<m?'':'disabled'}>+</button><button class="btn alt" data-a="fq:${i}:m" ${n<m?'':'disabled'}>Máximo</button><button class="btn" data-a="fun:${i}:${n}" ${n?'':'disabled'}>${F.verbo}</button></div></div>`}).join('')}`)}
function funde(i,n){const r=RECEITAS[i],s=fornoS;if(!s||r?.st!=s.t||!Object.values(S.base.st).includes(s))return;fornoAnda(s);const f=s.f=s.f||{t:0,L:[],p:{}};let q=0;
  for(;n>0&&pode(r.c)&&f.L.length<FOGO[s.t].max;n--){for(const k in r.c)tira(k,r.c[k]);if(!f.L.length)f.t=S.clock;f.L.push(r.id);q++}qtR={};if(q)aviso(`${ITENS[r.id].n}${q>1?` (${q})`:''} ${FOGO[s.t].no}`);toca('cria');save();telaForno()}
function recolheF(){const s=fornoS,p=s?.f?.p;if(!p)return;let cheio=false;for(const k in p){const g=p[k]-poe(S.bag,cap(),k,p[k]);if(!g){cheio=true;continue}if((p[k]-=g)>0)cheio=true;else delete p[k];const n=Math.ceil(g/(recF(k)?.q||1));conta('c_'+k,n);if(k=='carvao')conta('g_carvao',g);xp(6*n)}
  toca('pega');if(cheio)aviso(`Mochila cheia. O resto fica ${FOGO[s.t].no}.`);save();telaForno()}

// ---------- mesa de reciclagem ----------
let recI=-1;const recDe=id=>RECEITAS.find(r=>r.id==id);
const daRec=s=>{const I=ITENS[s.id];return!!((I.dur||I.arm||I.bag)&&recDe(s.id))};
function sobraRec(s){const r=recDe(s.id),I=ITENS[s.id],f=.5*(I.dur?.4+.6*Math.min(1,(s.d??I.dur)/I.dur):1),o={};let m=null;for(const k in r.c){const q=Math.floor(r.c[k]*f/(r.q||1));if(q)o[k]=q;if(!m||r.c[k]>r.c[m])m=k}if(!Object.keys(o).length&&r.c[m]>1)o[m]=1;return o}
function telaRec(){const L=S.bag.map((s,i)=>[s,i]).filter(([s])=>daRec(s));open('recicla','Mesa de reciclagem',`<p style="font-weight:500">Desmonte o que está na mochila e recupere até metade do material. Quanto mais gasta a arma, menos ela devolve. O que você está usando não aparece aqui.</p>${L.length?L.map(([s,i])=>{const I=ITENS[s.id],o=sobraRec(s);return`<div class="row"><div class="ic"><svg viewBox="0 0 24 24">${I.s}</svg></div><div>${I.n}<small>${I.dur?`${Math.round(s.d/I.dur*100)}% de uso restante. `:''}Devolve:</small><div class="ing">${Object.keys(o).map(k=>`<span><svg viewBox="0 0 24 24" aria-hidden="true">${ITENS[k].s}</svg>${ITENS[k].n} <b>${o[k]}</b></span>`).join('')||'<span>Nada</span>'}</div></div><button class="btn ${recI==i?'red':''}" data-a="rec:${i}">${recI==i?'Confirmar':'Desmontar'}</button></div>`}).join(''):'<p style="font-weight:500">Nenhuma arma, ferramenta ou traje na mochila.</p>'}`)}
function recicla(i){const s=S.bag[i];if(!s||!daRec(s))return;if(recI!=i){recI=i;return telaRec()}recI=-1;const o=sobraRec(s),v=structuredClone(S.bag);S.bag.splice(i,1);for(const k in o)if(poe(S.bag,cap(),k,o[k])){S.bag=v;aviso('Mochila cheia');return telaRec()}conta('reciclou');toca('quebra');aviso('Desmontado: '+ITENS[s.id].n);save();telaRec()}

// ---------- oficina e moto ----------
const instal=k=>S.ct['mi_'+k]||0,motoPronta=()=>!!S.ct.moto;
function motoSVG(){const q=k=>instal(k)>=MOTO[k].q,c=(k,a)=>q(k)?a:'#34160f33',o=.9,ro=n=>instal('roda')>=n?'#24282b':'#34160f33';
  return`<svg viewBox="0 0 120 66" style="width:min(100%,340px);display:block;margin:4px auto 10px" role="img" aria-label="Moto: ${S.ct.mi_total||0} de ${MOTO_T} peças"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="24" cy="46" r="14" stroke="${ro(1)}" stroke-width="6"/><circle cx="96" cy="46" r="14" stroke="${ro(2)}" stroke-width="6"/><path d="M24 46L44 24 74 22 96 46M44 24L54 46H72L74 22M74 22L70 10H62" stroke="${c('chassi','#5f6b74')}" stroke-width="4.500"/><path d="M26 43L56 45M26 50L56 50" stroke="${c('corrente','#93a0a9')}" stroke-width="2.500" stroke-dasharray="3 3"/></g><rect x="50" y="32" width="20" height="17" rx="3" fill="${c('motor','#8a5a35')}"/><path d="M46 23c4-10 22-11 28-3l-2 7H48z" fill="${c('tanque','#c23a24')}"/><path d="M26 20h20l2 6H30z" fill="${c('chassi','#34160f')}"/><path d="M76 13c9-2 11 11 1 11z" fill="${c('bateria','#ffc21f')}"/></svg>`}
function telaOficina(){const ab=S.ct.abriu_moto,L=ab?S.ct.moto?`<h3>Moto pronta</h3>${motoSVG()}<p style="font-weight:500">Abra o Mapa e escolha o Vale das Antenas. Cada viagem gasta 1 galão de gasolina, já com a volta. Você tem ${tem('gasolina')} na mochila.</p><div class="stk"><button class="btn" data-a="p:map">Abrir Mapa</button></div>`
   :`<h3>Moto: ${S.ct.mi_total||0} de ${MOTO_T} peças</h3>${motoSVG()}${Object.keys(MOTO).map(k=>{const M=MOTO[k],I=ITENS['pm_'+k],n=instal(k),ok=n>=M.q,t=tem('pm_'+k);let b=ok?'<b>Instalada</b>':t?`<button class="btn" data-a="mi:${k}">Instalar</button>`:'<span></span>',c='';if(k=='chassi'&&!ok&&!t){const r=recDe('pm_chassi');c=custoI(r.c);b=`<button class="btn" data-a="mchassi" ${pode(r.c)?'':'disabled'}>Criar</button>`}
     const g=!ok&&!t&&temTudo('pm_'+k)?' Você tem uma guardada num baú.':'';return`<div class="row"><div class="ic"><svg viewBox="0 0 24 24">${I.s}</svg></div><div>${I.n}${M.q>1?` (${n}/${M.q})`:''}<small>${ok?'No lugar.':M.d+g}</small>${c}</div>${b}</div>`}).join('')}`
   :tem('planta_moto')?`<p>Você tem a <b>planta da moto</b> na mochila. Estenda o papel na bancada para ver o que falta.</p><div class="stk"><button class="btn" data-a="mabre">Abrir a planta</button></div>`
   :`<p style="font-weight:500">A bancada está pronta, mas falta uma planta para saber o que montar.${temTudo('planta_moto')?' Você tem uma guardada num baú.':' Os infectados mais fortes costumam guardar o que um dia protegeram.'}</p>`;open('oficina','Oficina',L)}
function abrePlanta(){if(!tem('planta_moto'))return;tira('planta_moto',1);conta('abriu_moto');toca('missao');save();telaOficina()}
function criaChassi(){const r=recDe('pm_chassi');if(!pode(r.c)||instal('chassi')||temTudo('pm_chassi'))return;for(const k in r.c)tira(k,r.c[k]);ganhaCerto('pm_chassi');xp(40);toca('cria');save();telaOficina()}
function instala(k){if(!MOTO[k]||!tem('pm_'+k)||instal(k)>=MOTO[k].q)return;tira('pm_'+k,1);conta('mi_'+k);if((S.ct.mi_total||0)+1>=MOTO_T)conta('moto');conta('mi_total');xp(30);toca('cria');if(S.ct.moto){aviso('A moto está pronta!');toca('missao')}save();telaOficina()}
// uma peça aparece por sorte, e com certeza depois de algumas tentativas
function pecaMoto(o){if(!S.ct.abriu_moto||S.ct.moto)return;for(const k in MOTO){const M=MOTO[k];if(M.o!=o||M.z&&M.z!=Z.id||Z.nv<M.nv||instal(k)+temTudo('pm_'+k)>=M.q)continue;const c='mp_'+k,n=S.ct[c]=(S.ct[c]||0)+1;if(n>=M.g||rnd()<M.p){S.ct[c]=0;ganhaCerto('pm_'+k);aviso(`Peça da moto: ${ITENS['pm_'+k].n}!`);toca('missao');return}}}
function gasolinaDe(){if(S.ct.abriu_moto&&Z.nv>1&&rnd()<.22)ganha('gasolina',1)}
function plantaMoto(){if(S.ct.abriu_moto||temTudo('planta_moto'))return;ganhaCerto('planta_moto');aviso('O Colosso guardava uma planta!');toca('missao')}

// ---------- registros e diário ----------
const cap2=()=>!!S.ct.g_planta_moto,HTIT=['','O sinal','A estrada'];
const histOk=h=>h.q&&(h.q[0]=='dia'?dia(S.clock):S.ct[h.q[0]]||0)>=h.q[1];
const registroDe=(id,nv)=>HIST.find(h=>h.z==id&&h.nv<=nv&&!(S.hi||[]).includes(h.id));
function leReg(id){const h=HIST.find(h=>h.id==id);if(!h)return;S.hi=S.hi||[];if(!S.hi.includes(id)){S.hi.push(id);xp(15);toca('missao');save()}regA=id;$('toast').className='';const som=!!window.SOM;open('reg',h.t,`<div class="reg">${h.x.map(p=>`<p>${p}</p>`).join('')}</div><div class="stk">${som?'<button class="btn" data-a="ouve"></button><button class="btn" data-a="anda">Ouvir andando</button>':''}<button class="btn ${som?'alt':''}" data-a="fechar">Fechar</button><button class="btn alt" data-a="p:diario">Ver o Diário</button></div><p class="av"></p>`);if(som)SOM.fala(id);legenda()}
// legenda: destaca o parágrafo que está sendo falado, no painel ou embaixo da tela quando se ouve andando
let regA='',segue=false;function ouve(){if(SOM.falando())SOM.calaFala();else{if(S.mudo)aviso('O som do jogo está desligado. Ligue no Menu.');else if(!SOM.vol.vo)aviso('A narração está desligada. Aumente o volume dela no Menu.');SOM.fala(regA)}legenda()}
function legenda(){const f=window.SOM?.falando(),L=$('leg'),T=f&&FALAS[f.id];let i=-1;if(T&&f.t>=0)for(let j=1;j<T.length;j++)if(f.t>=T[j]-.15)i=j-1;
  if(panel=='reg'){const b=document.querySelector('[data-a=ouve]'),a=document.querySelector('[data-a=anda]'),on=f?.id==regA;if(b){const t=on?'Parar':'Ouvir de novo';if(b.textContent!=t)b.textContent=t;a.hidden=!on;b.classList.toggle('alt',!on)}const ps=document.querySelectorAll('.reg p');ps.forEach((p,j)=>{const c=on&&i>=0?j==i?'fala':'':'';if(p.className!=c){p.className=c;if(c)p.scrollIntoView({block:'nearest',behavior:'smooth'})}});$('pbody').querySelector('.reg')?.classList.toggle('ouve',on&&i>=0)}
  const h=f&&!panel&&i>=0&&(HIST.find(h=>h.id==f.id)?.x||[])[i];L.hidden=!h;if(h&&L.dataset.t!=f.id+i){L.dataset.t=f.id+i;L.innerHTML=h}}
function telaDiario(){const L=S.hi||[],tot=c=>HIST.filter(h=>h.c==c);open('diario','Diário',[1,2].map(c=>{if(c==2&&!cap2())return'<h3>Capítulo 2: ???</h3><p style="font-weight:500">Continue a história para liberar.</p>';const T=tot(c),n=T.filter(h=>L.includes(h.id)).length;
  return`<h3>Capítulo ${c}: ${HTIT[c]}<small>${n} de ${T.length} registros</small></h3><div class="stk">${T.filter(h=>L.includes(h.id)).map(h=>`<button class="btn alt" data-a="reg:${h.id}">${h.t}</button>`).join('')}</div>${T.filter(h=>h.z&&!L.includes(h.id)).map(h=>`<p class="falta">Há algo para achar em ${REGIOES[h.z].n}${nvT(h.z,h.nv)}.</p>`).join('')}`}).join('')+(S.ct.posto?'<p style="font-weight:500;margin-top:14px">A história continua numa próxima atualização.</p>':''))}
// abre sozinho o próximo registro, só quando está seguro
let histT=0;function historia(){if(!Z||panel||obra||horda||ondas||noite()||en.some(e=>e.ag)){histT=T;return}if(T-histT<1.6)return;const h=HIST.find(h=>!(S.hi||[]).includes(h.id)&&histOk(h));if(h)leReg(h.id)}
// jogo começado antes da história: acerta as missões e guarda no Diário o que já teria acontecido
function atualizaJogo(){if(!Array.isArray(S.hi))S.hi=[];if(S.mv)return 0;S.mv=2;S.m=MISSAO_NOVA[Math.min(S.m,MISSAO_NOVA.length-1)];let n=0;for(const h of HIST)if(histOk(h)&&!S.hi.includes(h.id)){S.hi.push(h.id);n++}return n}

// ---------- Vale das Antenas ----------
const GER=9010,POSTO=9020,ligado=n=>!!n.lig,noK=n=>ligado(n)?'geradorL':n.k;
function fixosVale(z){const no=(i,k,x,y)=>z.nodes.push({i,k,x:x*C,y:y*C,hp:1,v:0,s:1,sh:0});[0,4,2].forEach((p,j)=>{const[x,y,w,h]=z.piso[p];no(GER+j,'gerador',x+w/2,y+h/2)});for(const n of z.nodes)n.lig=(S.ct.ger||0)>>(n.i-GER)&1;no(POSTO,'posto',22.5,19.5);[[17.3,16.5],[28,16],[17,25.5],[28.500,25.5]].forEach(([x,y],j)=>no(9030+j,'antena',x,y));no(9040,'moto',z.sx/C+1.8,z.sy/C+.3)}
function poeRegistro(z,id,r){const h=registroDe(id,S.nz||1);if(!h)return;for(let t=0;t<200;t++){let x,y;const p=z.piso.length&&t<120&&z.piso[r()*z.piso.length|0];if(p){x=(p[0]+1.5+r()*(p[2]-3))*C;y=(p[1]+1.5+r()*(p[3]-3))*C}else{x=(2+r()*(z.sz-4))*C;y=(2+r()*(z.sz-4))*C}const c=key(cel(x),cel(y));
  if(z.agua.has(c)||z.ruina.has(c)||hyp(x-z.sx,y-z.sy)<480||z.nodes.some(n=>hyp(n.x-x,n.y-y)<COISAS[n.k].r+34))continue;z.nodes.push({i:9002,k:'registro',reg:h.id,x,y,hp:1,v:0,s:1,sh:0});return}}
function especial(n){cd=.5;auto=false;hold.use=false;bAutoUI();
  if(n.k=='registro'){Z.gone[n.i]=Math.round(S.clock);return leReg(n.reg)}
  if(n.k=='gerador'){if(ligado(n))return aviso('Este gerador já está ligado');n.lig=1;S.ct.ger=(S.ct.ger||0)|1<<(n.i-GER);conta('gerador');const q=S.ct.gerador;Z={...Z};toca('radio');toca('horda',{at:.5});shake=.5;for(let i=0;i<4+q*2;i++)nasceBorda(rnd()<.4?'corredor':rnd()<.4?'soldado':'lento');for(let i=0;i<q;i++)nasceBorda('cuspidor');if(q>2)nasceBorda('gigante');aviso(q<3?`Gerador ligado (${q} de 3). O barulho atraiu infectados!`:'Os três geradores estão ligados. A porta do posto abriu!');return save()}
  if(n.k=='posto'){if((S.ct.ger||0)!=7)return aviso(`A porta está sem energia. Geradores ligados: ${S.ct.gerador||0} de 3.`);if(!S.ct.posto){for(const[i,q]of[['titanio',10],['kevlar',10],['kit',3],['municao',40]])ganhaCerto(i,q);conta('posto')}return leReg('posto')}}
// o que a história marca no chão: registro por perto, gerador a ligar, porta do posto
function alvosH(){const L=[],r=Z.nodes.find(n=>n.k=='registro'&&vivo(n));if(r&&hyp(r.x-S.x,r.y-S.y)<560)L.push({x:r.x,y:r.y,n:'Registro',c:'#f6e6c6',h:.7});
  if(Z.id=='vale'&&!S.ct.posto){let b=null,bd=1e9;for(const n of Z.nodes)if(n.k=='gerador'&&!ligado(n)){const d=hyp(n.x-S.x,n.y-S.y);if(d<bd){bd=d;b=n}}b=b||Z.nodes.find(n=>n.k=='posto');if(b)L.push({x:b.x,y:b.y,n:b.k=='posto'?'Posto do Planalto':'Gerador',c:'#4fc3e8',h:b.k=='posto'?3.1:1.5})}return L}

// ---------- desenhos 2D ----------
// objetos girados em 2D: caixas [x,z,altura do chão,largura,fundo,altura,cor], com a frente em +z, vistas de cima e de frente
const mesaC=(c,p)=>[[-18,-9,0,5,5,28,p],[18,-9,0,5,5,28,p],[-18,9,0,5,5,28,p],[18,9,0,5,5,28,p],[0,0,8,36,18,3,p],[0,0,28,44,25,4,c]];
const CAIXAS={
 bau:[[0,0,0,40,26,17,'#7a4a24'],[0,0,17,40.500,26.500,3,'#4a2516'],[0,0,20,40,26,9,'#b87a3c'],[0,13.500,12,10,2,12,'#ffc21f']],
 baug:[[0,0,0,46,32,21,'#5f3818'],[0,0,21,46.500,32.500,3,'#3a2010'],[0,0,24,46,32,12,'#96602e'],...[-15,15].map(a=>[a,0,0,5,33,36.500,'#8b979f']),[0,17,14,12,2,14,'#ffc21f']],
 coletor:[...[-17,17].flatMap(a=>[-11,11].map(b=>[a,b,0,4,4,42,'#6a3b18'])),[0,0,0,22,22,24,'#8a5227'],[0,0,24,17,17,.5,'#4a2516'],[0,0,38,30,20,4,'#5fa6bb'],[0,0,42,46,32,4,'#7cc3d8']],
 radio:[[0,0,0,44,24,27,'#5f6b74'],[0,0,27,44,24,3,'#93a0a9'],[-7,12.500,6,19,1,15,'#24332a'],[14,12.500,15,7,1,7,'#ffc21f'],[14,12.500,5,7,1,7,'#c5ccd0'],[-12,-6,30,3,3,40,'#c5ccd0'],[-12,-6,56,15,2,3,'#c5ccd0']],
 marcenaria:[...mesaC('#b87a3c','#7a4a24'),[-5,3,32,26,6,1.500,'#c0cbd2'],[11,3,32,8,7,4,'#5a2f12'],[17,-6,32,8,8,8,'#93a0a9']],
 costura:[...mesaC('#c9925a','#7a4a24'),[-4,0,32,25,9,3,'#33383c'],[6,0,35,6,7,12,'#33383c'],[-4,0,45,25,7,6,'#33383c'],[-14,0,37,4,4,8,'#565e64'],[10.500,0,42,3,9,9,'#c0cbd2'],[18,0,32,6,18,6,'#d8402a']],
 armeiro:[...mesaC('#7d8a93','#3f484f'),[0,-12,32,42,2,20,'#5c666d'],[-9,-10.500,42,18,1.500,3,'#24282b'],[-6,3,32,24,4,4,'#24282b'],[9,3,32,8,4,6,'#5a3a22'],[16,-4,32,9,8,9,'#6d7a3a']],
 medica:[...mesaC('#efe8da','#9aa4aa'),[-7,-2,32,20,11,14,'#fffaf0'],[-7,4,34,4,1,10,'#d8301f'],[-7,4,37,10,1,4,'#d8301f'],[9,3,32,5,5,8,'#8a5227'],[16,-3,32,5,5,7,'#4f8f9a']],
 recicla:[[0,0,0,40,28,28,'#6f7c85'],[0,0,28,42,30,3,'#3f484f'],[0,0,31,26,18,5,'#7f8c95'],[0,0,36,34,24,6,'#93a0a9'],[0,0,42,28,18,.5,'#24282b'],[-8,14.500,9,13,1,13,'#8fd04a'],[11,14.500,5,10,1,6,'#24282b']],
 oficina:[...mesaC('#8a5a35','#4a2516').map(b=>[b[0],b[1]-7,...b.slice(2)]),[-20,-19,0,4,4,72,'#6a3b18'],[20,-19,0,4,4,72,'#6a3b18'],[0,-19,68,44,4,4,'#6a3b18'],[0,-19,40,38,2,22,'#5b3c25'],[-9,-17.500,44,2,1,14,'#aab4ba'],[0,-17.500,46,3,1,11,'#aab4ba'],[-8,-8,32,14,9,9,'#c23a24'],[9,-8,32,12,9,8,'#5f6b74'],[0,-13,62,8,8,5,'#ffd35a']]};
const MOTOC=[[-15,15,0,16,4,16,'#24282b'],[15,15,0,16,4,16,'#24282b'],[-15,15,5,6,5,6,'#8d7f76'],[15,15,5,6,5,6,'#8d7f76'],[0,15,6,16,6,10,'#5f6b74'],[4,15,17,14,8,7,'#c23a24'],[-9,15,18,15,7,4,'#34160f'],[11,15,25,2,18,2,'#3a4147']];
const TOM={},tomC=(c,f)=>TOM[c+f]||(TOM[c+f]='#'+[1,3,5].map(i=>{const v=parseInt(c.slice(i,i+2),16);return Math.round(f>1?v+(255-v)*(f-1):v*f).toString(16).padStart(2,'0')}).join(''));
function viradoD(g,x,y,s){const r=s.r;
  if(s.t=='forno'){ph(g,`M${x+3} ${y+46}V${y+6}Q${x+24} ${y-32} ${x+45} ${y+6}V${y+46}z`,'#827a74');ph(g,`M${x+3} ${y+20}V${y+6}Q${x+20} ${y-28} ${x+28} ${y-10}Q${x+12} ${y} ${x+12} ${y+20}z`,'#b5aca3');ln(g,`M${x+4} ${y+20}h40M${x+4} ${y+33}h40M${x+17} ${y+20}v13M${x+32} ${y+20}v13M${x+24} ${y+33}v13M${x+25} ${y+7}v13`,'#6b635e',1.800);
    if(r!=2){const d=r==1?1:-1,a=x+24+d*21.500;ph(g,`M${a} ${y+46}V${y+15}Q${a-d*9} ${y+20} ${a-d*10} ${y+34}V${y+46}z`,'#2a120c');ph(g,`M${a} ${y+46}V${y+33}Q${a-d*6} ${y+36} ${a-d*6} ${y+46}z`,'#ef6a24');ph(g,`M${a} ${y+46}V${y+39}l${-d*3} 7z`,'#ffd35a')}return}
  const B=(s.t=='oficina'&&motoPronta()?[...CAIXAS.oficina,...MOTOC]:CAIXAS[s.t]).map(([a,b,h,w,d,t,c])=>{const q=r&1;return{x:r==1?b:r==2?-a:-b,z:r==1?-a:r==2?-b:a,h,w:q?d:w,d:q?w:d,t,c}});
  // de trás para a frente; no mesmo lugar, de baixo para cima
  B.sort((a,b)=>a.h+a.t<=b.h+.01&&b.h+b.t>a.h?-1:b.h+b.t<=a.h+.01?1:(a.z+a.d/2)-(b.z+b.d/2));
  for(const b of B){const X0=x+24+b.x-b.w/2,Y0=y+33+(b.z+b.d/2)*.6-b.h-b.t,p=b.d*.6;g.fillStyle=tomC(b.c,1.16);g.fillRect(X0,Y0-p,b.w,p+.5);g.fillStyle=tomC(b.c,.88);g.fillRect(X0,Y0,b.w,b.t)}}
function mesaD(g,x,y,t){const M={marcenaria:['#b87a3c','#7a4a24'],costura:['#c9925a','#7a4a24'],armeiro:['#7d8a93','#3f484f'],medica:['#efe8da','#9aa4aa'],recicla:['#6f7c85','#3f484f'],oficina:['#8a5a35','#4a2516']}[t];
  g.fillStyle=M[1];g.fillRect(x+4,y+14,6,32);g.fillRect(x+38,y+14,6,32);g.fillRect(x+4,y+34,40,4);rr(g,x+1,y+4,46,14,3,M[0]);g.fillStyle='#ffffff33';g.fillRect(x+3,y+5,42,3);
  if(t=='marcenaria'){ph(g,`M${x+8} ${y+6}l22-13 4 6-22 12z`,'#c0cbd2');rr(g,x+29,y-12,9,8,3,'#5a2f12');rr(g,x+34,y-1,10,7,2,'#93a0a9')}
  else if(t=='costura'){ph(g,`M${x+10} ${y+6}v-16h24v7h-7v6h-4v-6h-6v9z`,'#33383c');el(g,x+37,y-6,4,4,'#c0cbd2');rr(g,x+36,y+1,9,6,2,'#d8402a')}
  else if(t=='armeiro'){ph(g,`M${x+7} ${y-4}h28v5H${x+22}l-2 6h-6l2-6H${x+7}z`,'#24282b');rr(g,x+36,y-6,8,11,1,'#6d7a3a')}
  else if(t=='medica'){rr(g,x+12,y-12,24,18,3,'#fffaf0');g.fillStyle='#d8301f';g.fillRect(x+22,y-10,4,14);g.fillRect(x+17,y-5,14,4)}
  else if(t=='recicla'){ph(g,`M${x+6} ${y-20}h36l-7 24H${x+13}z`,'#93a0a9');ph(g,`M${x+10} ${y-18}h28l-3 8H${x+13}z`,'#24282b');el(g,x+24,y+27,8,8,'#8fd04a');el(g,x+24,y+27,4,4,'#3f484f')}
  else{ln(g,`M${x+6} ${y+4}V${y-34}h36V${y+4}`,'#6a3b18',5);rr(g,x+12,y-10,22,15,3,'#5f6b74');rr(g,x+16,y-15,10,6,2,'#c0cbd2');el(g,x+38,y-26,4,4,'#ffd35a');if(motoPronta())g.drawImage(SP.moto.c,x-2,y+6,52,42)}}
function spritesH(){
  sprite('registro',34,30,g=>{el(g,18,26,13,4,'#34160f55');ph(g,'M5 8l20-4 5 18-20 5z','#8a5a35');ph(g,'M8 9l16-3 4 14-16 4z','#f6e6c6');ln(g,'M11 13l11-2M12 17l11-2','#8a5a35',1.500)});
  const ger=lig=>g=>{el(g,32,50,28,7,'#34160f55');rr(g,6,16,48,32,4,'#8f2f1e');rr(g,6,16,48,9,4,'#c23a24');for(let i=0;i<5;i++)ln(g,`M${12+i*5} 30v13`,'#34160f',2);rr(g,38,28,12,10,2,'#24282b');el(g,44,33,3.500,3.500,lig?'#8fd04a':'#5a2018');rr(g,46,4,5,14,2,'#5f6b74');if(lig)el(g,49,2,5,3,'#c9b7a099')};sprite('gerador',62,56,ger(0));sprite('geradorL',62,56,ger(1));
  sprite('antena',90,230,g=>{el(g,45,216,26,7,'#34160f55');ln(g,'M30 216L43 16M60 216L47 16','#5f6b74',5);for(let i=0;i<9;i++){const y=205-i*20,w=14-i*1.350;ln(g,`M${45-w} ${y}L${45+w-1} ${y-20}M${45+w} ${y}L${45-w+1} ${y-20}`,'#8b979f',2)}el(g,58,42,17,20,'#c0cbd2');el(g,61,44,12,15,'#93a0a9');ln(g,'M45 16V2','#c0cbd2',3);el(g,45,4,3.500,3.500,'#ff4a2a')});
  sprite('posto',200,190,g=>{el(g,104,176,92,12,'#34160f55');rr(g,16,62,168,112,3,'#a89c8e');g.fillStyle='#8d7f76';g.fillRect(16,140,168,34);rr(g,8,44,184,26,4,'#6d6259');rr(g,78,96,44,78,2,'#3f484f');rr(g,82,100,36,74,2,'#5f6b74');for(const x of[30,140]){rr(g,x,92,30,24,2,'#24282b');ln(g,`M${x+10} 92v24M${x+20} 92v24`,'#5f6b74',2)}ln(g,'M150 44V8M140 20h20','#c5ccd0',3);g.fillStyle='#f6e6c6';g.font='800 13px "Nunito Sans",sans-serif';g.textAlign='center';g.fillText('POSTO DO PLANALTO',100,62)});
  sprite('moto',74,60,g=>{el(g,38,53,32,5,'#34160f55');for(const x of[15,59]){el(g,x,41,12,12,'#24282b');el(g,x,41,7,7,'#8d7f76');el(g,x,41,2.500,2.500,'#24282b')}ln(g,'M15 41L28 26H46L59 41M46 26L42 14H36','#5f6b74',3.500);rr(g,29,28,15,13,3,'#8a5a35');ph(g,'M28 25c3-9 16-9 20-2l-2 6H29z','#c23a24');ph(g,'M14 21h15l2 6H17z','#34160f');el(g,50,20,4.500,4.500,'#ffd35a')})}
/* ---------- chefes: todo golpe avisa antes, com a área marcada no chão ---------- */
let avCh=0;
function chefe(e,dt,dx,dy,d){const M=CHEFES[e.k],B=BICHOS[e.k],col=e.k=='colosso',P={x:e.x,y:e.y};
  if(col&&!e.fu&&e.hp<e.max*.5){e.fu=1;e.at=null;e.cs=0;e.ps=1.2;aviso('O Colosso entrou em fúria!');toca('g_ruge',{...P,r:.8});shake=.6;
    for(let i=0;i<3;i++)for(let t=0;t<16;t++){const a=rnd()*6.283,x=e.x+Math.cos(a)*170,y=e.y+Math.sin(a)*170;if(!bate(x,y,16,false)&&hyp(x-S.x,y-S.y)>130){nasce('corredor',x,y,e.caca);en[en.length-1].ag=true;break}}}
  if(e.cs>0){e.cs-=dt;return true}
  const a=e.at;
  if(a){const G=M[a.k];a.t+=dt;if(a.k!='ped'&&a.t<a.d*.6){e.dx=a.dx;e.dy=a.dy}if(a.t<a.d)return true;
    if(a.k=='inv'){if(!a.foi){a.foi=1;toca('g_ruge',{...P,r:1.15})}
      const q=G.v*(e.fu?1.15:1)*dt,ox=e.x,oy=e.y,h=move(e,a.dx*q,a.dy*q,B.r,false);e.w+=dt*30;a.and=(a.and||0)+q;
      let fim=a.and>=a.alc;if(h&&h!==true){baque(e,h,.7);fim=true}else if(hyp(e.x-ox,e.y-oy)<q*.4)fim=true;
      if(fim&&a.and<a.alc){shake=.35;toca('pesado',P);lasca(e.x+a.dx*B.r,e.y+a.dy*B.r-10,'#d9c39a',14)}
      if(fim){e.at=null;e.cs=M.cansa*(e.fu?.8:1);e.ps=.7;texto(e.x,e.y-90,'Cansado!','#8fd04a')}
      if(!a.pg&&hyp(S.x-e.x,S.y-e.y)<B.r+20){a.pg=1;apanha(B.dmg*e.dm*G.f,e,1)}
      return true}
    e.at=null;e.ps=M.esp*(e.fu?.7:1)*(.8+rnd()*.4);if(a.k=='pan')e.cs=.6;if(M.acido)toca('agua',{x:a.x,y:a.y,r:.7});else{shake=.4;toca('p_gigante',{x:a.x,y:a.y});toca('pesado',{x:a.x,y:a.y,r:.7})}for(let i=0;i<10;i++){const g=i*.628;lasca(a.x+Math.cos(g)*a.r*.8,a.y+Math.sin(g)*a.r*.8,M.acido?'#9fd04a':'#d9a066',2)}
    if(Z.id=='abrigo')for(const k in{...S.base.st}){const[x,y]=k.split(',').map(Number),s=S.base.st[k];if(s&&hyp(x*C+24-a.x,y*C+24-a.y)<a.r)baque(e,s,.1)}
    if(hyp(S.x-a.x,S.y-a.y)<a.r)apanha(B.dmg*e.dm*G.f,e,1);
    return true}
  if((e.ps=(e.ps??1.1)-dt)>0)return false;
  const k=M.acido?d>95&&d<360?'ped':'':d<M.pan.raio*.72&&!(e.ug=='pan'&&d>B.r+20&&rnd()<.45)?'pan':M.ped&&d>170&&d<520&&rnd()<.5?'ped':d<M.inv.alc*.9?'inv':M.ped&&d<520?'ped':'';if(!k)return false;
  e.ug=k;const G=M[k],tm=G.av*(e.fu?.87:1)*(e.nv==1&&Z.id!='abrigo'?1.25:1),u=d||1;e.dx=dx/u;e.dy=dy/u;e.vx=e.vy=0;
  e.at={k,t:0,d:tm,dx:e.dx,dy:e.dy,x:k=='ped'?S.x:e.x,y:k=='ped'?S.y:e.y,ox:e.x,oy:e.y,r:G.raio,alc:G.alc};e.gp=(e.gp||0)+1;e.gd=k=='inv'?.6:tm*1.25;
  toca('g_ruge',{...P,r:M.acido?1.9:k=='ped'?1.3:k=='pan'?.9:1.05,min:.3});if(!avCh){avCh=1;aviso('Saia da área marcada!')}return true}
// área marcada no chão e a pedra no ar. Q leva o ponto do mundo para a tela
function marcaChefe(g,Q){for(const e of en){const a=e.at;if(!a||a.foi)continue;const f=clamp(a.t/a.d,0,1),forma=L=>{g.beginPath();L.forEach(([x,y],i)=>{const p=Q(x,y,0);i?g.lineTo(...p):g.moveTo(...p)});g.closePath()};
    let L,I;if(a.k=='inv'){const w=BICHOS[e.k].r+16,F=q=>[[e.x-a.dy*w,e.y+a.dx*w],[e.x+a.dy*w,e.y-a.dx*w],[e.x+a.dy*w+a.dx*q,e.y-a.dx*w+a.dy*q],[e.x-a.dy*w+a.dx*q,e.y+a.dx*w+a.dy*q]];L=F(a.alc);I=F(a.alc*f)}
    else{const F=q=>Array.from({length:32},(_,i)=>[a.x+Math.cos(i*.19635)*q,a.y+Math.sin(i*.19635)*q]);L=F(a.r);I=F(a.r*f)}
    g.save();forma(L);g.fillStyle='rgba(255,70,30,.22)';g.fill();g.lineJoin='round';g.lineWidth=5;g.strokeStyle='#34160f99';g.stroke();g.lineWidth=2.5;g.strokeStyle='#ffd34a';g.stroke();forma(I);g.fillStyle='rgba(255,80,30,.34)';g.fill();
    if(a.k=='ped'){const u=clamp((f-.35)/.65,0,1),x=a.ox+(a.x-a.ox)*u,y=a.oy+(a.y-a.oy)*u,[px,py]=Q(x,y,3+Math.sin(u*Math.PI)*3.2-3*u);g.translate(px,py);g.rotate(T*7);if(CHEFES[e.k].acido){el(g,0,0,12,10,'#34160f');el(g,0,0,10,8,'#8fc02e');el(g,-3,-3,4,3,'#dcf58a');g.restore();continue}ph(g,'M-19 3L-13-14 3-19 18-9 17 9 3 18-13 15z','#4d443f');ph(g,'M-13-14L3-19 18-9 5-3-8-2z','#9a8f86');ph(g,'M-13-14L-8-2-6 13-13 15-19 3z','#75695f')}
    g.restore()}}
const grande=k=>CHEFES[k]&&!CHEFES[k].acido;
function barraVida(g,e,x,y){const c=grande(e.k),w=c?92:40,h=c?10:7;rr(g,x-w/2,y-6,w,h,3,'#34160f');rr(g,x-w/2+1,y-5,(w-2)*Math.max(0,e.hp/e.max),h-2,2,e.cs>0?'#8fd04a':e.fu?'#ff2a5a':'#ff5a3a');if(c){g.font='800 13px "Nunito Sans",sans-serif';g.textAlign='center';g.lineWidth=4;g.lineJoin='round';g.strokeStyle='#34160f';const n=e.k=='colosso'?e.fu?'Colosso em fúria':'Colosso':'Gigante';g.strokeText(n,x,y-11);g.fillStyle='#fff';g.fillText(n,x,y-11);g.textAlign='start'}}
/* ---------- conserto do abrigo: gasta só a parte do material que falta ---------- */
const livreO=k=>{const[x,y]=k.split(',').map(Number),a=x*C+24,b=y*C+24;return!S.base.st[k]&&!Z.nodes.some(n=>vivo(n)&&!COISAS[n.k].deco&&Math.abs(n.x-a)<30&&Math.abs(n.y-b)<30)};
const gastas=()=>[...Object.values(S.base.st).filter(s=>s.hp<OBRAS[s.t].hp-.5),...Object.entries(S.base.cai||{}).filter(([k])=>livreO(k)).map(([k,t])=>({t,hp:0,k}))].sort((a,b)=>a.hp/OBRAS[a.t].hp-b.hp/OBRAS[b.t].hp);
function conta1(L,lim){const ac={},ok=[];for(const s of L){const O=OBRAS[s.t],f=1-s.hp/O.hp,n={...ac};for(const k in O.c)n[k]=(n[k]||0)+O.c[k]*f;if(lim&&!Object.keys(O.c).every(k=>Math.ceil(n[k]-1e-6)<=tem(k)))continue;Object.assign(ac,n);ok.push(s)}for(const k in ac)ac[k]=Math.max(1,Math.ceil(ac[k]-1e-6));return{c:ac,ok}}
function telaConserto(){const L=gastas(),t=conta1(L),p=conta1(L,1),n=p.ok.length;open('conserto','Consertar abrigo',L.length?`<p style="font-weight:500">${(c=>[L.length-c&&`${L.length-c} ${L.length-c==1?'danificada':'danificadas'}`,c&&`${c} ${c==1?'derrubada':'derrubadas'}`].filter(Boolean).join(' e '))(L.filter(s=>s.k).length)}. O conserto usa o material da sua mochila, só o que falta em cada construção, e reergue o que os infectados derrubaram.${L.some(s=>s.k)?' Se não quiser mais as derrubadas, toque em Esquecer.':''}</p><h3>Para consertar tudo</h3>${custoI(t.c)}<p style="font-weight:500;margin-top:12px">${naHorda()||horda?'Espere a horda acabar para consertar.':n==L.length?'Você tem todo o material.':n?`Com o que está na mochila, dá para consertar ${n}, começando pelas mais danificadas.`:'Pegue os materiais nos baús e volte aqui.'}</p><div class="stk"><button class="btn" data-a="conserta" ${n&&!naHorda()&&!horda?'':'disabled'}>${n&&n<L.length?`Consertar ${n}`:'Consertar tudo'}</button>${L.some(s=>s.k)?'<button class="btn alt" data-a="esquece">Esquecer derrubadas</button>':''}<button class="btn alt" data-a="p:build">Voltar</button></div>`:'<p>Tudo inteiro. Nenhuma construção precisa de conserto.</p><div class="stk"><button class="btn alt" data-a="p:build">Voltar</button></div>')}
function conserta(){if(Z.id!='abrigo'||naHorda()||horda)return;const p=conta1(gastas(),1);if(!p.ok.length)return;for(const k in p.c)tira(k,p.c[k]);let pre=0;for(const s of p.ok){if(s.k){const[x,y]=s.k.split(',').map(Number);if(!OBRAS[s.t].soft&&Math.abs(x*C+24-S.x)<39&&Math.abs(y*C+24-S.y)<39){pre=1}const O={t:s.t,hp:OBRAS[s.t].hp,c:Math.round(S.clock)};if(ehBau(s.t))O.it=[];if(s.t=='horta')O.p=null;if(S.base.cr?.[s.k]){O.r=S.base.cr[s.k];delete S.base.cr[s.k]}S.base.st[s.k]=O;delete S.base.cai[s.k]}else s.hp=OBRAS[s.t].hp}if(pre)destrava();conta('conserto');toca('cria');aviso(p.ok.length==1?'1 construção consertada':`${p.ok.length} construções consertadas`);save();painel('conserto')}
/* ---------- horda em ondas ---------- */
let ondas=null;
const naHorda=()=>!!ondas&&(ondas.L.length>0||en.some(e=>e.hd));
function comecaHorda(d){const H=tamHorda(d),q=Math.ceil(H.n/14),L=Array.from({length:q},(_,i)=>({n:Math.floor(H.n/q)+(i<H.n%q?1:0),k:[]}));
  for(let i=0;i<H.g;i++)L[q-1-i%q].k.push('gigante');ondas={L,q,i:0,t:0};proxOnda();if(q>1)aviso(`Noite de horda! São ${q} ondas. Proteja o abrigo.`);else aviso('Noite de horda! Proteja o abrigo.');toca('horda');shake=.5}
function proxOnda(){const o=ondas.L.shift(),a=en.length;ondas.i++;ondas.t=45;solta(o.n);o.k.forEach(nasceBorda);for(const e of en.slice(a))e.hd=1;return o}
function venceHorda(){ondas=null;conta('horda');xp(Math.round(xpMax()*.15));aviso('Você venceu a horda! Conserte o abrigo.');toca('missao');save()}
function passaHorda(dt,N){const r=en.filter(e=>e.hd).length;if(!N){if(!ondas.L.length&&r<=3)venceHorda();ondas=null;return}ondas.t-=dt;
  if(ondas.L.length){if(r<=4||ondas.t<0&&r<=10){const o=proxOnda();toca('horda');shake=.4;aviso(o.k.length?`Onda ${ondas.i} de ${ondas.q}: há gigantes no meio!`:`Onda ${ondas.i} de ${ondas.q}!`)}}
  else if(!r)venceHorda()}
function bicho(e,dt,N){
  const B=BICHOS[e.k],dx=S.x-e.x,dy=S.y-e.y;if(!Number.isFinite(dx+dy)){en.splice(en.indexOf(e),1);return}
  const d=hyp(dx,dy)||1;e.cd-=dt;e.hit-=dt;
  if(!e.ag&&B.see&&d<B.see*(N?1.25:1)*(temEv('chuva')?.6:1))e.ag=true;if(e.ag&&!e.caca&&d>520)e.ag=false;
  if(Math.abs(e.vx)+Math.abs(e.vy)>8){move(e,e.vx*dt,e.vy*dt,B.r,false);e.vx*=1-7*dt;e.vy*=1-7*dt}
  if(CHEFES[e.k]&&e.ag&&chefe(e,dt,dx,dy,d))return;
  let v=0;
  // aves: ciscam, disparam quando você chega perto e cansam em seguida
  if(B.foge){e.can=(e.can||0)-dt;e.fg=(e.fg||0)-dt;if(d<B.foge&&e.fg<=0&&e.can<=0){e.fg=1.1;toca(e.k=='peru'?'gluglu':'a_grita',{x:e.x,y:e.y,v:.7,min:.4})}
    if(e.fg>0){v=B.v;e.can=1.7;if(e.dv>0)e.dv-=dt;else{e.dx=-dx/d;e.dy=-dy/d}const ox=e.x,oy=e.y;move(e,e.dx*v*dt,e.dy*v*dt,B.r,false);if(hyp(e.x-ox,e.y-oy)<v*dt*.4&&!(e.dv>0)){e.dv=.5;const s=rnd()<.5?1:-1,x=e.dx;e.dx=-e.dy*s;e.dy=x*s}}
    else{e.t-=dt;if(e.t<0){e.t=1+rnd()*3;const a=rnd()*6.283;e.go=rnd()<.55;e.dx=Math.cos(a);e.dy=Math.sin(a)}if(e.go){v=26;move(e,e.dx*v*dt,e.dy*v*dt,B.r,false)}}
  }else if(e.ag){e.dx=dx/d;e.dy=dy/d;
    if(d<B.r+24){if(e.cd<=0){e.cd=B.cd;apanha(B.dmg*e.dm,e);return}}
    else{v=B.v*(e.fu?1.3:1);let a=0;if(e.dv>0){e.dv-=dt;a=e.sd}const c=Math.cos(a),s=Math.sin(a),ox=e.x,oy=e.y,h=move(e,(e.dx*c-e.dy*s)*v*dt,(e.dx*s+e.dy*c)*v*dt,B.r,false);
      if(h&&h!==true){if(e.cd<=0){e.cd=B.cd;baque(e,h)}}
      else if(e.dv<=0&&hyp(e.x-ox,e.y-oy)<v*dt*.35){e.dv=.9;e.sd=rnd()<.5?1.4:-1.4}}
  }else{e.t-=dt;if(e.t<0){e.t=1+rnd()*3;const a=rnd()*6.283;e.go=rnd()<.6;e.dx=Math.cos(a);e.dy=Math.sin(a)}if(e.go){v=B.v*.35;move(e,e.dx*v*dt,e.dy*v*dt,B.r,false)}}
  if(v)e.w+=dt*v*.075;
  for(const o of en)if(o!==e){const ax=e.x-o.x,ay=e.y-o.y,q=hyp(ax,ay),m=B.r+BICHOS[o.k].r-4;if(q<m&&q>.1){const nx=e.x+ax/q*1.2,ny=e.y+ay/q*1.2;if(!bate(nx,ny,B.r,false)){e.x=nx;e.y=ny}}}
  if(Z.id=='abrigo'&&B.see){const k=key(cel(e.x),cel(e.y)),s=S.base.st[k];if(s?.t=='espinhos'&&!(e.sp>T)){e.sp=T+.6;s.hp-=4;if(s.hp<=0)caiu(k,s.t);fere(e,9)}}
}

/* ---------- desenho ---------- */
const SP={};
function sprite(n,w,h,f){const c=document.createElement('canvas');c.width=w*3;c.height=h*3;const g=c.getContext('2d');g.scale(3,3);f(g);SP[n]={c,w,h}}
const el=(g,x,y,a,b,c,r=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,r,0,7);g.fill()};
const ph=(g,d,c)=>{g.fillStyle=c;g.fill(new Path2D(d))},ln=(g,d,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke(new Path2D(d))};
const rr=(g,x,y,w,h,r,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
function sprites(){
  const copa=(cores,v)=>g=>{const r=rng(v*77+5);el(g,72,136,40,11,'#34160f44');ln(g,'M60 136C62 118 50 108 58 92M58 108C70 98 74 90 78 76M57 104C46 96 42 88 40 78','#4a2516',9);ln(g,'M58 134C60 118 49 108 56 94','#8a5a38',3);
    const bl=[];for(let i=0;i<9;i++)bl.push([60+Math.cos(i*.7)*(18+r()*16),54+Math.sin(i*.7)*(13+r()*12),17+r()*8]);
    for(const b of bl)el(g,b[0]+3,b[1]+6,b[2],b[2]*.85,cores[0]);for(const b of bl)el(g,b[0],b[1],b[2]*.93,b[2]*.8,cores[1]);for(const b of bl)el(g,b[0]-5,b[1]-6,b[2]*.55,b[2]*.42,cores[2]);
    for(let i=0;i<34;i++){const a=r()*6.28,q=r()*34;el(g,58+Math.cos(a)*q,50+Math.sin(a)*q*.75,2.200,1.700,i%2?cores[3]:cores[0])}};
  for(let v=0;v<3;v++){sprite('arvore'+v,124,150,copa(['#38552a','#54783a','#7d9f4a','#a5bd5e'],v+1));sprite('ipe'+v,124,150,copa(['#c47a0c','#f2ab16','#ffd048','#ffec94'],v+4))}
  for(const[n,a,b,c]of[['pedra','#6b625d','#8f8680','#bdb4aa'],['minerio','#54423f','#75605a','#9c857b']])sprite(n,72,62,g=>{el(g,40,50,31,9,'#34160f44');ph(g,'M6 48L12 22 30 8 50 12 65 32 62 50 38 56z',a);ph(g,'M12 22L30 8 50 12 42 30 20 34z',c);ph(g,'M12 22L20 34 24 54 6 48z',b);ph(g,'M20 34L42 30 48 53 38 56 24 54z',b);if(n=='minerio')for(const p of[[22,20],[38,18],[32,42],[54,38],[14,40]]){ph(g,`M${p[0]} ${p[1]}l6-3 4 5-5 5z`,'#e07a35');ph(g,`M${p[0]} ${p[1]}l6-3 1 3z`,'#ffb573')}});
  sprite('arbusto',56,50,g=>{el(g,30,42,23,7,'#34160f44');for(const p of[[18,32],[36,32],[27,22],[14,24],[41,24]]){el(g,p[0]+1,p[1]+3,12,10,'#3f5f2a');el(g,p[0],p[1],11,9,'#64893c');el(g,p[0]-3,p[1]-3,5,4,'#8fae4c')}for(const p of[[16,28],[30,20],[38,31],[25,35]]){el(g,p[0],p[1],4,4,'#d98f10');el(g,p[0]-1,p[1]-1,2.500,2.500,'#ffd75a')}});
  sprite('capim',40,40,g=>{for(let i=0;i<9;i++)ln(g,`M20 36Q${14+i*1.500} 20 ${4+i*4} ${8+Math.abs(4-i)*2.500}`,i%2?'#d6b85a':'#93913f',2.600)});
  sprite('galho',40,24,g=>{ln(g,'M5 19L34 8M18 14l5-9M24 12l9 5','#34160f55',5);ln(g,'M5 17L34 6M18 12l5-9M24 10l9 5','#7a4a28',4);ln(g,'M6 15.500L33 5','#b98552',1.200)});
  sprite('seixo',34,24,g=>{for(const p of[[11,15,8],[23,13,7],[17,19,5]]){el(g,p[0]+1,p[1]+2,p[2],p[2]*.65,'#34160f55');el(g,p[0],p[1],p[2],p[2]*.7,'#857c76');el(g,p[0]-2,p[1]-2,p[2]*.5,p[2]*.3,'#c4bbb0')}});
  sprite('cupim',56,66,g=>{el(g,32,58,23,7,'#34160f44');ph(g,'M8 58C10 38 16 34 18 20 22 4 32 4 35 18 40 34 48 40 50 58 38 64 18 64 8 58z','#8a3f25');ph(g,'M8 58C10 38 16 34 18 20 21 8 27 6 28 20 26 40 22 52 24 62z','#b76038');for(const p of[[34,30],[28,44],[40,48]])el(g,p[0],p[1],2.500,3,'#4a170d')});
  spritesH();
  sprite('caixa',50,50,g=>{el(g,28,43,21,6,'#34160f55');rr(g,6,16,38,28,3,'#6b4a26');rr(g,6,8,38,14,3,'#c08d4a');ln(g,'M8 15h34','#94662e',1.500);ln(g,'M10 24L40 41M40 24L10 41','#8f6331',3);rr(g,20,14,10,10,2,'#ffc21f')});
  sprite('carro',112,76,g=>{el(g,60,62,50,11,'#34160f55');for(const x of[22,78])el(g,x+4,58,10,10,'#231511');rr(g,6,30,100,28,9,'#8a3a2a');rr(g,24,9,58,30,11,'#a84d38');rr(g,31,14,20,16,4,'#3b4b50');rr(g,55,14,20,16,4,'#4e6167');rr(g,6,30,100,9,5,'#bd6349');ph(g,'M40 40l16-3 10 9-12 9-16-4z','#6d4a35');rr(g,98,36,8,8,3,'#ffe9a8');rr(g,6,36,6,8,2,'#d8402a')});
  sprite('queda',84,70,g=>{el(g,44,60,32,8,'#34160f55');ph(g,'M4 40C6 10 78 10 80 40L66 34 54 42 42 34 30 42 18 34z','#c23a24');ph(g,'M30 42C28 24 34 18 42 17c8 1 14 7 12 25L42 34z','#f6e6c6');rr(g,24,36,36,26,3,'#6b4a26');rr(g,24,30,36,12,3,'#c08d4a');ln(g,'M34 31v30M50 31v30','#3a4248',3);rr(g,37,42,10,10,2,'#ffc21f')});
  sprite('mochilaChao',40,40,g=>{el(g,21,34,15,5,'#34160f66');ph(g,'M8 14C8 2 32 2 32 14v20H8z','#6f7f3a');rr(g,12,20,16,10,3,'#a7bb5c')});
}
const spr=n=>S.real&&SP['r_'+n]||SP[n];
function pessoa(x,y,o){
  if(S.real)return REAL.pessoa(X,x,y,o,arma);
  const g=X,s=o.s||1,sw=Math.sin(o.w)*5;g.save();g.translate(x,y);el(g,4,2,15*s,6*s,'#34160f66');g.scale(s,s);const f=o.dx<-.1?-1:1,back=o.dy<-.5;g.scale(f,1);
  const cc=o.pc?.cal?.cor2||o.calca;ln(g,`M-5 -14L${-5+sw} -1`,cc,7);ln(g,`M5 -14L${5-sw} -1`,cc,7);if(o.pc?.bot){ln(g,`M${-5+sw} -4v3`,o.pc.bot.cor,7.500);ln(g,`M${5-sw} -4v3`,o.pc.bot.cor,7.500)}
  g.translate(0,-Math.abs(sw)*.3);
  if(o.zumbi){const a=Math.sin(o.w*.7)*3;ln(g,`M-5 -29L10 ${-27+a}`,o.pele2,6);ln(g,`M6 -29L20 ${-30-a}`,o.pele,6)}
  else ln(g,`M-9 -28L${-12-sw*.5} -17`,o.pele2,6);
  rr(g,-11,-35,22,24,7,o.camisa);g.fillStyle='#0002';g.beginPath();g.roundRect(2,-35,9,24,[0,7,7,0]);g.fill();
  if(o.zumbi){ph(g,'M-9 -14l4-6 4 7z',o.pele2);ph(g,'M2 -30l6 3-4 5z','#5a1f1a')}
  if(o.pc?.cam)rr(g,-9,-33,18,16,4,o.pc.cam.cor);if(o.bag)rr(g,back?-9:-15,-34-(o.bag.id=='mochilag')*3,back?18:6,18+(o.bag.id=='mochilag')*4,4,o.bag.id=='mochilag'?'#5c4a2c':'#6f7f3a');
  el(g,0,-43,11,11,o.pele);if(!o.zumbi){if(back)el(g,0,-44,11.500,11,'#3a1c12');ph(g,'M-12 -45C-12 -60 12 -60 12 -45L18 -43 12 -41H-12z',o.pc?.cab?.cor||'#c78a3a');ph(g,'M-12 -46h24v3h-24z',o.pc?.cab?.cor2||'#6e2716')}
  else ph(g,'M-11 -45C-12 -56 6 -58 9 -50L2 -50-2 -46z',o.cab);
  if(!back){const c=o.zumbi?'#ffdf4d':'#2a120c';el(g,2,-41,1.900,2.200,c);el(g,8,-41,1.900,2.200,c);if(o.zumbi)ln(g,'M2 -36l6 1','#3a1410',1.800)}
  if(!o.zumbi){g.save();g.translate(9,-27);g.rotate(-.5+(o.sw?Math.sin(o.sw*3.140)*1.700:0));ln(g,'M0 0L9 5',o.pele,6);if(o.arma){g.translate(9,4);arma(g,o.arma)}g.restore()}
  if(o.hit>0){g.globalAlpha=.55;rr(g,-12,-55,24,54,10,'#fff')}
  g.restore();
}
function arma(g,a){
  if(a=='arco'){ln(g,'M2 -20Q18 0 2 20','#7a4a28',3.500);ln(g,'M2 -20L2 20','#efe3c4',1);return}
  if(a=='pistola'){ln(g,'M0 2L4 -5L15 -9','#2f3438',4.500);return}
  if(a=='escopeta'||a=='rifle'){ln(g,'M-9 5L22 -11',a=='rifle'?'#2f3438':'#4a4f54',3.500);ln(g,'M-10 6L-3 2',a=='rifle'?'#4a5130':'#7a4a28',5);ln(g,'M5 -2L10 -5',a=='rifle'?'#4a5130':'#7a4a28',4.500);return}
  if(a=='maca'){ln(g,'M-3 5L16 -24','#6a3b18',5.500);ln(g,'M9 -19l-5-2M17 -18l5 2M15 -26l-1-5M12 -14l5 3','#c5ccd0',1.800);return}
  if(a=='guerra'){ln(g,'M-5 8L15 -24','#2f2320',4);ph(g,'M7 -26C20 -34 31 -22 27 -8L16 -15z','#9fbccd');ph(g,'M10 -20L1 -24 8 -30z','#9fbccd');return}
  if(a=='lanca'){ln(g,'M-6 8L20 -26','#8a5227',3.500);ph(g,'M25 -33l-1 10-7-5z','#c5ccd0');return}
  if(a=='facao'){ph(g,'M1 -2L15 -26C22 -24 18 -12 5 1z','#d3dce1');ln(g,'M-1 3L3 -2','#4a2516',5);return}
  if(a=='machadof'){ln(g,'M-4 6L13 -21','#5a2f12',4);ph(g,'M7 -26C19 -30 29 -22 27 -8L15 -13z','#8ea6b6');ln(g,'M20 -26Q28 -20 26.500 -9','#e3eef4',2);return}
  if(a=='picaretaf'){ln(g,'M-4 6L13 -21','#5a2f12',4);ln(g,'M1 -26Q20 -30 26 -5','#8ea6b6',5.500);ln(g,'M2 -27.500Q20 -30 26.500 -8','#e3eef4',1.500);return}
  ln(g,'M-3 5L13 -20','#8a5227',4);if(a=='machado')ph(g,'M8 -24C18 -26 25 -20 24 -10L14 -13z','#c5ccd0');else ln(g,'M3 -24Q18 -26 24 -8','#c5ccd0',4.500)}
function porco(e){const g=X;if(S.real){REAL.sombra(g,e.x+4,e.y+1,25,8,.6);g.save();g.translate(e.x,e.y);g.scale(e.dx<0?-1:1,1);const s=Math.sin(e.w)*4;for(const p of[-12,-6,7,12])ln(g,`M${p} -9L${p+(p%2?s:-s)} -1`,'#1a100c',3.200);const q=SP.r_javali;g.drawImage(q.c,-32,-37,64,44);if(e.hit>0){g.globalAlpha=.4;el(g,0,-15,24,13,'#b5271a')}g.restore();return}g.save();g.translate(e.x,e.y);el(g,3,2,20,6,'#34160f66');g.scale(e.dx<0?-1:1,1);const s=Math.sin(e.w)*4;for(const p of[-11,-5,7,12])ln(g,`M${p} -8L${p+(p%2?s:-s)} 0`,'#3a2018',4);el(g,0,-15,20,12,'#5e3a28');el(g,-3,-19,15,7,'#7d5138');ph(g,'M-16 -22L-6 -30 4 -28 12 -22z','#3a2018');el(g,17,-15,10,8,'#5e3a28');el(g,26,-13,4,4.500,'#a86a58');ln(g,'M22 -9l4-5','#fff3d8',2);ph(g,'M11 -21l2-8 5 6z','#3a2018');el(g,19,-18,1.600,1.600,e.ag?'#ff5a30':'#fff');if(e.hit>0){g.globalAlpha=.5;el(g,2,-15,22,13,'#fff')}g.restore()}
function ave2(e){const g=X,p=e.k=='peru',s=p?1.45:1,q=Math.sin(e.w*1.6)*3,c=p?'#4a2a18':'#b5642c',c2=p?'#6d4224':'#d99a55';g.save();g.translate(e.x,e.y);el(g,2,1,12*s,4*s,'#34160f66');g.scale(e.dx<0?-s:s,s);
  if(p)for(const[r,k]of[[17,'#2f1a10'],[14,'#c9a878'],[12,'#4a2a18'],[8,'#2f1a10']]){g.fillStyle=k;g.beginPath();g.arc(-7,-12,r,1.7,5.2);g.lineTo(-5,-10);g.fill()}else ph(g,'M-7 -11C-14 -13 -15 -20 -12 -24 -10 -20 -6 -18 -3 -16z','#2b3a34');
  ln(g,`M-1 -5L${-1+q} 0M3 -5L${3-q} 0`,p?'#b06a58':'#e0a030',1.800);el(g,0,-10,10,7.500,c);el(g,-2,-10.500,6,4.200,c2);ph(g,'M4 -14L7 -22 12 -21 9 -8z',p?'#a8483c':c2);el(g,9.500,-22,3.600,3.400,p?'#8fa0b8':c2);if(!p)ph(g,'M6 -24l1-4 2 2 2-2 1 4z','#d8301f');ph(g,'M12.500 -23l4 1.500-4 1.200z','#f0b030');el(g,12,-18.500,1.300,p?3.500:2,'#d8301f');el(g,10.500,-22.500,.8,.8,'#1a100c');if(e.hit>0){g.globalAlpha=.5;el(g,0,-11,12,9,'#fff')}g.restore()}
const OBR={};
// abertura da janela em 2D: na frente da parede ou, na parede que desce, vista de cima
function vao(g,x,y,pdr,em){const[a,b,w,h]=em?[x+13,y-9,22,25]:[x+9,y+(S.real?29:21),30,S.real?14:19],m=pdr?'#cfc6bb':'#d29a58',q=pdr?'#2b3136':'#5a2f12';g.fillStyle=m;g.fillRect(a-3,b-3,w+6,h+6);g.fillStyle='#23303a';g.fillRect(a,b,w,h);g.fillStyle='#8fc3d655';g.fillRect(a,b,w,h*.55);g.fillStyle=q;if(pdr)for(let i=1;i<4;i++)em?g.fillRect(a,b+h*i/4-1,w,2):g.fillRect(a+w*i/4-1,b,2,h);else{g.fillRect(a+w/2-1.500,b,3,h);g.fillRect(a,b+h/2-1,w,2)}}
function estrutura(s,x,y,k){
  if(S.real&&!estrutura.cru&&!ehPar(s.t)&&s.t!='fogueira'){
    const e=s.t+(ehPorta(s.t)?hyp(S.x-x-24,S.y-y-24)<52:s.t=='coletor'?aguaC(s)>0:s.t=='horta'?(s.p||'')+Math.floor(faseH(s,S.clock)*5):s.t=='radio'?horda:s.t=='oficina'?S.ct.moto||'':'')+(s.r?'~'+s.r:'');
    if(!OBR[e]){const c=document.createElement('canvas'),t=X;c.width=288;c.height=360;X=c.getContext('2d');X.scale(3,3);X.translate(24-x,60-y);estrutura.cru=true;try{estrutura({...s,hp:OBRAS[s.t].hp},x,y,k)}finally{estrutura.cru=false}X.setTransform(3,0,0,3,0,0);REAL.gasta(c,X,96,120,e.length*7+3);X=t;OBR[e]=c}
    REAL.sombra(X,x+28,y+42,32,12,.4);X.drawImage(OBR[e],x-24,y-60,96,120);
    const m=OBRAS[s.t].hp;if(s.hp<m){rr(X,x+6,y-28,36,6,3,'#34160f');rr(X,x+7,y-27,34*s.hp/m,4,2,'#ffc21f')}return}
  const g=X;const[cx,cy]=k.split(',').map(Number);
  const pdr=s.t=='muro'||s.t=='janelam',em=ehPar(S.base.st[key(cx,cy+1)]?.t);
  const par=(a,b,c)=>{if(em)b=a;g.fillStyle=a;g.fillRect(x,y-20,C,C-10);g.fillStyle=b;g.fillRect(x,y+18,C,30);g.fillStyle=c;if(pdr){for(let i=0;i<2;i++){g.fillRect(x,y+18+i*15,C,2);g.fillRect(x+(i?12:28),y+18+i*15,2,15)}g.fillRect(x,y-1,C,2)}else for(let i=0;i<4;i++){g.fillRect(x+i*12,y+18,1.500,30);g.fillRect(x+i*12,y-20,1.500,38)}};
  if(S.real&&ehPar(s.t)){REAL.bloco(g,pdr?'pedra':'madeira',x,y,20,em);if(OBRAS[s.t].troca)vao(g,x,y,pdr,em)}else{
  g.fillStyle='#34160f44';if(!OBRAS[s.t].soft&&!S.real)g.fillRect(x+5,y+8,C+4,C-3);
  if(ehPar(s.t)){pdr?par('#b5aca3','#827a74','#5f5a56'):par('#b07a42','#7a4a24','#5a2f12');if(OBRAS[s.t].troca)vao(g,x,y,pdr,em)}
  else if(ehPorta(s.t)){const F=s.t=='portaf',m=F?'#a8703a':'#d29a58',ab=hyp(S.x-x-24,S.y-y-24)<52;if(ab){g.fillStyle=m;g.fillRect(x,y-14,9,62);if(F)for(const q of[-6,28]){g.fillStyle='#5f6b74';g.fillRect(x-1,y+q,11,8);g.fillStyle='#b9c5cc';g.fillRect(x-1,y+q,11,2)}g.fillStyle='#7a4a24';g.fillRect(x+C-6,y-14,6,62)}else{rr(g,x,y-20,C,68,3,'#7a4a24');rr(g,x+5,y-14,C-10,60,3,m);g.fillStyle=F?'#7d5026':'#a56f36';g.fillRect(x+23,y-14,2,60);if(F)for(const q of[-6,28]){g.fillStyle='#5f6b74';g.fillRect(x+3,y+q,C-6,8);g.fillStyle='#b9c5cc';g.fillRect(x+3,y+q,C-6,2);for(const w of[9,C-10])el(g,x+w,y+q+5,1.800,1.800,'#2f3a41')}el(g,x+36,y+20,3.500,3.500,'#ffc21f')}}
  else if(s.r)viradoD(g,x,y,s);
  else if(s.t=='fogueira'){for(let i=0;i<8;i++)el(g,x+24+Math.cos(i*.785)*18,y+30+Math.sin(i*.785)*11,6,5,i%2?'#9a918a':'#766e69');ln(g,`M${x+12} ${y+34}l24-8M${x+12} ${y+26}l24 8`,'#4a2516',6);const f=Math.sin(T*11)*3;ph(g,`M${x+12} ${y+30}Q${x+14+f} ${y+8} ${x+24+f} ${y-10-f}Q${x+36} ${y+10} ${x+36} ${y+30}Q${x+24} ${y+38} ${x+12} ${y+30}z`,'#ef6a24');ph(g,`M${x+18} ${y+30}Q${x+20} ${y+14} ${x+25-f} ${y+6}Q${x+31} ${y+18} ${x+31} ${y+30}z`,'#ffd35a')}
  else if(s.t=='baug'){rr(g,x+1,y+14,46,31,4,'#5f3818');rr(g,x+1,y-3,46,23,7,'#96602e');g.fillStyle='#3a2010';g.fillRect(x+1,y+18,46,3);for(const q of[7,36]){g.fillStyle='#8b979f';g.fillRect(x+q,y-2,5,46)}rr(g,x+18,y+12,12,15,2,'#ffc21f')}
  else if(s.t=='bau'){rr(g,x+4,y+16,40,28,4,'#7a4a24');rr(g,x+4,y+2,40,20,6,'#b87a3c');g.fillStyle='#4a2516';g.fillRect(x+4,y+19,40,3);rr(g,x+19,y+14,10,13,2,'#ffc21f')}
  else if(s.t=='coletor'){ln(g,`M${x+10} ${y+44}V${y+10}M${x+38} ${y+44}V${y+10}`,'#6a3b18',5);rr(g,x+13,y+22,22,24,4,'#8a5227');el(g,x+24,y+22,11,4,aguaC(s)?'#4fb0d0':'#4a2516');ph(g,`M${x+1} ${y-6}h46l-18 20h-10z`,'#7cc3d8');ph(g,`M${x+1} ${y-6}h46l-5 6h-36z`,'#c4e8f2')}
  else if(s.t=='horta'){rr(g,x+2,y+4,44,42,5,'#6b3018');const f=faseH(s,S.clock),q=Math.max(.15,f);if(f>=0)for(let i=0;i<9;i++){const a=x+10+i%3*14,b=y+18+(i/3|0)*13;if(s.p=='semente'){ln(g,`M${a} ${b}l-3 ${-13*q}M${a} ${b}v${-15*q}M${a} ${b}l3 ${-12*q}`,f==1?'#b9b04a':'#8fbf4c',1.800);continue}ln(g,`M${a} ${b}v${-11*q}m0 3l-4 ${-5*q}m4 5l4 ${-5*q}`,s.p=='sem_cenoura'?'#5f9f3a':'#8fbf4c',2.500);if(f==1)s.p=='sem_cenoura'?ph(g,`M${a-3.5} ${b-2}h7l-3.500 7z`,'#ef7f22'):el(g,a,b-(s.p=='sem_morango'?3:10),3.600,3.800,s.p=='sem_morango'?'#d8301f':'#ffc21f')}}
  else if(MESAS[s.t])mesaD(g,x,y,s.t);
  else if(s.t=='forno'){ph(g,`M${x+3} ${y+46}V${y+6}Q${x+24} ${y-32} ${x+45} ${y+6}V${y+46}z`,'#827a74');ph(g,`M${x+3} ${y+20}V${y+6}Q${x+20} ${y-28} ${x+28} ${y-10}Q${x+12} ${y} ${x+12} ${y+20}z`,'#b5aca3');ph(g,`M${x+12} ${y+46}V${y+30}Q${x+24} ${y+12} ${x+36} ${y+30}V${y+46}z`,'#2a120c');el(g,x+24,y+41,9,6+Math.sin(T*9),'#ef6a24');el(g,x+24,y+42,5,3,'#ffd35a')}
  else if(s.t=='espinhos')for(let i=0;i<6;i++){const a=x+4+i%3*14,b=y+22+(i/3|0)*20;ph(g,`M${a} ${b}l6-24 7 24z`,'#8a5a30');ph(g,`M${a} ${b}l6-24 1 24z`,'#c99257')}
  else if(s.t=='radio'){ln(g,`M${x+12} ${y+6}L${x+20} ${y-46}M${x+13} ${y-20}h14`,'#c5ccd0',3);rr(g,x+3,y+4,42,40,5,'#5f6b74');rr(g,x+3,y+4,42,9,5,'#93a0a9');rr(g,x+8,y+18,19,18,3,'#24332a');el(g,x+36,y+22,4,4,horda?'#ff4a2a':'#ffc21f');el(g,x+36,y+34,4,4,'#c5ccd0')}}
  const m=OBRAS[s.t].hp;if(s.hp<m){rr(g,x+6,y-28,36,6,3,'#34160f');rr(g,x+7,y-27,34*s.hp/m,4,2,'#ffc21f')}
}
const pool=document.createElement('canvas'),PG=pool.getContext('2d');
// no 3D, o mundo é pintado por mundo3d.js e esta tela fica por cima, só com avisos, barras e setas
// placa do baú: mostra o item que mais tem dentro dele
const principal=it=>{const q={};let m=null;for(const s of it||[]){q[s.id]=(q[s.id]||0)+s.n;if(!m||q[s.id]>q[m])m=s.id}return m};
const imgI={},icone=id=>{if(!imgI[id]){const i=imgI[id]=new Image();i.src='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="96" height="96">${ITENS[id].s}</svg>`)}return imgI[id]};
const aguaC=s=>clamp(Math.floor((S.clock-s.c)/60),0,4);// águas prontas no coletor
function placas(g,P){if(Z.id!='abrigo')return;for(const k in S.base.st){const s=S.base.st[k];const id=ehBau(s.t)?principal(s.it):s.t=='horta'&&faseH(s,S.clock)==1?PLANTAS[s.p].g:s.t=='coletor'&&aguaC(s)?'agua':FOGO[s.t]?(fornoAnda(s),Object.keys(s.f?.p||{})[0]):null;if(FOGO[s.t]&&s.f?.L.length){const[a,b]=k.split(',').map(Number),[x,y]=P(a*C+24,b*C+24,s.t=='forno');barraF(g,x,y-(id?34:0),s.f)}if(!id)continue;const[a,b]=k.split(',').map(Number),[x,y]=P(a*C+24,b*C+24,s.t=='coletor'||s.t=='forno');
  ph(g,`M${x-6} ${y+13}h12l-6 8z`,'#34160f');el(g,x,y,18,18,'#34160f');el(g,x,y,15.5,15.5,'#f6e6c6');const i=icone(id);if(i.complete&&i.naturalWidth)g.drawImage(i,x-12,y-12,24,24);
  if(s.t=='coletor'||FOGO[s.t]){el(g,x+14,y-13,9,9,'#34160f');el(g,x+14,y-13,7.500,7.500,'#2c86a8');g.fillStyle='#fff';g.font='800 12px "Nunito Sans",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(FOGO[s.t]?prontoF(s):aguaC(s),x+14,y-12.500);g.textAlign='start';g.textBaseline='alphabetic'}}}
function desenha3(dt){
  const g=X,P=M3D.proj,al=obra?null:alvoUso(),pa=al&&(al.n||(al.g?S.grave:null)),tm=1/Math.max(.62,Math.min(W,H)>700?.7:.9);desenha.a=al;
  M3D.quadro({fant:lugarF(),caindo,partindo,solta1,merc:S.ev?.k=='merc'?alvoEv():null,lua:temEv('lua'),chuva:temEv('chuva'),mao:naMao(),S,Z,en,shots,T,cam,face,anda:walk!=desenha3.w,swing,acao:gesto,hurtT,shake,obra,vivo:n=>vivo(n)||n.cai>T,BICHOS,grave:aqui()?S.grave:null,alvo:pa?{x:pa.x,y:pa.y,r:COISAS[pa.k]?.r||12}:null},dt);desenha3.w=walk;
  g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
  pintaPo(g,(x,y,h)=>P(x,y,h/40));marcaChefe(g,P);chuva(g);placas(g,(x,y,alto)=>P(x,y,alto?1.85:1.45));{const a=alvoEv();if(a){const[x,y]=P(a.x,a.y,S.ev.k=='merc'?2.15:1.7);marcaEv(g,x,y,a.n)}for(const a of alvosH()){const[x,y]=P(a.x,a.y,a.h);marcaEv(g,x,y,a.n)}}
  for(const e of en){if(!(e.hp<e.max||e.ag))continue;const B=BICHOS[e.k],[x,y]=P(e.x,e.y,B.alt||1.95*(B.s||1)+.1);if(x<-40||y<-40||x>W+40||y>H+40)continue;barraVida(g,e,x,y);if(e.ag&&!grande(e.k)){rr(g,x-9,y-30,18,20,6,'#d8301a');g.fillStyle='#fff';g.fillRect(x-1.5,y-26,3,8);g.fillRect(x-1.5,y-16,3,3)}}
  if(aqui()){const[x,y]=P(S.grave.x,S.grave.y,1.1),b=Math.sin(T*4)*4;ph(g,`M${x-9} ${y+b}h18l-9 14z`,'#ffc21f')}
  {const f=lugarF();if(f)marcaF(g,(a,b)=>P(a,b,.03).slice(0,2),f)}
  if(guiaM&&!obra){const[x,y]=P(guiaM.x,guiaM.y,COISAS[guiaM.k]?.tool?1.9:1),a=y+Math.sin(T*5)*4;ph(g,`M${x-12} ${a-2}h24l-12 18z`,'#34160f');ph(g,`M${x-8} ${a}h16l-8 12z`,'#8fd04a')}
  g.textAlign='center';g.font='17px "Lilita One",sans-serif';g.lineWidth=4;g.lineJoin='round';for(const f of fx){const[x,y]=P(f.x,f.y,f.t!=null?.9:.5);g.globalAlpha=clamp(f.l*2,0,1);if(f.t!=null){g.strokeStyle='#34160f';g.strokeText(f.t,x,y);g.fillStyle=f.c;g.fillText(f.t,x,y)}else if(f.p)pedrinha(g,x,y,f);else{g.fillStyle=f.c;g.fillRect(x-2,y-2,4,4)}}g.globalAlpha=1;
  if(hurtT>0||S.hp<25){g.globalAlpha=Math.max(hurtT>0?.35:0,S.hp<25?.16+Math.sin(T*5)*.06:0);g.strokeStyle='#d8301a';g.lineWidth=36;g.strokeRect(0,0,W,H);g.globalAlpha=1}
  const aE=alvoEv(),[px,py]=P(S.x,S.y,.9),seta=(o,c,min)=>{if(hyp(o.x-S.x,o.y-S.y)<min)return;const[x,y]=P(S.x+(o.x-S.x)/hyp(o.x-S.x,o.y-S.y)*60,S.y+(o.y-S.y)/hyp(o.x-S.x,o.y-S.y)*60,.9);g.save();g.translate(px,py);g.rotate(Math.atan2(y-py,x-px));g.translate(78,0);ph(g,'M20 0L-8-15-1 0-8 15z','#34160f');ph(g,'M15 0L-4-10 1 0-4 10z',c);g.restore()};
  if(aqui())seta(S.grave,'#ffc21f',110);for(const e of en)if(e.ag&&hyp(e.x-S.x,e.y-S.y)<600)seta(e,'#ff4a2a',70);if(aE)seta(aE,'#4fc3e8',130);for(const a of alvosH())seta(a,a.c,130);if(guiaM&&!obra)seta(guiaM,'#8fd04a',95);
  if(joy?.on){g.globalAlpha=.4;el(g,joy.x,joy.y,52,52,'#34160f');g.globalAlpha=.85;el(g,joy.x+joy.dx*38,joy.y+joy.dy*38,25,25,'#f6e6c6');g.globalAlpha=1}
}
function desenha(dt=.016){
  const t3=em3();if($('c3').hidden==t3)$('c3').hidden=!t3;
  if(t3)try{return desenha3(dt)}catch(e){console.error(e);falha3('O visual 3D parou')}
  const g=X,vw=W/zoom,vh=H/zoom;let ox=clamp(cam.x-vw/2,-70,Z.m-vw+70),oy=clamp(cam.y-20-vh/2,-130,Z.m-vh+190);if(vw>Z.m)ox=(Z.m-vw)/2;if(vh>Z.m+60)oy=(Z.m-vh)/2;
  if(shake>0){ox+=(rnd()-.5)*12*shake;oy+=(rnd()-.5)*12*shake}desenha.o=[ox,oy];
  const R=REGIOES[Z.id],vis=(x,y,m)=>x>ox-m&&x<ox+vw+m&&y>oy-m&&y<oy+vh+m;
  g.setTransform(1,0,0,1,0,0);g.fillStyle='#5d2316';g.fillRect(0,0,cv.width,cv.height);g.setTransform(zoom*dpr,0,0,zoom*dpr,-ox*zoom*dpr,-oy*zoom*dpr);
  const RL=S.real;
  if(RL){REAL.monta(SP);const c=REAL.chao(Z.id),q=560;for(let y=Math.max(0,Math.floor(oy/q));y*q<Math.min(Z.m,oy+vh);y++)for(let x=Math.max(0,Math.floor(ox/q));x*q<Math.min(Z.m,ox+vw);x++){const w=Math.min(q,Z.m-x*q),a=Math.min(q,Z.m-y*q);g.drawImage(c,0,0,c.width*w/q,c.height*a/q,x*q,y*q,w+.6,a+.6)}for(const p of Z.patch)if(p[4]==1&&vis(p[0],p[1],p[2]))REAL.sombra(g,p[0],p[1],p[2],p[3],.2)}
  else{g.fillStyle=R.tone[0];g.fillRect(0,0,Z.m,Z.m)}
  if(!RL)for(const p of Z.patch)if(vis(p[0],p[1],p[2])){g.globalAlpha=.42;el(g,p[0],p[1],p[2],p[3],R.tone[p[4]])}g.globalAlpha=1;
  for(const p of Z.piso){g.fillStyle='#a3958a';g.fillRect(p[0]*C,p[1]*C,p[2]*C,p[3]*C);g.fillStyle='#8d7f76';if(RL){for(let x=0;x<p[2];x++)for(let y=0;y<p[3];y++){g.drawImage(REAL.tex.reboco,(p[0]+x)*C,(p[1]+y)*C,C,C)}g.fillStyle='#2a1d1866';g.fillRect(p[0]*C,p[1]*C,p[2]*C,p[3]*C)}else for(let x=0;x<p[2];x++)for(let y=0;y<p[3];y++)if((x+y)%2)g.fillRect((p[0]+x)*C,(p[1]+y)*C,C,C)}
  for(const d of Z.deco)if(vis(d[0],d[1],20)){const[x,y,k,s]=d;if(RL){if(k==0||(k==3&&(Z.id=='mata'||Z.id=='abrigo')))g.drawImage(SP.r_tufo.c,x-15*s,y-20*s,30*s,24*s)}else if(k==0)ln(g,`M${x} ${y}l${-4*s} ${-9*s}M${x} ${y}v${-12*s}M${x} ${y}l${5*s} ${-8*s}`,'#d2b45a',2);else if(k==1){el(g,x+1,y+1,4*s,2.500*s,'#34160f55');el(g,x,y,4*s,2.500*s,'#d79a72')}else if(k==2)ln(g,`M${x} ${y}l${9*s} 4l6 -3`,'#7c321d66',1.500);else el(g,x,y,2.500*s,1.700*s,Z.id=='mata'||Z.id=='abrigo'?'#ffd048':'#c08a68')}
  if(Z.lago&&RL){const{x,y}=Z.lago;el(g,x,y,C*3.500,C*2.600,'#4a2c1c');el(g,x,y+3,C*3.350,C*2.450,'#38251a');g.save();g.translate(x,y+5);g.scale(1,.72);const q=g.createRadialGradient(0,0,20,0,0,C*3.230);q.addColorStop(0,'#1d3a40');q.addColorStop(.7,'#365a58');q.addColorStop(1,'#6b6a50');g.fillStyle=q;g.beginPath();g.arc(0,0,C*3.230,0,7);g.fill();g.restore();for(let i=0;i<16;i++){const a=i*2.400,d=26+i*6;g.globalAlpha=.16+.16*Math.sin(T*1.500+i);ln(g,`M${x+Math.cos(a)*d-9} ${y+Math.sin(a)*d*.6}q9-3 ${14+i%4*4} 0`,'#e6f2ea',1.200)}g.globalAlpha=1}
  else if(Z.lago){const{x,y}=Z.lago;el(g,x,y,C*3.550,C*2.650,'#7f3a22');el(g,x,y+5,C*3.250,C*2.350,'#256f86');el(g,x-6,y+10,C*2.800,C*1.900,'#3a93a8');for(let i=0;i<4;i++)ln(g,`M${x-90+i*46+Math.sin(T+i)*8} ${y-34+i*24}h26`,'#a8dce4',2.500)}
  const cerca=(x,y)=>{if(vis(x,y,60)){ln(g,`M${x} ${y+8}v-34`,'#4a2516',7);ln(g,`M${x-1} ${y+6}v-30`,'#9a6a40',2)}};
  for(let i=0;i<=Z.sz-2;i++){const p=(i+1)*C;cerca(p,C*.8);cerca(p,Z.m-C*.6);cerca(C*.7,p);cerca(Z.m-C*.7,p)}
  ln(g,`M${C*.7} ${C*.8-14}H${Z.m-C*.7}V${Z.m-C*.6-14}H${C*.7}z`,'#c9b7a0',1.500);
  const L=[];
  if(Z.id=='abrigo'){for(const k in S.base.fl){const[x,y]=k.split(',').map(Number);if(RL){g.drawImage(REAL.tex.piso,x*C,y*C,C+.5,C+.5);continue}g.fillStyle='#c28a4e';g.fillRect(x*C,y*C,C,C);g.fillStyle='#94602c';for(let i=0;i<3;i++)g.fillRect(x*C,y*C+i*16,C,1.500);g.fillRect(x*C+(y%2?14:32),y*C,1.500,16)}
    for(const k in S.base.st){const[x,y]=k.split(',').map(Number);if(vis(x*C,y*C,90))L.push([OBRAS[S.base.st[k].t].soft?y*C+4:y*C+C-4,()=>estrutura(S.base.st[k],x*C,y*C,k)])}}
  for(const k of Z.ruina){const[x,y]=k.split(',').map(Number);if(vis(x*C,y*C,80))L.push([y*C+C-4,()=>{const a=x*C,b=y*C,h=14+(x*7+y*13)%3*9;if(RL)return REAL.bloco(g,'reboco',a,b,h,Z.ruina.has(key(x,y+1)));g.fillStyle='#34160f44';g.fillRect(a+5,b+6,C+4,C);g.fillStyle='#e0cdb4';g.fillRect(a,b-h,C,C);g.fillStyle='#b98f74';g.fillRect(a,b+C-h,C,h);g.fillStyle='#9a4a30';if((x+y)%3==0)g.fillRect(a+10,b+C-h+3,18,Math.max(4,h-8))}])}
  for(const n of Z.nodes)if(n.q0&&vis(n.x,n.y,260)){const c=caindo(n);if(c)L.push([n.y+4,()=>{const s=spr(n.k+n.v),q=n.s;g.save();g.globalAlpha=1-c.s;g.translate(n.x,n.y);el(g,(n.qx<0?-1:1)*50*q*c.a,3,(20+42*c.a)*q,11*q,'#34160f44');g.rotate((n.qx<0?-1:1)*c.a*1.47);g.drawImage(s.c,0,0,s.c.width,s.c.height*.9,-s.w*q/2,(14-s.h)*q,s.w*q,s.h*q*.9);g.restore()}])}
  for(const n of Z.nodes)if(n.r0&&vis(n.x,n.y,130)){const c=partindo(n);if(c)L.push([n.y+4,()=>pintaPartida(g,n,c)])}
  for(const n of Z.nodes)if((vivo(n)||n.r0&&!partindo(n)&&performance.now()<n.r0)&&vis(n.x,n.y,130))L.push([n.y+(COISAS[n.k].r?4:-8),()=>{if(n.rac)return pintaPartida(g,n);const s=spr(noK(n))||spr(n.k+n.v),q=COISAS[n.k].r?n.s:1,w=s.w*q,h=s.h*q,sx=n.sh>0?Math.sin(n.sh*60)*3:0;const cob=n.k[0]!='c'&&s.h>140&&[S,...en].some(o=>Math.abs(o.x-n.x)<56&&o.y<n.y&&n.y-o.y<130);if(cob)g.globalAlpha=.35;g.drawImage(s.c,n.x-w/2+sx,n.y-h+(s.h>140?14:s.h*.22)*q,w,h);g.globalAlpha=1}]);
  if(aqui()){const G=S.grave;L.push([G.y,()=>{const b=Math.sin(T*4)*4;g.drawImage(spr('mochilaChao').c,G.x-20,G.y-30,40,40);ph(g,`M${G.x-9} ${G.y-54+b}h18l-9 14z`,'#ffc21f')}])}
  for(const e of en)if(vis(e.x,e.y,70))L.push([e.y,()=>{const B=BICHOS[e.k];if(e.k=='javali')porco(e);else if(B.foge)ave2(e);else pessoa(e.x,e.y,{w:e.w,dx:e.dx,dy:e.dy,s:B.s||1,zumbi:1,pele:'#a3b277',pele2:'#7f9158',cab:'#3b3228',camisa:B.shirt,calca:'#4a3b34',hit:e.hit});}]);
  {const a=S.ev?.k=='merc'&&alvoEv();if(a)L.push([a.y,()=>pessoa(a.x,a.y,{w:0,dx:S.x-a.x,dy:1,pele:'#a8714a',pele2:'#8a5636',camisa:'#6d4a7a',calca:'#4a3b34',pc:{cab:ITENS.roupa_cab},bag:{id:'mochilag'}})])}
  L.push([S.y,()=>pessoa(S.x,S.y,{w:walk,dx:face.x,dy:face.y,pele:'#c98a5c',pele2:'#a86c42',camisa:'#2f6f7d',calca:'#46362f',arma:naMao(),pc:Object.fromEntries(Object.keys(PECAS).filter(k=>S.eq[k]).map(k=>[k,ITENS[S.eq[k].id]])),bag:S.eq.bag,sw:swing,hit:hurtT})]);
  L.sort((a,b)=>a[0]-b[0]);for(const l of L)l[1]();placas(g,(x,y,alto)=>[x,y-(alto?56:44)]);{const a=alvoEv();if(a)marcaEv(g,a.x,a.y-(S.ev.k=='merc'?84:72),a.n);for(const a of alvosH())marcaEv(g,a.x,a.y-a.h*42,a.n)}
  for(const e of en)if(vis(e.x,e.y,70)){const B=BICHOS[e.k],t=B.alt2||64*(B.s||1)+4;if(e.hp<e.max||e.ag){barraVida(g,e,e.x,e.y-t+5)}
    if(e.ag&&!grande(e.k)){rr(g,e.x-9,e.y-t-23,18,20,6,'#d8301a');g.fillStyle='#fff';g.fillRect(e.x-1.500,e.y-t-19,3,8);g.fillRect(e.x-1.500,e.y-t-9,3,3)}}
  for(const s of shots){const a=Math.atan2(s.vy,s.vx);g.save();g.translate(s.x,s.y);g.rotate(a);if(s.b){ln(g,'M-20 0H4','#ffd97a',2.200);g.restore();continue}ln(g,'M-16 0H10','#e8cf9f',2.500);ph(g,'M16 0l-8-4v8z','#c5ccd0');g.restore()}
  if(!obra){const a=alvoUso();if(a){const p=a.n||(a.g?S.grave:null);if(p){g.strokeStyle='#fff';g.lineWidth=2.500;g.setLineDash([7,6]);g.lineDashOffset=-T*14;g.beginPath();g.ellipse(p.x,p.y,(COISAS[p.k]?.r||12)+10,(COISAS[p.k]?.r||12)*.55+7,0,0,7);g.stroke();g.setLineDash([])}}desenha.a=a}
  if(obra){const f=lugarF();if(f){marcaF(g,(a,b)=>[a,b],f);g.save();g.globalAlpha=f.ok?.8:.4;estrutura({t:f.t,hp:OBRAS[f.t].hp,c:S.clock,r:f.r},f.x*C,f.y*C,key(f.x,f.y));g.restore()}const cx=cel(S.x),cy=cel(S.y);g.strokeStyle='#fff6';g.lineWidth=1;for(let y=cy-6;y<=cy+6;y++)for(let x=cx-6;x<=cx+6;x++)if(hyp(x*C+24-S.x,y*C+24-S.y)<=C*6)g.strokeRect(x*C,y*C,C,C)}
  if(guiaM&&!obra){const a=guiaM.y-(COISAS[guiaM.k]?.tool?66:44)+Math.sin(T*5)*4;ph(g,`M${guiaM.x-11} ${a-2}h22l-11 17z`,'#34160f');ph(g,`M${guiaM.x-7} ${a}h14l-7 11z`,'#8fd04a')}
  // noite
  const t=S.clock%DIA,esc=t>NOITE?Math.min(1,(t-NOITE)/25,(DIA-t)/25):t>NOITE-50?(t-NOITE+50)/50*.25:0,al=t>NOITE?.25+.52*esc:esc;
  if(al>.01){const q=6,w=Math.ceil(W/q),h=Math.ceil(H/q);if(pool.width!=w||pool.height!=h){pool.width=w;pool.height=h}PG.globalCompositeOperation='source-over';PG.clearRect(0,0,w,h);PG.fillStyle=temEv('lua')?`rgba(74,8,18,${al*.92})`:`rgba(28,14,52,${al})`;PG.fillRect(0,0,w,h);PG.globalCompositeOperation='destination-out';
    const luz=(x,y,r,f)=>{const a=(x-ox)*zoom/q,b=(y-oy)*zoom/q,c=r*zoom/q;if(a<-c||b<-c||a>w+c||b>h+c)return;const G=PG.createRadialGradient(a,b,0,a,b,c);G.addColorStop(0,`rgba(0,0,0,${f})`);G.addColorStop(1,'rgba(0,0,0,0)');PG.fillStyle=G;PG.fillRect(a-c,b-c,c*2,c*2)};
    luz(S.x,S.y-20,170,.75);if(Z.id=='abrigo')for(const k in S.base.st){const l=OBRAS[S.base.st[k].t].light;if(l){const[x,y]=k.split(',');luz(x*C+24,y*C+20,l+Math.sin(T*8)*6,.95)}}
    g.setTransform(dpr,0,0,dpr,0,0);g.imageSmoothingEnabled=true;g.drawImage(pool,0,0,w*q,h*q);g.setTransform(zoom*dpr,0,0,zoom*dpr,-ox*zoom*dpr,-oy*zoom*dpr)}
  pintaPo(g,(x,y,h)=>[x,y-h]);marcaChefe(g,(x,y,h)=>[x,y-h*42]);
  g.textAlign='center';for(const f of fx){g.globalAlpha=clamp(f.l*2,0,1);if(f.t!=null){g.font='16px "Lilita One",sans-serif';g.lineWidth=4;g.lineJoin='round';g.strokeStyle='#34160f';g.strokeText(f.t,f.x,f.y);g.fillStyle=f.c;g.fillText(f.t,f.x,f.y)}else if(f.p)pedrinha(g,f.x,f.y,f);else{g.fillStyle=f.c;g.fillRect(f.x-2.500,f.y-2.500,5,5)}}g.globalAlpha=1;
  g.setTransform(dpr,0,0,dpr,0,0);
  if(RL)REAL.vinheta(g,W,H);chuva(g);
  if(hurtT>0||S.hp<25){g.globalAlpha=Math.max(hurtT>0?.35:0,S.hp<25?.16+Math.sin(T*5)*.06:0);g.strokeStyle='#d8301a';g.lineWidth=36;g.strokeRect(0,0,W,H);g.globalAlpha=1}
  // setas em volta do jogador: vermelha = quem está atacando, amarela = mochila perdida
  const seta=(o,c,min)=>{const dx=o.x-S.x,dy=o.y-S.y,d=hyp(dx,dy);if(d<min)return;g.save();g.translate((S.x-ox)*zoom,(S.y-20-oy)*zoom);g.rotate(Math.atan2(dy,dx));g.translate(72*zoom,0);ph(g,'M20 0L-8-15-1 0-8 15z','#34160f');ph(g,'M15 0L-4-10 1 0-4 10z',c);g.restore()};
  if(aqui())seta(S.grave,'#ffc21f',110);for(const e of en)if(e.ag&&hyp(e.x-S.x,e.y-S.y)<600)seta(e,'#ff4a2a',70);{const a=alvoEv();if(a)seta(a,'#4fc3e8',130);for(const a of alvosH())seta(a,a.c,130)}
  if(guiaM&&!obra)seta(guiaM,'#8fd04a',95);
  if(joy?.on){g.globalAlpha=.4;el(g,joy.x,joy.y,52,52,'#34160f');g.globalAlpha=.85;el(g,joy.x+joy.dx*38,joy.y+joy.dy*38,25,25,'#f6e6c6');g.globalAlpha=1}
}
let uiT=0;
function hud(){
  if(!panel)historia();
  const b=(id,v,t)=>{const e=$(id);e.querySelector('i').style.width=`calc(${clamp(v,0,100)}% - ${clamp(v,0,100)*.06}px)`;e.querySelector('b').textContent=t};
  b('bhp',S.hp,Math.ceil(S.hp));b('bfo',S.food,Math.ceil(S.food));b('bwa',S.water,Math.ceil(S.water));b('bxp',S.xp/xpMax()*100,`${S.xp}/${xpMax()}`);$('bxp').querySelector('em').textContent='Nível '+S.lvl;if(panel=='bag'){b('mhp',S.hp,Math.ceil(S.hp));b('mfo',S.food,Math.ceil(S.food));b('mwa',S.water,Math.ceil(S.water))}
  const t=S.clock%DIA,r=Math.ceil(t<NOITE?NOITE-t:DIA-t);$('onde').textContent=`${REGIOES[Z.id].n}${nvT(Z.id,Z.nv)}, dia ${dia(S.clock)}. ${t<NOITE?'Anoitece':'Amanhece'} em ${r/60|0}:${String(r%60).padStart(2,'0')}`;const h=txtH();$('horda').textContent=h;$('horda').className=/^Pr/.test(h)?'':'ja';
  const m=MISSOES[S.m],pq=!m&&S.ct.vitoria&&(S.ped||[]).find(p=>!pedOk(p))||null;$('quest').hidden=!m&&!pq||!!obra;guiaM=alvoMissao();$('quest').lastChild.textContent=pq?'Toque para ver os pedidos':`Capítulo ${cap2()?2:1}. Toque para ver a dica`;if(pq)$('quest').firstChild.textContent=`Pedido: ${pedT(pq)} (${pedQ(pq)}/${pq.n})`;
  $('evento').hidden=!S.ev;if(S.ev){const t=evTxt();if($('evento').textContent!=t)$('evento').textContent=t;$('evento').style.setProperty('--ev',EVENTOS[S.ev.k].cor)}
  {const n=S.ct.vitoria?(S.ped||[]).filter(pedOk).length+(S.pac?.length?1:0):0;$('tPed').hidden=!S.ct.vitoria;$('tPed').textContent=n?`Pedidos (${n})`:'Pedidos'}
  if(m)$('quest').firstChild.textContent=m[0]+(m[2]>1?` (${Math.min(m[2],S.ct[m[1]]||0)}/${m[2]})`:'');
  const a=desenha.a;$('bUse').textContent=a?a.nome:'Usar';$('bUse').disabled=!a;
  const w2=S.eq.w2,I2=w2&&ITENS[w2.id],k2=w2?w2.id+(I2.amo?tem(I2.amo):''):'',e=$('bTroca');e.hidden=!w2;if(e.dataset.k!=k2){e.dataset.k=k2;if(w2){e.setAttribute('aria-label','Trocar para '+I2.n);e.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true">${I2.s}</svg>${I2.amo?`<b>${tem(I2.amo)}</b>`:''}`}}
}
function alvoMissao(){
  const m=MISSOES[S.m];if(!m||S.m>9)return null;const[t,id]=[m[1][0],m[1].slice(2)];
  const nos=(ks,b)=>{let o=null,bd=1e9;for(const n of Z.nodes){const T=COISAS[n.k].tool;if(!ks.includes(n.k)||!vivo(n)||(T&&!temT(T)))continue;const d=hyp(n.x-S.x,n.y-S.y);if(d<bd){bd=d;o=n}}if(b)for(const e of en)if(e.k==b){const d=hyp(e.x-S.x,e.y-S.y);if(d<bd){bd=d;o=e}}return o};
  const falta=c=>{for(const k in c)if(tem(k)<c[k])return FONTES[k]?nos(...FONTES[k]):null;return null};
  if(t=='g')return nos(...FONTES[id]);if(t=='k')return nos([],id=='javali'?id:'lento');
  if(id=='carne'){if(Z.id=='abrigo')for(const k in S.base.st){const f=S.base.st[k].f;if(f&&(f.p.carne||f.L.includes('carne'))){const[x,y]=k.split(',');return{x:x*C+24,y:y*C+24}}}const f=falta({carnec:1,madeira:1});if(f||Z.id!='abrigo')return f;for(const k in S.base.st)if(S.base.st[k].t=='fogueira'){const[x,y]=k.split(',');return{x:x*C+24,y:y*C+24}}return null}
  if(t=='b')return falta(OBRAS[id].c);if(t=='c'||t=='e'){if(temT(id))return null;const q=RECEITAS.find(q=>q.id==id);return q&&falta(q.c)}
  return null;
}
let guiaM=null;
const bAutoUI=()=>$('bAuto').classList.toggle('on',auto);
let last=0;
/* ---------- visual 3D: carrega em segundo plano; enquanto isso, ou se falhar, vale o 2D ---------- */
const st3=()=>{const ab=VIS=='3d'&&!em3()&&!erro3,m=ab?`Preparando o visual 3D: ${Math.round(prog3*100)}%`:erro3,e=$('v3'),b=$('m3');if(e)e.textContent=m;if(b)b.textContent=m;$('pg3').hidden=!ab;$('pg3').firstChild.style.width=prog3*100+'%';
  if(espera){$('bGo').textContent=ab?'Entrando…':'Continuar';$('b2d').hidden=!ab;if(!ab)entraJogo()}};
function falha3(m){if(window.M3D)M3D.pronto=false;erro3=m+'. O jogo segue no visual 2D.';st3();if(playing)aviso(erro3)}
let indo3=null;
function liga3(){if(VIS!='3d'||indo3||em3())return;erro3='';prog3=0;st3();indo3=import('./mundo3d.js').then(()=>M3D.abre(p=>{prog3=p;st3()})).then(()=>{M3D.caiu=()=>falha3('O visual 3D parou');M3D.voltou=()=>{erro3='';st3();if(playing)aviso('Visual 3D de volta')};st3();if(playing){aviso('Visual 3D pronto');perguntaRosto()}}).catch(e=>{console.error(e);falha3('Este aparelho não abriu o visual 3D')}).finally(()=>indo3=null)}
const perguntaRosto=()=>{if(em3()&&S.rosto==null&&!panel&&!en.some(e=>e.ag))painel('rosto')};
let somW=0;
function somQuadro(dt){if(!window.SOM)return;const cx=cel(S.x),cy=cel(S.y),k=key(cx,cy),t=S.clock%DIA;let fogo=1e9;const portas=[];
  if(Z.id=='abrigo')for(const q in S.base.st){const s=S.base.st[q];if(s.t!='fogueira'&&s.t!='forno'&&!ehPorta(s.t))continue;const[x,y]=q.split(','),d=hyp(x*C+24-S.x,y*C+24-S.y);if(ehPorta(s.t))portas.push([q,d<52]);else fogo=Math.min(fogo,d)}
  SOM.quadro({S,Z,en,T,anda:walk>0&&walk!=somW,pausa:!!panel,pe:em3()?M3D.pe:null,portas,fogo,chuva:temEv('chuva'),agua:Z.lago?Math.max(0,hyp(Z.lago.x-S.x,Z.lago.y-S.y)-140):1e9,noite:t>NOITE?Math.min(1,.4+(t-NOITE)/25,(DIA-t)/20):clamp((t-NOITE+30)/75,0,.4),
    piso:Z.id=='abrigo'&&S.base.fl[k]?'madeira':Z.piso.some(p=>cx>=p[0]&&cy>=p[1]&&cx<p[0]+p[2]&&cy<p[1]+p[3])?'pedra':'chao'},dt);somW=walk}
function quadro(t){requestAnimationFrame(quadro);const dt=Math.min(.05,(t-last)/1000);last=t;if(!playing){const v=em3()&&!$('start').hidden;if($('c3').hidden==v)$('c3').hidden=!v;$('start').classList.toggle('viva',v);if(v)try{M3D.capa(dt,capaS)}catch(e){console.error(e);falha3('O visual 3D parou')}window.SOM?.capa();return}if(!Z)return;if(!panel)passo(dt);else if(panel=='forno')fornoAberto(dt);desenha(dt);if(Z)somQuadro(dt);if((uiT+=dt)>.12){uiT=0;hud();legenda()}}

/* ---------- painéis ---------- */
let sel=null,bau=null,estacao=null;
// construção do painel aberto, para o botão fixo no topo
const pecaP=p=>p=='bau'?bau:p=='horta'?hortaS:p=='forno'?fornoS:p=='recicla'||p=='oficina'||p=='craft'&&estacao?mesaS:null;
function reposiciona(){const s=pecaP(panel),k=s&&ondeSt(s);if(!k||!guardaObra(k,1))return;fecha();obra=s.t;obraTxt()}
function open(p,t,h){if(p!='reg'&&p!='fim'&&!/^(bag|craft|build|map|menu)$/.test(p))window.SOM?.calaFala();if(p!=panel){capt=null;tecAv=''}panel=p;hold={};joy=null;keys={};$('ptitle').textContent=t;$('pbody').innerHTML=h;$('veil').hidden=false;$('mst').hidden=p!='bag';$('rep').hidden=!pecaP(p);if(p=='bag')hud();$('pclose').hidden=p=='sync'||p=='janela'}
function fecha(){if(panel=='sync'||panel=='janela')return;if((panel=='reg'||panel=='fim')&&!segue)window.SOM?.calaFala();segue=false;capt=null;panel=null;sel=null;$('veil').hidden=true;hud();save()}
const slot=(s,i,l)=>s?`<button class="slot ${sel&&sel[0]==l&&sel[1]==i?'sel':''}" data-s="${l}:${i}" aria-label="${ITENS[s.id].n}, ${s.n}"><svg viewBox="0 0 24 24">${ITENS[s.id].s}</svg>${ITENS[s.id].dur?`<u><i style="width:${s.d/ITENS[s.id].dur*100}%"></i></u>`:s.n>1?`<b>${s.n}</b>`:''}</button>`:'<div class="slot"></div>';
const grade=(L,m,l)=>`<div class="grid">${Array.from({length:Math.max(m,L.length)},(_,i)=>slot(L[i],i,l)).join('')}</div>`;
// tudo o que leva este item: receitas à mão, na fogueira, no forno e construções
const usos=id=>[...RECEITAS.map((r,i)=>({c:r.c,l:r.l,n:ITENS[r.id].n+(r.q?` (${r.q})`:''),s:ITENS[r.id].s,st:r.st,a:'c'+i})),...Object.keys(OBRAS).map(k=>({c:OBRAS[k].c,l:OBRAS[k].l,n:OBRAS[k].n,s:OBRAS[k].s,st:'obra',a:'o'+k}))].filter(u=>u.c[id]).sort((a,b)=>(a.l>S.lvl)-(b.l>S.lvl)||pode(b.c)-pode(a.c)||a.l-b.l);
let usoId='';
const linhaUso=u=>{const ok=pode(u.c),lv=S.lvl>=u.l,on=u.st=='obra'?'Construção, no abrigo':u.st?`Feito ${ONDE_FAZ[u.st]}`:'Feito à mão, em Criar',b=!lv||!u.st||u.st=='obra'&&Z.id=='abrigo';return`<div class="row"><div class="ic"><svg viewBox="0 0 24 24">${u.s}</svg></div><div>${u.n}<small>${on}</small>${custoI(u.c)}</div>${b?`<button class="btn" data-a="${u.a}" ${ok&&lv?'':'disabled'}>${!lv?'Nível '+u.l:u.st?'Colocar':'Criar'}</button>`:'<span></span>'}</div>`};
const linha=(ic,n,d,c,l,a,b)=>{const ok=pode(c),lv=S.lvl>=l;return`<div class="row"><div class="ic"><svg viewBox="0 0 24 24">${ic}</svg></div><div>${n}<small>${d}</small>${custoI(c)}</div><button class="btn" data-a="${a}" ${ok&&lv?'':'disabled'}>${lv?b:'Nível '+l}</button></div>`};
let avC='',avU='';const retratoAv=()=>{const c=JSON.stringify([S.rosto,Object.values(S.eq).map(q=>q?.id)]);if(c!=avC){avU=M3D.avatar(S);avC=c}return avU};
/* ---------- teclas: cada ação tem dois espaços, de teclado ou de mouse; ficam salvas neste computador ---------- */
const ACOES={cima:'Andar para cima',baixo:'Andar para baixo',esq:'Andar para a esquerda',dir:'Andar para a direita',atk:'Atacar',use:'Usar',troca:'Trocar de arma',auto:'Auto',bag:'Mochila',craft:'Criar',build:'Construir',map:'Mapa'};
const PADRAO={cima:['w',''],baixo:['s',''],esq:['a',''],dir:['d',''],atk:[' ','mouse0'],use:['e','mouse2'],troca:['r',''],auto:['q',''],bag:['i',''],craft:['c',''],build:['b',''],map:['m','']};
let TEC=structuredClone(PADRAO),capt=null,tecAv='',ultP='';
try{const t=JSON.parse(localStorage.getItem('cv-teclas'));if(t&&!t.troca)t.troca=['rfxztgv1'.split('').find(k=>!Object.values(t).flat().includes(k))||'0',''];if(t&&Object.keys(PADRAO).every(k=>Array.isArray(t[k])&&t[k].length==2&&t[k].every(x=>typeof x=='string')&&t[k].some(x=>x)))for(const k in PADRAO)TEC[k]=t[k]}catch{}
const acaoDe=k=>k?Object.keys(TEC).find(a=>TEC[a].includes(k)):null;
const nomeT=k=>({'':'Vazio',' ':'Espaço',mouse0:'Mouse esquerdo',mouse1:'Mouse do meio',mouse2:'Mouse direito',enter:'Enter',tab:'Tab',shift:'Shift',backspace:'Apagar',delete:'Delete',capslock:'Caps Lock'})[k]??(k.length==1?k.toUpperCase():k[0].toUpperCase()+k.slice(1));
const temMouse=()=>matchMedia('(any-pointer:fine)').matches;
const html=t=>t.replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`);
const teclas=()=>!temMouse()?'':`<h3>Teclas</h3><p style="font-weight:500">Clique num espaço e aperte a tecla. Para usar o mouse, clique de novo no mesmo espaço com o botão que quiser. Delete esvazia e Esc cancela.</p><div class="tc">${Object.keys(ACOES).map(a=>`<span>${ACOES[a]}</span>${[0,1].map(i=>{const c=capt&&capt[0]==a&&capt[1]==i;return`<button data-a="k:${a}:${i}" class="${c?'on':TEC[a][i]?'':'vz'}" aria-label="${ACOES[a]}, ${i?'segunda':'primeira'} tecla: ${html(nomeT(TEC[a][i]))}">${c?'Aperte…':html(nomeT(TEC[a][i]))}</button>`}).join('')}`).join('')}</div><p id="tav" role="status">${html(tecAv)}</p><div class="stk"><button class="btn alt" data-a="kpadrao">Voltar ao padrão</button></div><p style="margin-top:10px;font-weight:500">As setas sempre servem para andar e o Esc sempre fecha a janela ou abre o Menu. No modo Construir, o botão esquerdo coloca as peças.</p>`;
function salvaT(){try{localStorage.setItem('cv-teclas',JSON.stringify(TEC))}catch{}}
// se a tecla já tem dono, as duas ações trocam entre si
function poeTecla(k){const[a,i]=capt,v=TEC[a][i];capt=null;tecAv='';
  if(k=='delete'){if(TEC[a][1-i]){TEC[a][i]='';salvaT()}else tecAv=`${ACOES[a]} precisa de pelo menos uma tecla.`}
  else if(k!='escape'){if(!/^mouse/.test(k)&&(k.startsWith('arrow')||/^(control|alt|altgraph|meta|os|dead|process|unidentified|contextmenu|f\d+)$/.test(k)))tecAv=k.startsWith('arrow')?'As setas já servem para andar. Escolha outra.':'Essa tecla não pode ser usada. Escolha outra.';
    else{const o=acaoDe(k);if(o&&k!=v){const j=TEC[o].indexOf(k);if(o!=a&&!v&&!TEC[o][1-j]){tecAv=`${nomeT(k)} é a única tecla de ${ACOES[o]}. Troque aquela primeiro.`;return painel(panel)}TEC[o][j]=v;if(o!=a)tecAv=`${nomeT(k)} era de ${ACOES[o]}, que agora ${v?'usa '+nomeT(v):'ficou só com '+nomeT(TEC[o][1-j])}.`}TEC[a][i]=k;salvaT()}}
  painel(panel)}
addEventListener('keydown',e=>{if(!capt)return;e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)poeTecla(e.key.toLowerCase())},true);
let comeu=false;
document.addEventListener('pointerdown',e=>{ultP=e.pointerType;comeu=false;if(!capt)return;const b=e.target.closest?.(`[data-a="k:${capt[0]}:${capt[1]}"]`);if(b&&e.pointerType=='mouse'&&e.button<3){e.preventDefault();e.stopPropagation();comeu=true;poeTecla('mouse'+e.button)}else{capt=null;if(!e.target.closest?.('button'))painel(panel)}},true);
document.addEventListener('click',e=>{if(comeu){comeu=false;e.preventDefault();e.stopPropagation()}},true);
const volumes=()=>window.SOM?`<h3>Som</h3><div class="vo">${[['ef','Efeitos'],['am','Ambiente'],['mu','Música'],['vo','Narração']].map(([k,n])=>`<label for="v_${k}">${n}</label><input type="range" id="v_${k}" min="0" max="100" value="${Math.round(SOM.vol[k]*100)}">`).join('')}</div>`:'';
$('pbody').addEventListener('input',e=>{const m=/^v_(ef|am|mu|vo)$/.exec(e.target.id);if(m)SOM.ajusta(m[1],e.target.value/100)});
$('pbody').addEventListener('change',e=>{if(e.target.id=='v_ef')toca('machado')});
const ajustes=()=>`${volumes()}<h3>Progresso</h3><p style="font-weight:500">Leve seu jogo ${APP?'para o Claude ou para outro aparelho':'para o app do celular'} com um código.</p><div class="stk"><button class="btn alt" data-a="p:prog">Levar progresso</button></div>${APP?`<p style="font-weight:500;font-size:14px">Medidas da tela: ${medidas()}</p>`:''}<h3>Visual</h3><div class="stk">${[['3d','3D'],['real','2D realista'],['ilu','Ilustrado']].map(([k,n])=>`<button class="btn ${VIS==k?'':'alt'}" data-a="x${k}" aria-pressed="${VIS==k}">${n}</button>`).join('')}</div><p id="m3" style="margin-top:8px;font-weight:500"></p>${teclas()}<h3>Como jogar</h3><p style="font-weight:500">No celular, arraste o dedo na tela para andar. Toque nas barras de vida, fome e sede para se curar, comer ou beber na hora. O botão Auto coleta sozinho o que estiver perto.</p><p style="font-weight:500">No computador, jogue com teclado e mouse. Você pode trocar as teclas nesta mesma tela.</p><p style="font-weight:500">A cada ${HORDA} dias, à noite, uma horda ataca o abrigo, se você estiver nele.</p><p style="font-weight:500">Quase todo dia acontece um evento surpresa. O aviso aparece embaixo dos botões do alto: toque nele para saber mais. Depois de vencer a horda do rádio, o posto manda três pedidos por dia.</p><p style="font-weight:500">Gigantes e o Colosso avisam cada golpe com uma área marcada no chão. Saia dela, espere o chefe cansar e ataque: cansado, ele sofre 50% a mais de dano. As hordas crescem com os dias. Depois delas, conserte o abrigo em Construir.</p><h3>Créditos</h3><p style="font-weight:500;font-size:14px">Javali feito a partir de "Pig", de Polyfork (polyfork.dev/asset/pig-base), licença CC BY 4.0, com alterações. Galinha e peru feitos a partir de "Chicken", de Polyfork (polyfork.dev/asset/chicken-base), licença CC BY 4.0, com alterações. Texturas de chão do Babylon.js (CC BY 4.0). Corpo humano do MakeHuman e animações de Quaternius (CC0). Motor 3D e textura de madeira: three.js (MIT). Vozes da narração geradas com Kokoro-82M (Apache 2.0). Efeitos sonoros de Kenney e de autores do OpenGameArt e do Freesound (CC0).</p>`;
function painel(p,x){
  const top=$('pbody').scrollTop,same=panel==p;
  if(p=='bag'){
    const s=sel&&(sel[0]=='q'?S.eq[sel[1]]:S.bag[sel[1]]),I=s&&ITENS[s.id];
    const ef=I&&[I.heal&&`+${I.heal} vida`,I.food&&`+${I.food} fome`,I.water&&`+${I.water} sede`,I.hurt&&`-${I.hurt} vida`,I.dmg&&`Dano ${I.dmg}, resta ${s.d} usos${I.amo?`, usa ${ITENS[I.amo].n.toLowerCase()} (${tem(I.amo)})`:''}`,I.arm&&`${TRAJES[I.tj].n}, reduz ${String(+(I.arm*100).toFixed(1)).replace('.',',')}% do dano`,I.bag&&`Mais ${I.bag} espaços`,I.nota].filter(Boolean).join(', ');
    open(p,'Mochila',`${em3()?`<div class="av"><img alt="Seu personagem" src="${retratoAv()}">`:''}<div class="eq">${[['w','Na mão'],['w2','Secundária'],...Object.entries(PECAS).map(([k,v])=>[k,v.n]),['bag','Mochila']].map(([k,n])=>`<div>${slot(S.eq[k],k,'q')}${n}</div>`).join('')}</div>${em3()?'</div>':''}<p style="margin:0 0 8px;font-weight:500">Proteção total: ${Math.round(protecao()*100)}%${conjunto(S)?`, ${TRAJES[conjunto(S)].n.toLowerCase()} completo`:''}</p>
    <div id="info">${s?`<p>${I.n}${ef?`<br><span style="font-weight:500">${ef}</span>`:''}</p>${sel[0]=='q'?`${sel[1]=='w2'?'<button class="btn" data-a="namao">Pôr na mão</button>':''}<button class="btn alt" data-a="tirar">Tirar</button>`:`${movel(s.id)?'<button class="btn" data-a="porbau">Colocar no abrigo</button>':''}${serve(I)?`<button class="btn" data-a="usar">${I.dur||I.arm||I.bag?'Equipar':'Usar'}</button>`:''}${I.w?'<button class="btn" data-a="sec">Secundária</button>':''}<button class="btn alt" data-a="jogar">Descartar</button>`}${usos(s.id).length?`<button class="btn alt" data-a="usos">Serve para criar (${usos(s.id).length})</button>`:''}`:`<p>${S.bag.length?'Toque num item para ver o que dá para fazer.':'Sua mochila está vazia. Comece pegando galhos e pedrinhas no chão.'}</p>`}</div>${grade(S.bag,cap(),'b')}`);
  }else if(p=='usos'){
    const L=usos(usoId);open(p,ITENS[usoId].n+' serve para',`<p style="font-weight:500">Você tem ${tem(usoId)} na mochila. Em vermelho, o material que falta.</p>${L.map(linhaUso).join('')}<div class="stk"><button class="btn alt" data-a="p:bag">Voltar à mochila</button></div>`);
  }else if(p=='craft'){
    estacao=x||null;open(p,estacao?OBRAS[estacao].n:'Criar',RECEITAS.map((r,i)=>[r,i]).filter(([r])=>!r.tj).sort((a,b)=>(a[0].l>S.lvl)-(b[0].l>S.lvl)||a[0].l-b[0].l).concat(RECEITAS.map((r,i)=>[r,i]).filter(([r])=>r.tj)).map(([r,i])=>(r.st||null)==estacao?(r.id.endsWith('_cab')?`<h3 class="tj">${TRAJES[r.tj].n}<small>Completo reduz ${Math.round(TRAJES[r.tj].arm*100)}% do dano</small></h3>`:'')+linha(ITENS[r.id].s,ITENS[r.id].n+(r.q?` (${r.q})`:''),r.d,r.c,r.l,'c'+i,'Criar'):'').join('')+(estacao?'':'<p style="margin-top:12px;font-weight:500">O resto se faz em lugares próprios, que você coloca em Construir. Comida e couro curtido: fogueira. Carvão, barras e ferragem: forno. Arco, facão e ferramentas de ferro: mesa de marcenaria. Trajes e mochilas: mesa de costura. Kit médico: mesa médica. Armas de fogo e munição: bancada de armas.</p>'));
  }else if(p=='build'){
    if(Z.id!='abrigo')return aviso('Só dá para construir no abrigo');
    const nG=gastas().length;open(p,'Construir',(nG?`<div class="stk" style="margin:0 0 10px"><button class="btn" data-a="p:conserto">Consertar abrigo (${nG})</button></div>`:'')+Object.keys(OBRAS).map(k=>linha(OBRAS[k].s,OBRAS[k].n,OBRAS[k].d,custoO(k),custoO(k)[k]?1:OBRAS[k].l,'o'+k,'Colocar')).join('')+'<div class="stk"><button class="btn alt" data-a="oguardar">Mudar de lugar</button><button class="btn red" data-a="odemolir">Demolir</button></div>');
  }else if(p=='map'){
    const cores={abrigo:['#c67a48','fogueira'],mata:['#6f8a3c','madeira'],pedreira:['#a08474','minerio'],cidade:['#77706c','circuito'],vale:['#6b6a4e','gasolina']};
    const cards=Object.keys(REGIOES).map(k=>{const R=REGIOES[k],ic=`<div class="ic" style="background:${cores[k][0]}"><svg viewBox="0 0 24 24">${(ITENS[cores[k][1]]||OBRAS[cores[k][1]]).s}</svg></div>`,per=(S.grave?.z==k?`<small class="no">Sua mochila perdida está aqui${k!='vale'&&S.grave.nv>1?', no nível '+S.grave.nv:''}</small>`:'')+(S.ev?.k=='caixa'&&S.ev.z==k?`<small class="ev">Suprimentos caíram aqui: ${evFalta()}</small>`:S.ev?.k=='merc'&&k=='abrigo'?`<small class="ev">Comerciante no abrigo: ${evFalta()}</small>`:'');
      if(k=='abrigo')return`<div class="row">${ic}<div>${R.n}<small>${R.d}</small>${per}</div><button class="btn" data-a="vabrigo" ${Z.id==k?'disabled':''}>${Z.id==k?'Você está aqui':'Voltar'}</button></div>`;
      if(k=='vale'){const aq=Z.id==k,m=motoPronta(),l=S.lvl>=R.l;return`<div class="row">${ic}<div>${R.n}<small>${m?R.d+` Gasta 1 galão de gasolina. Você tem ${tem('gasolina')}.`:'Longe demais para ir a pé.'}</small>${per}</div><button class="btn nv3" data-a="vvale:4" ${aq||!m||!l||!tem('gasolina')?'disabled':''}>${aq?'Você está aqui':!l?'Nível '+R.l:!m?'Sem moto':'Ir de moto'}</button></div>`}
      return`<div class="row" style="grid-template-columns:50px minmax(0,1fr)">${ic}<div>${R.n}<small>${R.d}</small>${per}<div class="nvs">${[1,2,3].map(n=>{const q=ACESSO[k][n-1],ok=S.lvl>=q,aq=Z.id==k&&Z.nv==n;return`<button class="btn nv${n}" data-a="v${k}:${n}" ${ok&&!aq?'':'disabled'}>Nível ${n}<small>${aq?'Você está aqui':ok?PERIGO[n].n:'Requer nível '+q}</small></button>`}).join('')}</div></div></div>`}).join('');
    open(p,'Mapa',`<p style="font-weight:500">Viajar gasta 6 de fome e 8 de sede. Nos níveis 2 e 3 os infectados são mais fortes, mas tudo rende mais e aparecem materiais raros.</p>${cards}`);
  }else if(p=='forno'){telaForno(x);
  }else if(p=='recicla'){telaRec();
  }else if(p=='oficina'){telaOficina();
  }else if(p=='diario'){telaDiario();
  }else if(p=='jogos'){telaJogos();
  }else if(p=='conserto'){telaConserto();
  }else if(p=='pedidos'){telaPed();
  }else if(p=='merc'){telaMerc();
  }else if(p=='evento'){telaEv();
  }else if(p=='horta'){
    hortaS=x||hortaS;open(p,'O que plantar?',`<p style="font-weight:500">A colheita devolve pelo menos 1 semente.</p>${Object.keys(PLANTAS).map(k=>{const q=PLANTAS[k],n=tem(k);return`<div class="row"><div class="ic"><svg viewBox="0 0 24 24">${ITENS[q.g].s}</svg></div><div>${ITENS[q.g].n} (${q.q})<small>${q.t/60} minutos. ${n?'':'Onde achar a semente: '+q.o+'.'}</small><div class="ing"><span class="${n?'':'no'}"><svg viewBox="0 0 24 24" aria-hidden="true">${ITENS[k].s}</svg>${ITENS[k].n} <b>${n}/1</b></span></div></div><button class="btn" data-a="semear:${k}" ${n?'':'disabled'}>Plantar</button></div>`}).join('')}`);
  }else if(p=='bau'){
    bau=x||bau;open(p,principal(bau.it)?OBRAS[bau.t].n+': '+ITENS[principal(bau.it)].n.toLowerCase():OBRAS[bau.t].n,`<div class="tit"><h3>No baú</h3><button class="org" data-a="organiza" aria-label="Organizar o baú" title="Organizar o baú" ${bau.it.length>1?'':'disabled'}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h11M3 12h8M3 18h5M18 5v13M14.500 14.500L18 18l3.500-3.500"/></svg></button></div>${grade(bau.it,capB(bau),'c')}${bau.it.length?'<p style="margin:8px 0 12px;font-weight:500">Para reposicionar o baú, tire tudo de dentro dele.</p>':''}<div class="tit" style="margin-top:14px"><h3>Na mochila</h3>${botaoG()}</div>${grade(S.bag,cap(),'b')}<p style="margin-top:12px;font-weight:500">Toque num item para passar de um lado para o outro.</p>${bau.t=='bau'?melhoraUI():''}`);
  }else if(p=='menu'){
    open(p,'Menu',`<p id="mstat"></p><div class="stk"><button class="btn" data-a="salvar">Salvar agora</button><button class="btn alt" data-a="som">Som: ${S.mudo?'desligado':'ligado'}</button>${em3()?'<button class="btn alt" data-a="p:rosto">Trocar o rosto</button>':''}<button class="btn alt" data-a="p:jogos">Meus jogos</button></div>
    ${ajustes()}`);$('mstat').textContent=stTxt;st3();
  }else if(p=='prog'){
    telaProg();
  }else if(p=='inicio'){
    open(p,'Ajustes',ajustes());st3();
  }else if(p=='rosto'){
    if(!em3())return painel('menu');open(p,'Escolha seu rosto',`<p style="font-weight:500">Vale com qualquer roupa. Dá para trocar depois em Menu.</p><div class="rs">${M3D.rostos().map((u,i)=>`<button data-a="r${i}" aria-pressed="${(S.rosto||0)==i}"><img alt="Rosto ${i+1}" src="${u}"></button>`).join('')}</div>`);
  }
  if(same)$('pbody').scrollTop=top;
}
$('bRep').onclick=reposiciona;$('pbody').onclick=ev=>{const b=ev.target.closest('button');if(!b||b.disabled)return;const a=b.dataset.a;
  if(b.dataset.s){let[l,i]=b.dataset.s.split(':');if(l!='q')i=+i;
    if(panel=='bau'){const de=l=='c'?bau.it:S.bag,pa=l=='c'?S.bag:bau.it,s=de[i],r=poe(pa,l=='c'?cap():capB(bau),s.id,s.n,s.d);if(r==s.n)aviso('Sem espaço');if(r)s.n=r;else de.splice(i,1);toca('pega');return painel('bau')}
    sel=sel&&sel[0]==l&&sel[1]===i?null:[l,i];return painel('bag')}
  if(!a)return;
  if(a.startsWith('p:')){sel=null;if(a=='p:build'&&Z.id!='abrigo')return aviso('Volte ao abrigo pelo mapa para construir');return painel(a.slice(2))}
  if(a=='ouve')return ouve();if(a=='anda'){segue=true;return fecha()}if(a.startsWith('reg:'))return leReg(a.slice(4));if(a.startsWith('fq:')){const q=a.split(':');return mudaQt(+q[1],q[2])}if(a.startsWith('fun:')){const q=a.split(':');return funde(+q[1],+q[2])}if(a=='frec')return recolheF();if(a.startsWith('rec:'))return recicla(+a.slice(4));if(a=='mabre')return abrePlanta();if(a=='mchassi')return criaChassi();if(a.startsWith('mi:'))return instala(a.slice(3));
  if(a=='kpadrao'){TEC=structuredClone(PADRAO);salvaT();tecAv='Teclas de volta ao padrão.';return painel(panel)}
  if(a.startsWith('k:')){const[,q,i]=a.split(':');capt=[q,+i];tecAv='';return painel(panel)}
  if(a=='usar'){const s=S.bag[sel[1]],I=ITENS[s.id];usa(sel[1]);if(!(I.food||I.water||I.heal)||S.bag[sel[1]]!==s)sel=null;painel('bag')}// comida, água e curativo seguem selecionados até acabar a pilha
  else if(a.startsWith('semear:')){const k=a.slice(7);if(tem(k)&&hortaS&&!hortaS.p){tira(k,1);hortaS.p=k;hortaS.c=S.clock;toca('folhas');aviso('Você plantou: '+ITENS[k].n.toLowerCase())}fecha()}
  else if(a=='guardatudo')guardaTudo();
  else if(a=='conserta')conserta();
  else if(a=='esquece'){delete S.base.cai;delete S.base.cr;save();painel('conserto')}
  else if(/^pedido\d$/.test(a))pedRecebe(+a[6]);
  else if(a=='pacote')pacRecebe();
  else if(/^troca\d$/.test(a))troca2(+a[5]);
  else if(a=='organiza'){organiza(bau.it);toca('caixa');save();painel('bau')}
  else if(a=='melhorabau')melhoraBau();
  else if(a=='porbau'){if(Z.id!='abrigo')return aviso('Volte ao abrigo para colocar');obra=S.bag[sel[1]].id;fecha();obraTxt()}
  else if(a=='sec'){usa(sel[1],'w2');sel=null;painel('bag')}
  else if(a=='namao'){[S.eq.w,S.eq.w2]=[S.eq.w2,S.eq.w||null];sel=null;toca('faca');painel('bag')}
  else if(a=='usos'){usoId=(sel[0]=='q'?S.eq[sel[1]]:S.bag[sel[1]]).id;painel('usos')}
  else if(a=='jogar'){S.bag.splice(sel[1],1);sel=null;painel('bag')}
  else if(a=='tirar'){const k=sel[1];if(S.bag.length>=(k=='bag'?15:cap()))return aviso('Sem espaço na mochila');S.bag.push(S.eq[k]);S.eq[k]=null;sel=null;painel('bag')}
  else if(a=='fechar')fecha();
  else if(a=='salvar'){save();aviso('Jogo salvo')}
  else if(a=='som'){S.mudo=!S.mudo;painel('menu')}
  else if(a[0]=='x'){VIS=a.slice(1);try{localStorage.setItem('cv-visual',VIS)}catch{}if(S&&VIS!='3d')S.real=VIS=='real';liga3();painel(playing?'menu':'inicio')}
  else if(/^r\d$/.test(a)){S.rosto=+a[1];save();fecha()}
  else if(a=='copiacod')copiaCod();
  else if(a=='lecod')lerCod();
  else if(a=='usacod')assume(trazido);
  else if(a=='desfazcod')assume(guardado());
  else if(/^copia\d$/.test(a)){const c=copias[a[5]];if(c){trazido=c.s;const s=atual();open('trazer','Voltar para esta cópia?',`<p>A cópia está no <b>${quem(c.s)}</b>.${s?gidDe(s)!=gidDe(c.s)?` O jogo em uso, no <b>${quem(s)}</b>, fica guardado em Meus jogos.`:` Ela vai substituir o jogo daqui, que está no <b>${quem(s)}</b>. Dá para desfazer.`:''}</p><div class="stk"><button class="btn" data-a="usacod">Voltar para ela</button><button class="btn alt" data-a="p:prog">Cancelar</button></div>`)}}
  else if(a=='aqui')continuaAqui();
  else if(a=='zerar')confirma();
  else if(a=='zerarsim')trocaJogo(novo(0),true);
  else if(a.startsWith('jogo:')){const s=gav.j[a.slice(5)];if(s)trocaJogo(s,false)}
  else if(a.startsWith('apagaj:')){const s=gav.j[a.slice(7)];if(s)open('apagaj','Apagar este jogo?',`<p>O jogo do <b>${quem(s)}</b> será apagado deste aparelho e da nuvem. Isso não pode ser desfeito.</p><div class="stk"><button class="btn red" data-a="apagasim:${s.gid}">Apagar</button><button class="btn alt" data-a="p:jogos">Cancelar</button></div>`)}
  else if(a.startsWith('apagasim:')){const g=a.slice(9);if(g!=gidDe(atual())){delete gav.j[g];gav.x.push(g);gravaGav();aviso('Jogo apagado')}painel('jogos')}
  else if(a=='nao'){if(playing)painel('menu');else{panel=null;$('veil').hidden=true}}
  else if(a=='remoto'){if(gidDe(S)!=gidDe(remote))guardaJogo(S);S=remote;remote=null;frozen=false;panel=null;$('veil').hidden=true;comeca(false)}
  else if(a=='daqui'){if(gidDe(S)!=gidDe(remote))guardaJogo(remote);S.rev=Math.max(S.rev,remote.rev)+1;remote=null;frozen=false;panel=null;$('veil').hidden=true;save()}
  else if(a[0]=='c'){const r=RECEITAS[+a.slice(1)];if(!r||FOGO[r.st]||r.st=='oficina'||!pode(r.c))return;const copia=structuredClone(S.bag);for(const k in r.c)tira(k,r.c[k]);if(poe(S.bag,cap(),r.id,r.q||1)){S.bag=copia;return aviso('Mochila cheia')}conta('c_'+r.id);if(r.id=='carvao')conta('g_carvao');xp(6);aviso('Criado: '+ITENS[r.id].n);toca('cria');painel(panel=='usos'?'usos':'craft',estacao)}
  else if(a[0]=='o'){obra=a.slice(1);fecha();obraTxt()}
  else if(a[0]=='v'){if(en.some(e=>e.ag&&hyp(e.x-S.x,e.y-S.y)<330))return aviso('Há perigo perto demais para viajar');if(a=='vvale:4'){if(!motoPronta()||S.lvl<REGIOES.vale.l||!tem('gasolina'))return;tira('gasolina',1)}S.food=Math.max(0,S.food-6);S.water=Math.max(0,S.water-8);const[zi,zn]=a.slice(1).split(':');entra(zi,true,+zn||1);obraTxt();fecha();const fr=protecao()<[0,0,.25,.5,.6][Z.nv]||Z.nv>1&&(NV_ARMA[S.eq.w?.id]||0)<Math.min(2,Z.nv-1);aviso(REGIOES[Z.id].n+nvT(Z.id,Z.nv)+(fr?'. Seu equipamento é fraco para este lugar!':''))}
};
function confirma(){const a=atual();open('conf','Começar um novo jogo?',`<p>${a?`O jogo atual, no <b>${quem(a)}</b>, fica guardado. Para voltar a ele, abra o Menu e toque em <b>Meus jogos</b>.`:'Uma nova história começa agora.'}</p><div class="stk"><button class="btn" data-a="zerarsim">Começar novo jogo</button><button class="btn alt" data-a="p:jogos">Voltar</button></div>`)}
let hortaS=null;
function comeca(nova){S.gid=gidDe(S);separa(S);assumeDono();if(!nova)copia(S);
  // semente que foi parar no lugar da mochila grande volta para a mochila
  {const m=S.eq.bag;if(m&&!ITENS[m.id]?.bag){S.eq.bag=null;poe(S.bag,Math.max(cap(),S.bag.length+1),m.id,m.n||1)}}
  // hortas de antes das sementes ainda entregam o último pequi
  if(!S.vh){S.vh=1;for(const k in S.base.st){const s=S.base.st[k];if(s.t=='horta'&&!s.p)s.p='sem_pequi'}}playing=true;espera=false;if(VIS!='3d')S.real=VIS=='real';window.M3D?.fechaCapa?.();$('start').hidden=true;$('hud').hidden=false;panel=null;$('veil').hidden=true;entra(S.zona,nova);
  {const n=atualizaJogo();if(n)aviso(`A história começou: ${n} registros já estão no Diário`)}
  // devolução única a quem perdeu itens pelo erro do javali invisível
  if(!S.dev1){S.dev1=1;for(const[i,n]of[['machado',1],['picareta',1],['madeira',20],['pedra',10],['fruta',8],['bandagem',3]])poe(S.bag,cap(),i,n);S.hp=100;aviso('Devolvemos os itens perdidos com o erro do javali. Veja a mochila.')}
  obraTxt();hud();save();perguntaRosto()}

/* ---------- controles ---------- */
// clicar no jogo devolve o teclado a ele depois de usar o chat; um toque novo substitui o que se perdeu na troca de app
cv.onpointerdown=e=>{window.focus();if(e.isPrimary&&joy)joy=null;if(!playing||panel||joy)return;if(e.pointerType=='mouse'&&(e.button||!obra&&acaoDe('mouse0')))return;e.preventDefault();cv.setPointerCapture(e.pointerId);joy={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0,on:false}};
cv.onpointermove=e=>{if(!joy||joy.id!=e.pointerId)return;const dx=e.clientX-joy.x,dy=e.clientY-joy.y,d=hyp(dx,dy);if(d>10)joy.on=true;const m=Math.max(46,d);joy.dx=dx/m;joy.dy=dy/m};
const solto=e=>{if(!joy||joy.id!=e.pointerId)return;const t=!joy.on&&e.type=='pointerup';joy=null;if(t&&obra){if(em3()){const[a,b]=M3D.chao(e.clientX,e.clientY);return tocaObra(cel(a),cel(b))}const[ox,oy]=desenha.o;tocaObra(cel(e.clientX/zoom+ox),cel(e.clientY/zoom+oy))}};
cv.onpointerup=cv.onpointercancel=solto;
for(const[i,k]of[['bAtk','atk'],['bUse','use']]){const b=$(i);b.onpointerdown=e=>{e.preventDefault();hold[k]=true;k=='atk'?atacar():usar()};b.onpointerup=b.onpointercancel=b.onpointerleave=()=>hold[k]=false}
const togAuto=()=>{auto=!auto;autoT=null;bad.clear();bAutoUI()};$('bAuto').onclick=togAuto;$('bTroca').onpointerdown=e=>{e.preventDefault();troca()};$('bTroca').onclick=e=>{if(!e.detail)troca()};
$('quest').onclick=()=>{const m=MISSOES[S.m],d=DICAS[S.m];if(!m&&S.ct.vitoria)return painel('pedidos');if(m)open('dica',m[0],`<ol style="margin:0;padding-left:22px">${d[0].map(t=>`<li style="margin-bottom:8px;font-weight:500">${t}</li>`).join('')}</ol>${S.m<10?'<p style="margin-top:10px">A seta verde mostra onde achar o que falta nesta região.</p>':''}<div class="stk">${d[1]?`<button class="btn" data-a="p:${d[1]}">${d[2]}</button>`:''}<button class="btn alt" data-a="fechar">Entendi</button></div>`)};
$('tabs').onclick=e=>{const p=e.target.dataset.p;if(p){obra=null;obraTxt();sel=null;painel(p)}};
$('bhp').onclick=()=>rapido('heal');$('bfo').onclick=()=>rapido('food');$('bwa').onclick=()=>rapido('water');
$('bGira').onclick=giraO;$('bPoe').onclick=poeO;$('bGua').onclick=()=>{obra='guardar';obraTxt()};$('bDem').onclick=()=>{obra='demolir';obraTxt()};$('bEnd').onclick=()=>{obra=null;obraTxt();save()};
$('pclose').onclick=()=>playing?fecha():(panel=null,$('veil').hidden=true);
document.addEventListener('click',e=>{const b=e.target.closest?.('button');if(b&&!b.disabled)toca('clique',{min:.06})});
document.oncontextmenu=e=>{if(e.target.tagName!='TEXTAREA')e.preventDefault()};
const PAINEIS=['bag','craft','build','map'];
function aperta(a,rep){
  if(PAINEIS.includes(a)){if(rep)return;if(panel==a)return fecha();if(!panel||['bag','craft','build','map','menu','bau','rosto','usos','horta','conserto','pedidos','evento','merc'].includes(panel)){obra=null;obraTxt();sel=null;painel(a)}return}
  if(panel)return;if(a=='atk'||a=='use'){hold[a]=true;if(!rep)a=='atk'?atacar():usar()}else if(a=='troca'){if(!rep)troca()}else if(a=='auto'){if(!rep)togAuto()}else keys[a]=true}
const larga=a=>{if(a=='atk'||a=='use')hold[a]=false;else keys[a]=false};
addEventListener('keydown',e=>{if(!playing||e.target.tagName=='TEXTAREA'||e.ctrlKey||e.metaKey)return;const k=e.key.toLowerCase(),a=acaoDe(k);
  if(k=='escape'){if(panel)fecha();else if(obra){obra=null;obraTxt()}else painel('menu');return}
  if(!panel&&giravel(obra)&&(a=='troca'||k=='r'||k=='enter')){e.preventDefault();if(!e.repeat)k=='enter'?poeO():giraO();return}
  if(k.startsWith('arrow')){if(!panel){e.preventDefault();keys[k]=true}return}
  if(a){if(!panel||PAINEIS.includes(a))e.preventDefault();aperta(a,e.repeat)}});
addEventListener('keyup',e=>{const k=e.key.toLowerCase(),a=acaoDe(k);if(k.startsWith('arrow'))keys[k]=false;else if(a)larga(a)});
// botão direito gira o objeto antes de colocar
addEventListener('mousedown',e=>{if(e.button==2&&playing&&!panel&&obra&&giravel(obra)){e.preventDefault();giraO()}});
cv.onmousedown=e=>{if(!playing||panel||obra||ultP!='mouse')return;const a=acaoDe('mouse'+e.button);if(a){e.preventDefault();aperta(a)}};
addEventListener('mouseup',e=>{const a=acaoDe('mouse'+e.button);if(a)larga(a)});
const larguei=()=>{keys={};hold={};joy=null};addEventListener('blur',larguei);
document.addEventListener('visibilitychange',()=>{if(!playing)return;if(document.hidden){larguei();save()}else{saveT=0;if(doc)doc.get().then(gotRemote).catch(()=>{})}});
// ao girar o celular, a medida certa pode chegar um pouco depois
addEventListener('orientationchange',()=>setTimeout(()=>dispatchEvent(new Event('resize')),400));
function tam(){W=innerWidth;H=alturaTela();dpr=Math.min(2,devicePixelRatio||1);cv.width=W*dpr;cv.height=H*dpr;zoom=clamp(Math.min(W,H)/440,.8,2)}
addEventListener('resize',tam);tam();

/* ---------- capa ---------- */
const entraJogo=()=>{espera=false;S=best()||novo(1);const n=!best();remote=null;comeca(n)};
// se o 3D ainda está baixando, espera por ele, com a opção de entrar logo no 2D
$('bGo').onclick=()=>{if(espera)return;espera=true;st3()};$('b2d').onclick=entraJogo;$('bCfg').onclick=()=>painel('inicio');
$('bNew').onclick=()=>painel('jogos');$('bImp').onclick=()=>painel('prog');
sprites();requestAnimationFrame(quadro);liga3();
const boot=async d=>{if(d?.v===1)hotData=d;let gd;[noDisco,copias,gd]=await Promise.all([doDisco('atual'),doDisco('copias'),doDisco('jogos')]);juntaGav(leGav());juntaGav(gd);if(!Array.isArray(copias))copias=[];copias=copias.filter(c=>c?.s?.v===1);cloud()};
addEventListener('pagehide',()=>{if(playing&&!frozen&&souDono())save()});
window.claude?.hot?.snapshot?.(()=>S?JSON.parse(JSON.stringify(S)):{});
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data);
if(location.protocol=='file:'||location.hostname=='localhost')window.jogoTeste=()=>({ev:c=>eval(c),troca,naMao,get gesto(){return gesto},somQuadro,S,get Z(){return Z},get en(){return en},entra,passo,painel,novoEvento,fere,nasce,atacar,coleta,get panel(){return panel},set obra(v){obra=v;obraTxt()},constroi,desenha,save,hud,get hold(){return hold},set joy(v){joy=v},comecaHorda,get ondas(){return ondas}});
}
