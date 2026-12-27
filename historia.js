// História, mesas de trabalho, oficina, moto e Vale das Antenas. Carregado logo depois de dados.js.

// ---------- Mesas de trabalho ----------
const MESAS={marcenaria:'Marcenaria',costura:'Costurar',armeiro:'Armas',medica:'Remédios',recicla:'Reciclar',oficina:'Oficina'};
Object.assign(OBRAS,{
 marcenaria:{n:'Mesa de marcenaria',c:{madeira:12,pedra:4,fibra:4},l:2,hp:110,d:'Faz arco, flechas, clava, ferramentas de ferro, facão e machado de guerra.',s:P('M2 9h20v4H2z','#b87a3c')+P('M4 13h3v8H4zM17 13h3v8h-3z','#7a4a24')+L('M6 8L15 4','#c0cbd2',2.4)+P('M15 2l5 1-1 4-5-1z','#5a2f12')},
 costura:{n:'Mesa de costura',c:{madeira:10,fibra:8,couro:1},l:2,hp:110,d:'Faz todos os trajes e as mochilas.',s:P('M2 12h20v3H2z','#b87a3c')+P('M4 15h3v6H4zM17 15h3v6h-3z','#7a4a24')+P('M6 12V6h11v3h-3v3h-2V9H9v3z','#3c4247')+P('M15 4h3v4h-3z','#d8402a')},
 armeiro:{n:'Bancada de armas',c:{madeirad:6,ferro:8,ferragem:4},l:7,hp:180,d:'Faz pistola, escopeta, rifle e munição.',s:P('M2 11h20v4H2z','#5f6b74')+P('M4 15h3v6H4zM17 15h3v6h-3z','#3f484f')+P('M5 5h13v3h-7l-1 3H7l1-3H5z','#2f3438')},
 medica:{n:'Mesa médica',c:{madeira:10,pano:6,ferro:2},l:5,hp:110,d:'Faz kits médicos e bandagens que rendem mais.',s:P('M2 11h20v4H2z','#e8e2d6')+P('M4 15h3v6H4zM17 15h3v6h-3z','#9aa4aa')+P('M7 3h10v8H7z','#fffaf0')+P('M11 4h2v2h2v2h-2v2h-2V8H9V6h2z','#d8301f')},
 recicla:{n:'Mesa de reciclagem',c:{ferro:6,sucata:12,pedra:6},l:6,hp:150,d:'Desmonta armas, ferramentas e trajes que sobram em parte do material.',s:P('M3 9h18v12H3z','#5f6b74')+P('M6 3h12l-2 6H8z','#93a0a9')+L('M8 17l2-4h4l2 4M9 17h6','#8fd04a',2)},
 oficina:{n:'Oficina',c:{pedra:40,madeirad:16,aco:14,ferragem:14,circuito:6},l:14,hp:300,light:120,d:'Para montar veículos. Precisa de uma planta.',s:P('M3 4h18v7H3z','#6a3b18')+P('M2 14h20v7H2z','#5f6b74')+L('M7 6v3M12 5l3 4','#c0cbd2',2)+P('M9 15h6v5H9z','#ffc21f')}});
// construções que podem voltar para a mochila e ir para outro lugar do abrigo
const MOVEL=['bau','baug','fogueira','coletor','horta','forno',...Object.keys(MESAS)];
for(const k of MOVEL)ITENS[k]=ITENS[k]||{n:OBRAS[k].n,nota:'Coloque de novo em qualquer lugar do abrigo',s:OBRAS[k].s};
const ONDE_FAZ={fogueira:'na fogueira',forno:'no forno',marcenaria:'na mesa de marcenaria',costura:'na mesa de costura',armeiro:'na bancada de armas',medica:'na mesa médica',oficina:'na oficina'};
for(const r of RECEITAS){if(['arco','flecha','maca','machadof','picaretaf','facao','guerra'].includes(r.id))r.st='marcenaria';if(r.tj||r.id=='mochila'||r.id=='mochilag')r.st='costura';if(['pistola','escopeta','rifle','municao'].includes(r.id))r.st='armeiro';if(r.id=='kit')r.st='medica'}
RECEITAS.push({id:'bandagem',q:3,c:{pano:3,fibra:3},l:5,st:'medica',d:ITENS.bandagem.d||'Recupera vida.'});

// ---------- Ritmo: o que é avançado custa mais ----------
{const C={facao:{ferro:6,madeira:4,couro:1},machadof:{ferro:5,madeira:4},picaretaf:{ferro:5,madeira:4},pistola:{aco:8,circuito:3,sucata:12},guerra:{aco:10,madeirad:8,couro:4},escopeta:{aco:16,madeirad:10,sucata:20,circuito:2},rifle:{aco:20,titanio:10,circuito:8},mochilag:{courot:6,corda:5,ferragem:4,pano:8}};
 for(const r of RECEITAS)if(C[r.id])r.c=C[r.id];else if(r.id=='municao')r.q=8;else if({patrulha:1,tatico:1,blindado:1}[r.tj]){const f=r.tj=='patrulha'?2:2.5;r.c=Object.fromEntries(Object.entries(r.c).map(([k,v])=>[k,Math.ceil(v*f)]))}
 OBRAS.radio.c={circuito:6,ferro:10,sucata:15};OBRAS.muro.c={pedra:7};OBRAS.janelam.c={pedra:7,ferro:1};OBRAS.portaf.c={madeira:5,ferro:3};
 // peças prontas caem menos, para a mesa de costura valer a pena
 for(const T of[QUEDA_TRAJE.soldado,QUEDA_TRAJE.gigante,...Object.values(LOOT_TRAJE)])for(const q of T)if(q)q[1]*=.55}
// segundos de preparo por vez, no forno e na fogueira
const TEMPO_FORNO={carvao:8,ferro:10,ferragem:10,aco:20,carne:8,ave:8,courot:12,ensopado:15};
// lugares que trabalham com fila: quanto cabe e como cada um fala
const FOGO={forno:{max:20,do:'do forno',no:'no forno',livre:'O forno está livre.',fim:'O forno terminou. Recolha o que está pronto.',verbo:'Fundir',ele:'Ele',so:'só o forno continua'},
 fogueira:{max:10,do:'da fogueira',no:'na fogueira',livre:'A fogueira está livre.',fim:'A fogueira terminou. Recolha o que está pronto.',verbo:'Preparar',ele:'Ela',so:'só a fogueira continua'}};

// ---------- Moto ----------
Object.assign(ITENS,{
 registro:{n:'Registro',s:P('M5 3h12l3 3v15H5z','#f0e2c0')+L('M8 9h8M8 13h8M8 17h5','#8a5a35',1.4)},
 planta_moto:{n:'Planta da moto',nota:'Abra na oficina',s:P('M3 5h18v14H3z','#2c5f8a')+L('M7 15a2 2 0 104 0 2 2 0 10-4 0M14 15a2 2 0 104 0 2 2 0 10-4 0M9 15l2-5h4l1 5M8 9h4','#e6f2fa',1.2)},
 pm_chassi:{n:'Chassi',nota:'Peça da moto. Instale na oficina',s:L('M4 17l5-9h7l4 9M9 8l4 8h5M9 8L6 5','#7f8c96',2.6)},
 pm_motor:{n:'Motor',nota:'Peça da moto. Instale na oficina',s:P('M5 9h11v10H5z','#5f6b74')+L('M5 12h11M5 15h11','#2f3438',1.4)+P('M8 4h5v5H8z','#93a0a9')+P('M16 12h5v4h-5z','#8a5a35')},
 pm_roda:{n:'Roda',nota:'Peça da moto. São duas. Instale na oficina',s:L('M12 4a8 8 0 110 16 8 8 0 010-16','#24282b',4)+L('M12 6v12M6 12h12M8 8l8 8M16 8l-8 8','#aab4ba',1)},
 pm_tanque:{n:'Tanque de combustível',nota:'Peça da moto. Instale na oficina',s:P('M3 14c0-7 8-8 14-6 4 1 5 4 4 8H5z','#c23a24')+P('M11 5h4v3h-4z','#c0cbd2')+L('M7 11c3-2 6-2 9-1','#f0a088',1.6)},
 pm_corrente:{n:'Corrente',nota:'Peça da moto. Instale na oficina',s:L('M7 6a3 3 0 100 6h2M9 9h4a3 3 0 010 6h-2M13 12h4a3 3 0 110 6h-3','#93a0a9',2.4)},
 pm_bateria:{n:'Bateria e farol',nota:'Peça da moto. Instale na oficina',s:P('M3 9h11v10H3z','#2f3438')+P('M5 6h2v3H5zM10 6h2v3h-2z','#c0cbd2')+P('M16 8c5 0 6 9 0 9z','#ffd35a')},
 gasolina:{n:'Galão de gasolina',nota:'Cada viagem de moto gasta 1',s:P('M5 7h12v14H5z','#c23a24')+P('M7 3h6v4H7z','#8f1f0e')+P('M15 4l5 3-2 2-4-2z','#ffc21f')+L('M8 11l6 6M14 11l-6 6','#f0a088',1.6)}});
RECEITAS.push({id:'pm_chassi',c:{aco:16,ferragem:12,titanio:6},l:14,st:'oficina',d:'A estrutura da moto.'});
// peças: quantas precisa, de onde saem (coisa ou inimigo), local, nível mínimo, chance e a garantia depois de tantas tentativas
const MOTO={chassi:{q:1,d:'Feito aqui na oficina.'},
 motor:{q:1,o:'carro',z:'cidade',nv:3,p:.07,g:18,d:'Desmontando carros na Cidade Vazia nível 3.'},
 roda:{q:2,o:'carro',z:'cidade',nv:2,p:.08,g:14,d:'Desmontando carros na Cidade Vazia nível 2 ou 3.'},
 tanque:{q:1,o:'caixa',z:'pedreira',nv:3,p:.2,g:7,d:'Em caixas da Pedreira Velha nível 3.'},
 corrente:{q:1,o:'gigante',nv:2,p:.3,g:5,d:'Com gigantes nos níveis 2 e 3.'},
 bateria:{q:1,o:'caixa',z:'mata',nv:3,p:.25,g:6,d:'Em caixas da Mata do Ipê nível 3.'}},MOTO_T=7;

// ---------- Vale das Antenas: só de moto ----------
Object.assign(COISAS,{registro:{n:'Ler',hp:1,r:0,xp:0,esp:1},gerador:{n:'Ligar',hp:1,r:22,xp:0,esp:1},posto:{n:'Entrar',hp:1,r:70,xp:0,esp:1},antena:{deco:1,hp:1,r:26},moto:{deco:1,hp:1,r:24}});
REGIOES.vale={n:'Vale das Antenas',l:16,sz:50,d:'Longe demais para ir a pé. Perigo máximo.',gen:{caixa:16,carro:12,minerio:10,pedra:14,arvore:10,capim:12,arbusto:4,cupim:5},en:{lento:7,corredor:9,galinha:2},ruina:1,antenas:1,tone:['#8a7a5c','#77684d','#9c8c6a','#6b6a4e']};
const VALE=4;PERIGO.push({hp:6,dmg:4,xp:7,it:3,n:'Máximo'});
EXTRA_EN.vale=[0,0,0,0,{soldado:9,gigante:2,cuspidor:6}];
LOOT.vale=['circuito:3','kit:2','municao:16','ferro:6','polvora:4'];
LOOT_NV.vale=[0,0,0,0,['titanio:3','kevlar:5','aco:6','circuito:4','kit:2','municao:20','gasolina:1']];
RARO.vale=[0,0,0,0,{minerio:['titanio',.45],carro:['kevlar',.3]}];LOOT_TRAJE.vale=[0,0,0,0,['blindado',.07]];
QUEDA_TRAJE.soldado[4]=['tatico',.08];QUEDA_TRAJE.gigante[4]=['blindado',.18];
BICHOS.cuspidor={hp:46,v:72,dmg:9,cd:1.2,r:15,see:340,xp:26,s:1.05,shirt:'#66802a',loot:{pano:.4,polvora:.35}};
CHEFES.cuspidor={ped:{av:1.1,raio:62,f:.9},esp:3,acido:1};

// ---------- Missões novas, sem bagunçar a contagem de quem já estava jogando ----------
const MISSAO_NOVA=[];// índice antigo -> índice atual
{const antes=[...MISSOES],poe=(chave,m,d)=>{const i=MISSOES.findIndex(q=>q[1]==chave);MISSOES.splice(i,0,m);DICAS.splice(i,0,d)};
 poe('c_facao',['Construa a mesa de marcenaria','b_marcenaria',1],[['Junte 12 madeiras, 4 pedras e 4 fibras.','No abrigo, abra Construir. Nela se fazem armas e ferramentas com cabo de madeira.'],'build','Abrir Construir']);
 poe('v_cidade',['Construa a mesa de costura','b_costura',1],[['Junte 10 madeiras, 8 fibras e 1 couro.','Nela se fazem os trajes e as mochilas. Um traje diminui muito o dano.'],'build','Abrir Construir']);
 poe('c_pistola',['Construa a bancada de armas','b_armeiro',1],[['Junte 6 madeiras nobres, 8 barras de ferro e 4 ferragens. Precisa do nível 7.','A madeira nobre sai das árvores da Mata nível 2.'],'build','Abrir Construir']);
 antes.forEach((m,i)=>MISSAO_NOVA[i]=MISSOES.indexOf(m));MISSAO_NOVA.push(MISSOES.length)}
const CAP2=MISSOES.length;
MISSOES.push(['Construa a oficina','b_oficina',1],['Consiga a planta com o Colosso','g_planta_moto',1],['Abra a planta na oficina','abriu_moto',1],['Instale as 7 peças da moto','mi_total',MOTO_T],['Vá de moto ao Vale das Antenas','v_vale',1],['Ligue os 3 geradores do vale','gerador',3],['Entre no posto do Planalto','posto',1]);
DICAS.push([['Junte 40 pedras, 16 madeiras nobres, 14 aços, 14 ferragens e 6 circuitos. Precisa do nível 14.','Sem a oficina, nenhuma planta pode ser aberta.'],'build','Abrir Construir'],
 [['O Colosso fica na Cidade Vazia nível 3.','Vá com traje tático ou melhor, kits médicos e uma boa arma.','Saia das áreas marcadas e bata quando ele cansar.'],'map','Abrir Mapa'],
 [['Leve a planta na mochila e toque em Oficina, ao lado dela.']],[['A oficina mostra onde achar cada peça.','Leve as peças na mochila e instale uma por uma.','Se uma peça se perder, ela volta a aparecer.']],
 [['Precisa do nível 16 e de 1 galão de gasolina.','A gasolina sai dos carros da Cidade Vazia nível 2 ou 3.','Leve comida, água, kits e munição: é o lugar mais perigoso até agora.'],'map','Abrir Mapa'],
 [['Os geradores ficam dentro das ruínas do vale. A seta azul mostra o mais perto.','Cada um que liga atrai infectados. O que você já ligou continua ligado.']],[['Com os três geradores ligados, a porta do posto abre.','A seta azul mostra onde ele fica.']]);
{const D=(k,L)=>{DICAS[MISSOES.findIndex(m=>m[1]==k)][0]=L};
 D('c_facao',['Faça 6 barras de ferro no forno. Cada uma leva alguns segundos.','Junte 4 madeiras e 1 couro e crie o facão na mesa de marcenaria. Precisa do nível 4.']);
 D('b_radio',['Junte 6 circuitos, 10 ferros e 15 sucatas. Precisa do nível 6.','Reforce o abrigo com muros antes de ligar.']);
 D('c_pistola',['Junte 8 aços, 3 circuitos e 12 sucatas.','Crie na bancada de armas. Faça também munição, com pólvora e ferro.']);
 D('conj_patrulha',['Boné, camiseta, calça e botas são feitos um por um na mesa de costura, a partir do nível 7.','Também caem em caixas e de soldados no nível 2.']);
 D('conj_tatico',['As peças caem em caixas e de soldados no nível 3.','Para criar na mesa de costura, junte tecido balístico na Cidade nível 3. A partir do nível 11.']);
 D('c_rifle',['O titânio sai do minério da Pedreira nível 3.','Crie na bancada de armas. Precisa do nível 14.']);
 D('conj_blindado',['O Colosso sempre derruba uma peça.','Para criar na mesa de costura, junte titânio e tecido balístico. A partir do nível 14.']);
 D('k_gigante',['Eles aparecem na Cidade e nos locais de nível 2 e 3.','Todo golpe deles avisa antes, com uma área marcada no chão. Desvie e ataque quando cansarem.']);
 D('k_colosso',['Ele fica na Cidade Vazia nível 3.','Saia das áreas marcadas, espere a barra dele ficar verde e ataque.','Na metade da vida ele entra em fúria e chama corredores.']);
 for(const k of['c_facao','conj_patrulha','conj_tatico','c_rifle','conj_blindado','c_pistola'])DICAS[MISSOES.findIndex(m=>m[1]==k)].length=1}

// ---------- Registros: a história, na ordem em que faz sentido ----------
// q = aparece sozinho quando um contador chega ao número; z e nv = está escondido naquela região
const HIST=[
{id:'bolso',c:1,t:'O papel no bolso',q:['c_machado',1],x:['Ao guardar o machado, você sente algo no bolso da calça. Um papel dobrado em quatro, já gasto nas dobras.','<i>“Se você acordou, deu certo. Fique longe das antenas. E não ligue o rádio.”</i>','Você lê três vezes. Não se lembra de ter escrito aquilo. Mas a letra é a sua.']},
{id:'noite',c:1,t:'A primeira noite',q:['dia',2],x:['Eles vieram de todos os lados, mas o que assustou não foi isso.','De tempos em tempos, todos paravam ao mesmo tempo e viravam a cabeça para o mesmo ponto. Para o norte.','Como quem escuta alguém chamar.']},
{id:'tropeiro',c:1,t:'Caderno de um tropeiro',z:'mata',nv:1,x:['<i>“Os bichos foram embora antes das pessoas. Os cachorros uivaram às três da tarde, todos juntos, e correram para o sul.</i>','<i>A minha mulher diz que escuta um zumbido. Eu não escuto nada.</i>','<i>Hoje ela saiu andando no meio da noite, descalça. Quando segurei o braço dela, ela não me conheceu.”</i>']},
{id:'ordem',c:1,t:'Ordem de serviço nº 118',z:'pedreira',nv:1,x:['<b>Cliente:</b> Instituto Horizonte. <b>Serviço:</b> abertura de poço, 90 metros.','<b>Observação:</b> o contratado não deve perguntar a finalidade.','No rodapé, a lápis: <i>“Pagaram o triplo. Mas por que o cadeado da tampa fica do lado de fora?”</i>']},
{id:'cinco',c:1,t:'De cinco em cinco',q:['horda',1],x:['Você risca os dias na parede e só então percebe.','As hordas vêm de cinco em cinco dias, sempre na mesma hora.','Doença não usa relógio. Alguém usa.']},
{id:'geladeira',c:1,t:'Bilhete na geladeira',z:'cidade',nv:1,x:['<i>“Filho, fomos para o posto do Planalto. A moça do rádio disse que lá é seguro. Pediu para levar comida, remédio e metal.</i>','<i>Ela é muito educada. Só achei estranho uma coisa: me chamou pelo nome, e eu não tinha dito.</i>','<i>Venha logo. Mãe.”</i>']},
{id:'voz',c:1,t:'A voz',q:['vitoria',1],x:['A voz do posto é calma, de quem já fez aquilo muitas vezes.','Antes de se apresentar, antes de perguntar quem fala, ela disse duas palavras:','<i>“Você demorou.”</i>','À noite, você tira do bolso o papel com a sua letra. Não ligue o rádio. Tarde demais.']},
{id:'entrega',c:1,t:'Para onde vai tudo isso?',q:['pedido',3],x:['Desta vez você deixou a encomenda no ponto combinado e se escondeu no mato para ver quem vinha buscar.','Ninguém veio.','De manhã, a caixa tinha sumido. Na terra fofa em volta não havia uma única pegada. Só um círculo de poeira, como se o chão tivesse se aberto e fechado.']},
{id:'coleira',c:1,t:'Uma coleira',z:'mata',nv:2,x:['Uma coleira de couro com uma placa de metal:','<b>INSTITUTO HORIZONTE. Animal 31.</b> Responde ao tom. Intervalo entre os testes: <b>5 dias</b>.','Atrás, riscado com a ponta de uma faca: <i>“Funciona em gente.”</i>']},
{id:'capataz',c:1,t:'Fita do capataz',z:'pedreira',nv:2,x:['<i>“Hoje concretamos a boca do poço. Mandaram fazer rápido.</i>','<i>Quando o caminhão desligou, todo mundo ouviu. Lá de baixo, bateram de volta. Três batidas. Pausa. Três batidas.</i>','<i>O engenheiro disse que era água nos canos. Água não espera a gente responder.”</i>']},
{id:'jornal',c:1,t:'Jornal, última edição',z:'cidade',nv:2,x:['<b>LUA VERMELHA ASSUSTA MORADORES</b>','O Instituto Horizonte nega qualquer relação entre a cor da lua e as novas antenas do vale. “É poeira”, garante a diretora do projeto, Helena Prado.','A foto está rasgada. Sobrou só metade: a diretora sorrindo, com a mão no ombro de alguém que foi arrancado do papel.']},
{id:'ficha',c:1,t:'Ficha médica',z:'mata',nv:3,x:['<b>Voluntário 07.</b> Soldado Nunes, 24 anos. Altura na entrada: 1,82 m. Na décima primeira semana: 4,30 m.','A armadura foi soldada ao corpo para conter o crescimento. Ainda atende pelo nome. Às vezes chora.','<b>Autorizado por:</b> a assinatura foi queimada com cigarro. Só dá para ver a primeira curva da letra. Você conhece aquela curva.']},
{id:'soldado',c:1,t:'Gravador de um soldado',z:'pedreira',nv:3,x:['<i>“Repetindo a ordem: ninguém derruba as antenas. Os infectados não encostam nelas, e nós também não.</i>','<i>Quem derrubou a do sul foi o doutor. Fugiu depois. Se acharem, tragam vivo. Só ele sabe desligar o resto.</i>','<i>Descrição…”</i>','A fita acaba aí.']},
{id:'nunes',c:1,t:'Dentro da armadura',q:['g_planta_moto',1],x:['Sob a placa do peito do Colosso havia um papel plastificado, guardado com cuidado: a planta de uma moto, feita para aguentar a estrada do Vale das Antenas.','No verso, uma frase escrita às pressas. A letra é a sua.','<i>“Perdão, Nunes.”</i>','<b>Fim do capítulo 1.</b>']},
{id:'estrada',c:2,t:'O motor pega',q:['mi_total',MOTO_T],x:['O motor tossiu duas vezes e pegou na terceira.','Atrás de você, no abrigo, o rádio chiou. Ele estava desligado.','<i>“Não venha”</i>, disse a voz.','Foi a primeira vez que ela pediu para você <b>não</b> fazer alguma coisa.']},
{id:'antenas',c:2,t:'Anotações de um técnico',z:'vale',nv:4,x:['<i>“Refiz as contas quatro vezes. As antenas não transmitem para fora do vale.</i>','<i>Não há cidade nenhuma ouvindo. Não há satélite.</i>','<i>Elas apontam para baixo.”</i>']},
{id:'posto',c:2,t:'Posto do Planalto',q:['posto',1],x:['A porta abre com um estalo. A poeira no chão tem anos. Nenhuma cama, nenhum prato, nenhuma Helena.','Só um gravador numa mesa, ligado a um cabo grosso como um braço. Você aperta a tecla. A voz calma: <i>“Aqui é o posto do Planalto.”</i> É uma fita.','Mas então quem respondia quando você falava?','O cabo desce por um buraco no piso. Você encosta o ouvido no metal frio.','Lá de baixo, três batidas. Pausa. Três batidas.','<b>Fim do capítulo 2.</b>']}];

