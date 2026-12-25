// Parte que só existe no app instalado: guarda os arquivos para jogar sem internet e avisa quando há versão nova.
{
const linha=document.getElementById('offline'),diz=t=>{linha.textContent=t};
const instalado=matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches||navigator.standalone;
const pronto=()=>diz(instalado?'Pronto para jogar sem internet.':'Para jogar sem internet, adicione à tela de início e abra o jogo por lá.');
if(!('serviceWorker'in navigator))diz('Este navegador não guarda o jogo para usar sem internet.');
else{
  const sw=navigator.serviceWorker,tinha=!!sw.controller;let trocando=false;
  if(tinha)pronto();
  sw.addEventListener('message',e=>{const d=e.data;if(d?.total&&!tinha)d.baixou<d.total?diz(`Guardando no aparelho para jogar sem internet: ${Math.round(d.baixou/d.total*100)}%`):pronto()});
  sw.addEventListener('controllerchange',()=>{if(trocando)location.reload()});
  const b=document.getElementById('bAtu');
  const nova=w=>{if(!w||!sw.controller)return;b.hidden=false;b.onclick=()=>{trocando=true;b.disabled=true;b.textContent='Atualizando…';w.postMessage('assume')}};
  addEventListener('load',async()=>{try{
    const r=await sw.register('sw.js',{updateViaCache:'none'});nova(r.waiting);
    // a versão nova pode já estar chegando quando o registro responde
    const segue=w=>{if(!w||w.visto)return;w.visto=1;const v=()=>{if(w.state=='installed')nova(w);if(w.state=='redundant'&&!sw.controller)diz('O jogo não terminou de ser guardado. Abra de novo com internet.')};w.addEventListener('statechange',v);v()};
    r.addEventListener('updatefound',()=>segue(r.installing));segue(r.installing);if(tinha)r.update().catch(()=>{});
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)r.update().catch(()=>{})});
    navigator.storage?.persist?.().catch(()=>{});
  }catch{if(!tinha)diz('Não consegui guardar o jogo para usar sem internet.')}});
}
}
