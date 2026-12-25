// Golpes corpo a corpo. Cada golpe é descrito pelo caminho da arma e do corpo; os braços e as pernas
// são calculados para acompanhar, e o resultado vira uma animação comum, montada na primeira vez que a arma é usada.
import * as T from './three.module.min.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),G=Math.PI/180,mist=(a,b,t)=>a+(b-a)*t;
// q: ângulo do corte (0 deitado, 90 de cima para baixo), v:-1 vai da esquerda para a direita
// chaves: [segundos, ângulo da arma (0 = apontada para a frente), punho x,y,z, giro do tronco, inclinação, {opções}]
// opções: m mão esquerda livre, s onde a esquerda segura no cabo, p quadril x,y,z, e/d avanço do pé esquerdo/direito
const leve={
  diagonal:{q:42,t:.135,k:[[0,-50,-.28,1.2,.24,-12,2],[.07,-150,-.33,1.6,-.02,-40,-5,{m:[.24,1.22,.34],p:[0,-.02,-.05]}],[.135,-8,-.08,1.27,.5,12,11,{m:[.36,1.05,.12],p:[0,-.05,.07]}],[.21,92,.27,.98,.3,42,15,{m:[.42,.98,-.1],p:[0,-.06,.08]}],[.42,108,.3,.96,.22,40,12,{m:[.4,.98,-.08],p:[0,-.05,.06]}],[.7,-20,-.24,1.06,.28,0,2]]},
  reves:{q:12,v:-1,t:.135,k:[[0,-105,.28,1.02,.24,38,10],[.07,-138,.27,1.2,.18,48,6,{m:[.42,1.05,-.05],p:[.02,-.04,0]}],[.135,-5,-.06,1.27,.5,6,8,{m:[.36,1.12,.16],p:[0,-.05,.08]}],[.215,102,-.46,1.28,.2,-40,2,{m:[.2,1.2,.34],p:[0,-.04,.07]}],[.42,118,-.48,1.26,.12,-42,2,{m:[.2,1.18,.34],p:[0,-.04,.05]}],[.7,-20,-.24,1.06,.28,0,2]]},
  cutilada:{q:82,t:.14,k:[[0,-60,-.3,1.3,.2,-20,0],[.075,-148,-.2,1.78,.0,-26,-10,{m:[.26,1.3,.34],p:[0,.0,-.05]}],[.14,-4,-.12,1.3,.5,8,16,{m:[.36,1.08,.1],p:[0,-.07,.1],e:.12}],[.21,52,-.06,.88,.44,20,27,{m:[.4,.95,-.12],p:[0,-.11,.12],e:.12}],[.42,58,-.05,.86,.4,18,25,{m:[.4,.95,-.1],p:[0,-.1,.1],e:.12}],[.72,-20,-.24,1.06,.28,0,2]]},
  estocada:{q:90,t:.14,k:[[0,-10,-.3,1.1,.1,-20,2],[.075,-4,-.33,1.16,-.1,-48,0,{m:[.18,1.25,.4],p:[0,-.04,-.08]}],[.14,-4,-.08,1.33,.62,34,12,{m:[.42,1.1,-.12],p:[0,-.1,.17],e:.24}],[.22,-3,-.06,1.32,.65,38,13,{m:[.44,1.08,-.18],p:[0,-.11,.19],e:.24}],[.42,-6,-.2,1.2,.36,12,8,{m:[.34,1.08,.06],p:[0,-.06,.08],e:.12}],[.72,-20,-.24,1.06,.28,0,2]]}};
const lanca={
  estocada:{q:90,t:.14,k:[[0,-4,-.28,1.08,.02,-24,3,{s:.4}],[.075,-3,-.33,1.12,-.2,-46,0,{s:.46,p:[0,-.04,-.09]}],[.14,-2,-.13,1.24,.33,16,10,{s:.17,p:[0,-.08,.13],e:.16}],[.21,-2,-.12,1.24,.35,20,11,{s:.15,p:[0,-.08,.14],e:.16}],[.44,-4,-.27,1.12,-.02,-20,4,{s:.4,p:[0,-.04,.02]}],[.75,-14,-.27,1.05,.06,-14,2,{s:.36}]]},
  alta:{q:90,t:.15,k:[[0,2,-.3,1.2,.0,-24,2,{s:.36}],[.085,20,-.3,1.62,-.14,-40,-8,{s:.4,p:[0,.0,-.07]}],[.15,24,-.16,1.4,.33,18,16,{s:.17,p:[0,-.07,.12],e:.12}],[.22,27,-.14,1.33,.36,22,20,{s:.15,p:[0,-.08,.13],e:.12}],[.44,8,-.27,1.2,.02,-14,6,{s:.36,p:[0,-.04,.02]}],[.75,-14,-.27,1.05,.06,-14,2,{s:.36}]]},
  varrida:{q:14,t:.16,k:[[0,-40,-.24,1.12,.14,-26,4,{s:.3}],[.09,-100,-.2,1.24,.2,-56,2,{s:.22,p:[-.02,-.05,-.02]}],[.16,-6,-.12,1.14,.36,2,9,{s:.24,p:[0,-.08,.06],e:.08}],[.245,84,.06,1.08,.3,48,10,{s:.24,p:[.02,-.08,.05],e:.08}],[.46,94,.07,1.08,.27,48,8,{s:.24,p:[.02,-.07,.04]}],[.78,-14,-.27,1.05,.06,-14,2,{s:.36}]]},
  investida:{q:90,t:.165,k:[[0,-2,-.3,1.06,-.04,-30,5,{s:.42}],[.095,1,-.34,1.0,-.26,-54,8,{s:.48,p:[0,-.12,-.13]}],[.165,-9,-.1,1.16,.45,28,17,{s:.13,p:[0,-.17,.28],e:.42,d:-.08}],[.26,-9,-.09,1.16,.47,31,18,{s:.12,p:[0,-.18,.3],e:.42,d:-.08}],[.48,-6,-.25,1.1,.08,-10,8,{s:.36,p:[0,-.09,.12],e:.2}],[.8,-14,-.27,1.05,.06,-14,2,{s:.36}]]}};
const pesada={
  talhada:{q:40,t:.2,k:[[0,-45,-.2,1.16,.26,-14,4],[.125,-142,-.2,1.62,.04,-46,-6,{p:[-.02,-.02,-.07]}],[.2,-4,-.03,1.18,.46,12,15,{p:[0,-.08,.1],e:.12}],[.29,72,.17,.9,.34,40,21,{p:[.01,-.11,.1],e:.12}],[.52,80,.19,.88,.3,40,20,{p:[.01,-.1,.08],e:.12}],[.86,-40,-.16,1.06,.28,-6,3]]},
  volta:{q:16,v:-1,t:.2,k:[[0,-90,.16,1.0,.28,34,14],[.12,-134,.17,1.26,.18,50,3,{p:[.02,-.05,-.02]}],[.2,-4,.0,1.2,.46,2,10,{p:[0,-.08,.09],e:.06}],[.295,92,-.22,1.18,.28,-44,7,{p:[-.02,-.08,.07],e:.06}],[.52,102,-.23,1.18,.24,-46,6,{p:[-.02,-.07,.05]}],[.86,-40,-.16,1.06,.28,-6,3]]},
  esmaga:{q:88,t:.215,k:[[0,-70,-.12,1.3,.28,-10,0],[.135,-152,-.07,1.84,.03,-10,-14,{p:[0,.01,-.08]}],[.215,4,-.04,1.14,.47,4,26,{p:[0,-.13,.14],e:.2}],[.3,38,-.03,.86,.42,6,34,{p:[0,-.18,.15],e:.2}],[.54,40,-.03,.86,.4,6,32,{p:[0,-.17,.14],e:.2}],[.9,-40,-.16,1.06,.28,-6,3]]}};
// ferramenta em árvore ou pedra: a lâmina para onde acerta e é puxada de volta
const tronco=(q,y)=>({q,t:.15,k:[[0,-60,-.2,y+.1,.24,-24,4],[.085,-128,-.24,y+.28,.08,-48,0,{p:[-.01,-.03,-.05]}],[.15,6,-.03,y,.45,16,12,{p:[0,-.07,.08],e:.08}],[.22,2,-.03,y+.005,.44,15,12,{p:[0,-.07,.08],e:.08}],[.42,-50,-.17,y+.08,.28,-16,5,{p:[0,-.04,.02]}],[.62,-40,-.16,1.06,.28,-6,3]]});
const rocha=(q,x)=>({q,t:.155,k:[[0,-80,x-.06,1.4,.26,-10,0],[.09,-140,x-.06,1.78,.06,-14,-10,{p:[0,0,-.06]}],[.155,20,x,1.02,.46,6,26,{p:[0,-.11,.11],e:.1}],[.22,16,x,1.05,.45,6,25,{p:[0,-.11,.11],e:.1}],[.42,-60,x-.05,1.3,.32,-6,8,{p:[0,-.05,.03]}],[.62,-40,-.16,1.06,.28,-6,3]]});
// mãos vazias: r e l são os punhos
const soco={
  direto:{t:.11,k:[[0,0,-.16,1.32,.3,-10,5,{m:[.14,1.36,.34]}],[.05,0,-.2,1.3,.18,-2,4,{m:[.18,1.34,.2],p:[0,-.03,-.03]}],[.11,0,-.16,1.32,.24,-26,9,{m:[.02,1.42,.68],p:[0,-.05,.1],e:.12}],[.17,0,-.16,1.32,.24,-26,9,{m:[.02,1.42,.68],p:[0,-.05,.1],e:.12}],[.34,0,-.16,1.32,.28,-10,6,{m:[.13,1.37,.36],p:[0,-.04,.02]}],[.6,0,-.2,1.12,.3,0,3,{m:[.18,1.14,.32]}]]},
  cruzado:{t:.12,k:[[0,0,-.18,1.3,.26,-18,4,{m:[.14,1.36,.34]}],[.055,0,-.26,1.28,.08,-34,3,{m:[.12,1.38,.34],p:[0,-.03,-.03]}],[.12,0,-.0,1.42,.68,34,13,{m:[.17,1.32,.2],p:[0,-.07,.14],e:.14}],[.18,0,.02,1.41,.68,37,14,{m:[.17,1.32,.2],p:[0,-.07,.14],e:.14}],[.35,0,-.15,1.32,.32,0,6,{m:[.14,1.36,.32],p:[0,-.04,.03]}],[.6,0,-.2,1.12,.3,0,3,{m:[.18,1.14,.32]}]]},
  gancho:{t:.13,k:[[0,0,-.2,1.28,.26,-14,6,{m:[.14,1.36,.34]}],[.06,0,-.34,1.0,.1,-36,14,{m:[.13,1.38,.32],p:[-.02,-.12,-.02]}],[.13,0,-.03,1.4,.46,28,2,{m:[.18,1.3,.18],p:[0,-.02,.12],e:.1}],[.19,0,.03,1.58,.42,36,-3,{m:[.19,1.28,.16],p:[0,.0,.12],e:.1}],[.36,0,-.14,1.36,.32,2,5,{m:[.14,1.36,.32],p:[0,-.04,.03]}],[.6,0,-.2,1.12,.3,0,3,{m:[.18,1.14,.32]}]]}};
const JOGOS={facao:[leve.diagonal,leve.reves,leve.cutilada,leve.estocada],lanca:[lanca.estocada,lanca.alta,lanca.varrida,lanca.investida],machado:[pesada.talhada,pesada.volta,pesada.esmaga],guerra:[pesada.talhada,pesada.volta,pesada.esmaga],maca:[pesada.volta,pesada.talhada,pesada.esmaga],picareta:[pesada.esmaga,pesada.talhada,pesada.volta],mao:[soco.direto,soco.cruzado,soco.gancho],
  c_machado:[tronco(24,1.12),tronco(38,1.0),tronco(10,1.02)],c_picareta:[rocha(86,-.03),rocha(68,.03),rocha(102,-.08)]};
// alcance de ponta e meio da arma, para o rastro
const PONTA={facao:.62,lanca:1.15,machado:.5,guerra:.6,maca:.56,picareta:.5};

const suave=(L,t,i)=>{// curva que passa pelas chaves sem quinas
  let a=0;while(a<L.length-2&&t>L[a+1][0])a++;const p=L[a],q=L[a+1],h=q[0]-p[0],u=Math.max(0,Math.min(1,(t-p[0])/h)),f=(x,y)=>(y[i]-x[i])/(y[0]-x[0]);
  const m=j=>{if(j==0||j==L.length-1)return 0;const x=f(L[j-1],L[j]),y=f(L[j],L[j+1]);return x*y<=0?0:2*x*y/(x+y)};const A=m(a)*h,B=m(a+1)*h,u2=u*u,u3=u2*u;return p[i]*(2*u3-3*u2+1)+A*(u3-2*u2+u)+q[i]*(3*u2-2*u3)+B*(u3-u2)};
function plano(k){// chaves em linhas de números
  let u={m:[.26,1.1,.26],s:-.1,p:[0,-.03,0],e:0,d:0};return k.map(c=>{const o={...u,...(c[7]||{})};return[...c.slice(0,7),...o.m,o.s,...o.p,o.e,o.d]})}
export const quantos=Object.fromEntries(Object.entries(JOGOS).map(([k,v])=>[k,v.length]));
export const impacto=Object.fromEntries(Object.entries(JOGOS).map(([k,v])=>[k,v.map(g=>g.t)]));
/* monta a animação usando um esqueleto de rascunho */
export function forja(DB,novo,conj){
  const b=novo(),B=b.b,arma=conj.replace('c_',''),W=DB.armas[arma]||DB.armas.facao,E=1.0266;b.c.scale.set(1,1,1);b.c.position.set(0,0,0);for(const l of'lr')for(const f of['thumb','index','middle','ring','pinky'])B['hand_'+l].remove(B[f+'_01_'+l]);
  const m=new T.Matrix4().fromArray(W.m),mt=V().setFromMatrixPosition(m).multiplyScalar(E),mr=new T.Quaternion();m.decompose(V(),mr,V());const mri=mr.clone().invert(),nomes=DB.anim.parado.b.filter(n=>n!='root'),up=(o)=>o.updateWorldMatrix(true,true),pos=o=>V().setFromMatrixPosition(o.matrixWorld),wq=o=>{const q=new T.Quaternion();o.matrixWorld.decompose(V(),q,V());return q};
  const giraW=(o,q)=>{const p=wq(o.parent);o.quaternion.premultiply(p.clone().invert().multiply(q).multiply(p))},poeW=(o,q)=>o.quaternion.copy(wq(o.parent).invert().multiply(q));
  const arc=(a,c)=>new T.Quaternion().setFromUnitVectors(a.clone().normalize(),c.clone().normalize());let falta={};
  // dois ossos até um ponto, com o cotovelo (ou joelho) puxado para o lado do polo
  const alcanca=(o1,o2,o3,alvo,polo)=>{up(o1);const a=pos(o1),l1=pos(o2).distanceTo(a),l2=pos(o3).distanceTo(pos(o2)),d=alvo.clone().sub(a);let D=d.length();const nm=o1.name;falta[nm]=Math.max(falta[nm]||0,+(D-(l1+l2)*.995).toFixed(3));D=Math.min(D,(l1+l2)*.995);D=Math.max(D,Math.abs(l1-l2)*1.05);d.normalize();const h=(l1*l1-l2*l2+D*D)/(2*D),r=Math.sqrt(Math.max(0,l1*l1-h*h)),pl=polo.clone().addScaledVector(d,-polo.dot(d)).normalize(),cot=a.clone().addScaledVector(d,h).addScaledVector(pl,r),fim=a.clone().addScaledVector(d,D);
    giraW(o1,arc(pos(o2).sub(a),cot.clone().sub(a)));up(o1);giraW(o2,arc(pos(o3).sub(pos(o2)),fim.sub(pos(o2))));up(o2)};
  // a mão toma a orientação pedida e o antebraço divide a torção com ela
  const mao=(l,q)=>{const h=B['hand_'+l],f=B['lowerarm_'+l],e=pos(h).sub(pos(f)).normalize(),d=q.clone().multiply(wq(h).invert()),pr=V(d.x,d.y,d.z).dot(e);let a=2*Math.atan2(pr,d.w);a=Math.atan2(Math.sin(a),Math.cos(a));giraW(f,new T.Quaternion().setFromAxisAngle(e,a*.55));up(f);poeW(h,q)};
  b.clipe('parado',0,1);b.t=0;const base=Object.fromEntries(nomes.map(n=>[n,B[n].quaternion.clone()])),pel=B.pelvis.position.clone();b.g.updateMatrixWorld(true);const pe={};for(const l of'lr')pe[l]={p:pos(B['foot_'+l]),q:wq(B['foot_'+l])};const cab=wq(B.Head),zp=pos(B.pelvis).z-.03;
  return JOGOS[conj].map((g,gi)=>{const K=plano(g.k),d=K[K.length-1][0],n=Math.round(d*60)+1,r=new Int16Array(nomes.length*n*4),p=[],rastro=[],ang=(g.q||0)*G,v=g.v||1,N=V(Math.sin(ang),Math.cos(ang),0).multiplyScalar(v),d0=V(0,0,1);falta={};
    for(let f=0;f<n;f++){const t=f/(n-1)*d,c=i=>suave(K,t,i);for(const o of nomes)B[o].quaternion.copy(base[o]);B.pelvis.position.copy(pel);b.g.updateMatrixWorld(true);
      // quadril: a raiz do esqueleto é deitada, então o avanço entra pelo espaço dela
      const pp=pos(B.pelvis).add(V(c(11),c(12),c(13)));B.pelvis.position.copy(B.root.worldToLocal(pp));const yw=c(5)*G,pt=c(6)*G,y=V(0,1,0),gy=(o,a)=>{giraW(B[o],new T.Quaternion().setFromAxisAngle(y,a));up(B[o])};gy('pelvis',yw*.35);
      for(const o of['spine_01','spine_02','spine_03']){gy(o,yw*.65/3);const la=V(1,0,0).applyAxisAngle(y,yw*.6);giraW(B[o],new T.Quaternion().setFromAxisAngle(la,pt/3));up(B[o])}
      {const h=cab.clone();h.premultiply(new T.Quaternion().setFromAxisAngle(y,yw*.22)).premultiply(new T.Quaternion().setFromAxisAngle(V(1,0,0),pt*.35));giraW(B.neck_01,new T.Quaternion().slerp(h.clone().multiply(wq(B.Head).invert()),.5));up(B.neck_01);poeW(B.Head,h)}
      const punho=V(c(2),c(3),c(4)),me=V(c(7),c(8),c(9));let R,Lq=null,Lp=me;
      if(conj=='mao'){const fr=(h,s,l)=>{const e=Math.max(0,Math.min(1,(h.z-.3)/.3)),yy=pos(B['hand_'+l]).sub(pos(B['lowerarm_'+l])).normalize(),z=V(s*mist(.45,1,e),mist(.9,.15,e),0);z.addScaledVector(yy,-z.dot(yy)).normalize();return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(yy.clone().cross(z),yy,z))};Lq=fr}
      else{const dir=d0.clone().addScaledVector(N,-d0.dot(N)).normalize().applyAxisAngle(N,c(1)*G),fio=N.clone().cross(dir).normalize(),yy=fio.clone().multiplyScalar(-1),mw=new T.Matrix4().makeBasis(yy.clone().cross(dir),yy,dir),qw=new T.Quaternion().setFromRotationMatrix(mw);R=qw.clone().multiply(mri);
        if(arma!='facao'){// a esquerda segura no cabo, espelhada da direita, com o giro que menos torce o punho
          const alvo=punho.clone().addScaledVector(dir,c(10)),M=new T.Matrix4().makeScale(-1,1,1);let me1=1e9;const ref=pos(B.upperarm_l).sub(alvo).normalize();for(let i=0;i<24;i++){const q=new T.Quaternion().setFromAxisAngle(dir,i*Math.PI/12).multiply(qw),x=new T.Matrix4().makeRotationFromQuaternion(q).multiply(M).multiply(new T.Matrix4().makeRotationFromQuaternion(mri)).multiply(M),h=new T.Quaternion().setFromRotationMatrix(x),e=V(0,1,0).applyQuaternion(h).dot(ref);if(e<me1){me1=e;Lq=h;Lp=alvo.clone().sub(V(-mt.x,mt.y,mt.z).applyQuaternion(h))}}}
        rastro.push(...punho.clone().addScaledVector(dir,PONTA[arma]*.45).toArray(),...punho.clone().addScaledVector(dir,PONTA[arma]).toArray())}
      const Rp=conj=='mao'?punho:punho.clone().sub(mt.clone().applyQuaternion(R));
      // ombros acompanham um pouco o alcance
      for(const[l,a]of[['r',Rp],['l',Lp]]){const u=B['upperarm_'+l],cl=B['clavicle_'+l];up(cl);const o=pos(cl),w=arc(pos(u).sub(o),a.clone().sub(o));giraW(cl,new T.Quaternion().slerp(w,.16));up(cl)}
      const sg=V(0,1,0);alcanca(B.upperarm_r,B.lowerarm_r,B.hand_r,Rp,V(-.75,-.75,-.35).applyAxisAngle(sg,yw*.6));mao('r',R||Lq(punho,1,'r'));alcanca(B.upperarm_l,B.lowerarm_l,B.hand_l,Lp,V(.75,-.75,-.35).applyAxisAngle(sg,yw*.6));if(Lq)mao('l',R?Lq:Lq(me,-1,'l'));
      for(const[l,s,z,a]of[['l',1,.15,c(14)],['r',-1,-.2,c(15)]]){const P=pe[l].p.clone();P.x=s*.135;P.y=Math.min(pe.l.p.y,pe.r.p.y);P.z=zp+z+a;const gir=s>0?.12:-.6;alcanca(B['thigh_'+l],B['calf_'+l],B['foot_'+l],P,V(Math.sin(gir)*.8,0,1));poeW(B['foot_'+l],new T.Quaternion().setFromAxisAngle(y,gir+(s>0?-.05:.1)).multiply(pe[l].q))}
      for(let j=0;j<nomes.length;j++){const q=B[nomes[j]].quaternion,o=(j*n+f)*4;let s=1;if(f&&q.x*r[o-4]+q.y*r[o-3]+q.z*r[o-2]+q.w*r[o-1]<0)s=-1;r[o]=q.x*s*32767;r[o+1]=q.y*s*32767;r[o+2]=q.z*s*32767;r[o+3]=q.w*s*32767}p.push(...B.pelvis.position.toArray())}
    return{n,d,b:nomes,r,p,rastro:rastro.length?new Float32Array(rastro):null,t:g.t,falta}})}
