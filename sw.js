// Guarda o jogo inteiro no aparelho para abrir sem internet.
// ARQ é preenchido por monta_app.py: cada arquivo com a marca do seu conteúdo, para baixar só o que mudou.
const ARQ={
 "app.js": "eeac391e9708",
 "dados.js": "16b37884104e",
 "falas.js": "c3e8f58c80cb",
 "fontes/lilita-one_0.woff2": "8d6cd0f29873",
 "fontes/nunito-sans_1.woff2": "39184f4d0111",
 "fontes/saira-stencil-one_2.woff2": "25f15355101b",
 "golpes.js": "0201af8bf9ff",
 "historia.js": "c19e95bbd27b",
 "icones/chapeu-180.png": "851445b74e22",
 "icones/chapeu-192.png": "df07d770f6b0",
 "icones/chapeu-512.png": "75aa2d2dc12b",
 "icones/chapeu-512m.png": "5a9be647ccfc",
 "index.html": "cfab452b885b",
 "jogo.js": "8708611e99aa",
 "manifest.webmanifest": "ae5e6aad5aae",
 "modelos.bin": "39845a5eed35",
 "mundo3d.js": "6de478ff5597",
 "realista.js": "429ef67d4095",
 "som/dia.mp3": "45d292cc71cd",
 "som/efeitos.bin": "f9e03473774b",
 "som/luta.mp3": "063e279ff425",
 "som/noite.mp3": "0784a6f4ef7e",
 "som.js": "fcffe4c5cab5",
 "tex/capa_h.jpg": "9d655a5f0d1e",
 "tex/capa_v.jpg": "3cde94cfd1e7",
 "tex/cascalho.jpg": "e00e6c5d3143",
 "tex/cascalho_n.jpg": "2f2173bfca19",
 "tex/grama.jpg": "b2cb5ad21312",
 "tex/tabua.jpg": "d2dea2db9f64",
 "tex/terra.jpg": "132c3bec107a",
 "three.module.min.js": "08fd7545d13d",
 "voz/antenas.mp3": "f06c67251d09",
 "voz/bolso.mp3": "e33a6f6a648f",
 "voz/capataz.mp3": "e10657c67a06",
 "voz/cinco.mp3": "f2db1a644914",
 "voz/coleira.mp3": "a93af7e320c8",
 "voz/entrega.mp3": "216f3b2b5b70",
 "voz/estrada.mp3": "5697ac2e7ac4",
 "voz/ficha.mp3": "a8c74a08fe31",
 "voz/geladeira.mp3": "d4c54d6c95b6",
 "voz/jornal.mp3": "79c10caa052d",
 "voz/noite.mp3": "55756aa8fd19",
 "voz/nunes.mp3": "ec9e76258d90",
 "voz/ordem.mp3": "324928c2648b",
 "voz/posto.mp3": "72827a66e2f9",
 "voz/radio.mp3": "a12afedb9756",
 "voz/soldado.mp3": "aac0e3bcb67b",
 "voz/tropeiro.mp3": "988ba6d49e71",
 "voz/voz.mp3": "00929d681370"
},CAIXA='cerrado-vermelho',raiz=self.registration.scope;
const chave=f=>raiz+f+'?m='+ARQ[f];
const conta=async m=>{for(const c of await self.clients.matchAll({includeUncontrolled:true}))c.postMessage(m)};
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(CAIXA),L=Object.keys(ARQ);let n=0;const fila=[...L];
  const um=async()=>{for(let f;f=fila.shift();){
    if(!await c.match(chave(f))){const r=await fetch(raiz+(f=='index.html'?'':f),{cache:'no-cache'});if(!r.ok||r.redirected)throw Error(f+' '+r.status);
      // confere o conteúdo: arquivo antigo ou cortado não entra
      const d=await crypto.subtle.digest('SHA-256',await r.clone().arrayBuffer()),m=[...new Uint8Array(d)].map(x=>x.toString(16).padStart(2,'0')).join('').slice(0,12);if(m!=ARQ[f])throw Error(f+' diferente do esperado');
      await c.put(chave(f),r)}
    conta({baixou:++n,total:L.length})}};
  await Promise.all([um(),um(),um()]);
})()));
// a versão nova só assume quando a pessoa toca em Atualizar ou fecha o jogo, para não misturar arquivos
self.addEventListener('message',e=>{if(e.data=='assume')self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  const c=await caches.open(CAIXA),ok=new Set(Object.keys(ARQ).map(chave));
  for(const r of await c.keys())if(!ok.has(r.url))await c.delete(r);
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!='GET'||!u.href.startsWith(raiz))return;
  const f=u.href.slice(raiz.length).split(/[?#]/)[0]||'index.html';if(!Object.hasOwn(ARQ,f))return;
  e.respondWith((async()=>(await (await caches.open(CAIXA)).match(chave(f)))||fetch(e.request))());
});
