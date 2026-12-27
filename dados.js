// Tabelas do jogo: itens, receitas, construções, regiões, inimigos e missões.
const P=(d,f,x='')=>`<path d="${d}" fill="${f}" ${x}/>`, L=(d,c,w=2.5)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const CABO=L('M6 20L17 7','#8a5227',3);
const ITENS={
 madeira:{n:'Madeira',s:P('M3 9l13-5 5 4v5L8 19l-5-4z','#8a5227')+P('M3 9l5 4v6l-5-4z','#dda566')+L('M10 12l9-3.500','#6a3b18',1.2)},
 pedra:{n:'Pedra',s:P('M4 17l2-8 6-4 7 4 2 8-6 3H7z','#8b8580')+P('M6 9l6-4 7 4-6 3z','#b9b2aa')},
 fibra:{n:'Fibra',s:L('M12 21C11 14 8 9 5 6M12 21c0-7 0-12 1-17M12 21c1-7 4-11 7-13','#6f8f35')},
 semente:{n:'Semente comum',nota:'Plante na horta para colher fibra',s:P('M12 4c6 5 6 12 0 16-6-4-6-11 0-16z','#a7702f')+L('M12 8v8','#6a3b18',1.5)},
 fruta:{n:'Pequi',food:14,water:5,s:P('M12 6a7.500 7.500 0 110 15 7.500 7.500 0 010-15z','#8fae3c')+P('M12 9a5 5 0 110 9 5 5 0 010-9z','#ffc21f')+L('M12 6l2-3','#6a3b18')},
 agua:{n:'Água limpa',water:40,s:P('M9 3h6v4l3 3v11H6V10l3-3z','#7cc3d8')+P('M6 13h12v8H6z','#2c86a8')+P('M9 2h6v3H9z','#9c3b21')},
 carnec:{n:'Carne crua',food:10,hurt:8,s:P('M4 13c0-6 8-9 13-7s4 9-1 12-12 1-12-5z','#cf4a3c')+P('M9 11c2-3 6-2 6 0s-6 4-6 0z','#f4c6b0')},
 carne:{n:'Carne assada',food:42,heal:12,s:P('M4 13c0-6 8-9 13-7s4 9-1 12-12 1-12-5z','#8d4520')+L('M8 9l7 6M11 7l6 5','#5a2510',1.8)},
 couro:{n:'Couro',s:P('M5 4l4 2h6l4-2 1 5-3 3 3 6-5 2-3-2-3 2-5-2 3-6-3-3z','#b2703a')},
 pano:{n:'Pano',s:P('M4 6l13-2 3 13-13 3z','#e9e1cf')+L('M7 9l9-1M8 13l9-1','#b9a988',1.3)},
 sucata:{n:'Sucata',s:P('M4 8l8-4 8 5-2 9-9 2-5-5z','#7c8790')+P('M8 10l5-2 3 3-4 3z','#4d565e')+L('M5 16l4-3','#b0603a')},
 minerio:{n:'Minério de ferro',s:P('M4 17l2-8 6-4 7 4 2 8-6 3H7z','#6e5a55')+P('M8 10h4v3H8zM14 13h3v3h-3zM9 16h3v2H9z','#d9793f')},
 ferro:{n:'Barra de ferro',s:P('M3 15l4-6h13l1 6-3 3H5z','#7f8c96')+P('M7 9h13l-3 5H4z','#c0cbd2')},
 circuito:{n:'Circuito',s:P('M4 5h16v14H4z','#3f7a46')+P('M9 9h6v6H9z','#24332a')+L('M6 8h3M6 12h3M15 12h3M15 16h3M12 5v4','#ffc21f',1.4)},
 flecha:{n:'Flecha',s:L('M4 20L18 6','#8a5227',2)+P('M20 4l-2 6-4-4z','#8b8580')+L('M4 16v4h4','#e9e1cf',2)},
 bandagem:{n:'Bandagem',heal:35,s:P('M5 8h14v9H5z','#f7f0e2')+P('M10.500 9h3v7h-3z','#d8402a')+P('M8.500 11h7v3h-7z','#d8402a')},
 machado:{n:'Machado',w:1,dmg:10,cd:.6,rng:62,dur:70,s:CABO+P('M13 3c5 0 8 3 8 8l-5-2-4-4z','#9aa3a8')},
 picareta:{n:'Picareta',w:1,dmg:9,cd:.65,rng:62,dur:70,s:CABO+L('M9 4c6-1 11 4 11 10','#9aa3a8',3.5)},
 // forca: quantos golpes comuns cada golpe vale; feitio: ferramenta comum de onde vêm os movimentos e sons
 machadof:{n:'Machado de ferro',w:1,dmg:16,cd:.6,rng:62,dur:150,forca:2,feitio:'machado',nota:'Corta árvores com metade dos golpes',s:L('M6 20L16 7','#5a2f12',3.2)+P('M11 3c6-2 12 3 11 11l-3-1-4-4-4-2z','#7f94a3')+L('M12 3c6-1 10 4 9.500 10.500','#e3eef4',1.4)},
 picaretaf:{n:'Picareta de ferro',w:1,dmg:14,cd:.65,rng:62,dur:150,forca:2,feitio:'picareta',nota:'Quebra pedra e minério com metade dos golpes',s:L('M6 20L16 8','#5a2f12',3.2)+L('M7 4c8-2 14 4 14 13','#7f94a3',4.200)+L('M8 3.500c7-1 12 4 12.500 11','#e3eef4',1.1)},
 lanca:{n:'Lança',w:1,dmg:15,cd:.6,rng:88,dur:80,s:L('M4 21L16 8','#8a5227')+P('M21 3l-2 8-6-5z','#9aa3a8')},
 facao:{n:'Facão',w:1,dmg:28,cd:.45,rng:70,dur:130,s:P('M9 13L18 3c4 4 2 8-6 13z','#c0cbd2')+L('M5 20l5-5','#5a2510',4)},
 arco:{n:'Arco',w:1,dmg:22,cd:.8,rng:290,dur:90,s:L('M7 3c13 2 13 9 14 14','#8a5227',3)+L('M7 3l14 14','#efe3c4',1.2)+L('M5 19L15 9','#6a3b18',2)},
 mochila:{n:'Mochila grande',bag:10,s:P('M6 8c0-6 12-6 12 0v12H6z','#6f7f3a')+P('M8 13h8v5H8z','#9db054')+L('M9 5V3h6v2','#4a5626')}
};
// estruturas (só no abrigo)
const OBRAS={
 parede:{n:'Parede de madeira',c:{madeira:3},l:1,hp:90,d:'Segura os infectados do lado de fora.',s:P('M3 5h18v15H3z','#8a5227')+L('M3 10h18M3 15h18','#5a2f12',1.5)},
 janela:{n:'Parede com janela',c:{madeira:4},l:1,hp:80,troca:'parede',d:'Segura os infectados e deixa ver e atirar para fora.',s:P('M3 5h18v15H3z','#8a5227')+P('M7 8h10v7H7z','#bfe0ea')+L('M12 8v7M7 11.500h10','#5a2f12',1.300)+L('M6 7.500h12M6 15.500h12','#c98f50',1.500)},
 porta:{n:'Porta',c:{madeira:4},l:1,hp:90,d:'Só você passa por ela.',s:P('M5 3h14v18H5z','#b87a3c')+P('M15 11h2v3h-2z','#ffc21f')},
 portaf:{n:'Porta reforçada',c:{madeira:4,ferro:2},l:4,hp:260,troca:'porta',d:'Porta com barras de ferro. Aguenta quase o triplo da porta comum.',s:P('M5 3h14v18H5z','#8a5227')+L('M9.700 3v18M14.300 3v18','#5a2f12',1)+L('M4 7.500h16M4 16.500h16','#5f6b74',3)+L('M4 6.700h16M4 15.700h16','#c0cbd2',1)+P('M15 10.500h2v3h-2z','#ffc21f')},
 piso:{n:'Piso',c:{madeira:2},l:1,floor:1,d:'Deixa o abrigo com cara de casa.',s:P('M3 3h18v18H3z','#c98f50')+L('M3 9h18M3 15h18','#94602c',1.2)},
 fogueira:{n:'Fogueira',c:{madeira:5,pedra:3},l:1,hp:60,light:210,d:'Assa carne e ilumina a noite.',s:P('M12 3c6 6 6 14 0 15-6-1-6-8 0-15z','#f0752a')+P('M12 10c3 3 2 7 0 8-2-1-3-5 0-8z','#ffd35a')+L('M5 20l14-2M5 18l14 2','#6a3b18')},
 bau:{n:'Baú',c:{madeira:8},l:2,hp:80,d:'Guarda itens. O que fica nele não se perde.',s:P('M3 8c0-4 18-4 18 0v12H3z','#8a5227')+P('M3 11h18v2H3z','#5a2f12')+P('M10 10h4v5h-4z','#ffc21f')},
 coletor:{n:'Coletor de água',c:{madeira:6,fibra:6},l:2,hp:60,d:'Junta 1 água limpa por minuto, até 4.',s:P('M3 5h18l-5 7H8z','#7cc3d8')+P('M8 12h8v9H8z','#8a5227')},
 horta:{n:'Horta',c:{madeira:4,semente:2},l:2,hp:50,soft:1,d:'Plante uma semente e volte para colher.',s:P('M3 13h18v8H3z','#6b3018')+L('M7 13V8M12 13V6M17 13V8M7 8l-2-2M12 6l3-2M17 8l2-2','#5f8f35')},
 forno:{n:'Forno',c:{pedra:12,madeira:4},l:3,hp:150,light:110,d:'Derrete minério e sucata em ferro e transforma madeira em carvão.',s:P('M4 21V10c0-9 16-9 16 0v11z','#8b8580')+P('M8 21v-6c0-4 8-4 8 0v6z','#3a1a10')+P('M10 21c0-4 4-4 4 0z','#f0752a')},
 espinhos:{n:'Estacas',c:{madeira:6},l:4,hp:70,soft:1,d:'Ferem quem passa por cima, menos você.',s:P('M4 20l3-15 3 15zM10 20l3-15 3 15zM16 20l2-11 3 11z','#a06a35')},
 muro:{n:'Muro de pedra',c:{pedra:5},l:4,hp:260,d:'Muito mais resistente que madeira.',s:P('M3 5h18v15H3z','#8b8580')+L('M3 10h18M3 15h18M9 5v5M15 10v5M8 15v5','#5f5a56',1.5)},
 janelam:{n:'Muro com janela',c:{pedra:5,ferro:1},l:4,hp:230,troca:'muro',d:'Muro de pedra com grade de ferro. Deixa ver e atirar para fora.',s:P('M3 5h18v15H3z','#8b8580')+P('M7 8h10v7H7z','#bfe0ea')+L('M9.500 8v7M12 8v7M14.500 8v7','#3a4248',1.200)+L('M6 7.500h12M6 15.500h12','#b5aca3',1.500)},
 radio:{n:'Rádio',c:{circuito:4,ferro:6,sucata:8},l:6,hp:300,d:'Chama ajuda, mas o barulho atrai uma horda.',s:P('M3 9h18v11H3z','#7c8790')+L('M7 9L15 2','#4d565e')+P('M6 12h6v5H6z','#24332a')+P('M15 12h3v3h-3z','#ffc21f')}
};
const RECEITAS=[
 {id:'machado',c:{madeira:3,pedra:3},l:1,d:'Para cortar árvores.'},{id:'picareta',c:{madeira:3,pedra:3},l:1,d:'Para quebrar pedra e minério.'},
 {id:'machadof',c:{ferro:4,madeira:3},l:4,d:'Corta árvores com metade dos golpes e dura mais. O ferro sai do forno.'},{id:'picaretaf',c:{ferro:4,madeira:3},l:4,d:'Quebra pedra e minério com metade dos golpes e dura mais.'},
 {id:'lanca',c:{madeira:4,pedra:2,fibra:2},l:1,d:'Arma simples e de bom alcance.'},{id:'bandagem',c:{fibra:4},l:1,d:'Recupera 35 de vida.'},
 {id:'mochila',c:{fibra:8,couro:3},l:2,d:'Mais 10 espaços.'},
 {id:'arco',c:{madeira:6,fibra:5},l:3,d:'Ataca de longe. Usa flechas.'},{id:'flecha',q:8,c:{madeira:2,pedra:2,pena:2},l:3,d:'Munição do arco. A pena vem de galinhas e perus.'},
 {id:'facao',c:{ferro:4,madeira:2},l:4,d:'A arma mais forte.'},
 {id:'carne',c:{carnec:1,madeira:1},l:1,st:'fogueira',d:'Mata bem a fome e recupera vida.'},
 {id:'ferro',c:{minerio:2,madeira:1},l:1,st:'forno',d:'Feita com minério.'},{id:'ferro',c:{sucata:3,madeira:1},l:1,st:'forno',d:'Feita com sucata.'}];
const COISAS={
 arvore:{n:'Cortar',tool:'machado',hp:4,r:17,g:'madeira',xp:2},ipe:{n:'Cortar',tool:'machado',hp:5,r:17,g:'madeira',xp:2},
 pedra:{n:'Quebrar',tool:'picareta',hp:4,r:23,g:'pedra',xp:2},minerio:{n:'Quebrar',tool:'picareta',hp:4,r:23,g:'minerio',xp:4},
 arbusto:{n:'Colher',hp:1,r:0,g:'fruta',q:2,xp:1},capim:{n:'Colher',hp:1,r:0,g:'fibra',q:2,xp:1},
 galho:{n:'Pegar',hp:1,r:0,g:'madeira',q:1,xp:1},seixo:{n:'Pegar',hp:1,r:0,g:'pedra',q:1,xp:1},
 caixa:{n:'Abrir',hp:1,r:17,loot:1,xp:6},carro:{n:'Desmontar',hp:5,r:36,g:'sucata',xp:2},cupim:{deco:1,hp:1,r:18}};
const REGIOES={
 abrigo:{n:'Abrigo',l:1,sz:34,d:'Sua base. Os infectados aparecem à noite.',gen:{arvore:22,ipe:6,pedra:9,arbusto:9,capim:16,galho:16,seixo:16,cupim:4},en:{javali:2,galinha:4},lago:1,tone:['#b8603a','#a9522f','#c67a48','#8f9a45']},
 mata:{n:'Mata do Ipê',l:1,sz:44,d:'Muita madeira, pequi, javalis, galinhas e perus. Perigo baixo.',gen:{arvore:62,ipe:26,pedra:9,arbusto:24,capim:34,galho:18,seixo:10,caixa:3,cupim:8},en:{lento:7,javali:7,galinha:5,peru:5},lago:1,tone:['#a8623a','#8d8a40','#b97645','#6f8a3c']},
 pedreira:{n:'Pedreira Velha',l:3,sz:42,d:'Pedra e minério de ferro. Perigo médio.',gen:{pedra:42,minerio:26,arvore:10,capim:12,seixo:18,caixa:5,carro:2,cupim:4},en:{lento:9,corredor:4,javali:2,peru:2},tone:['#b0654a','#9b5540','#c58a68','#8c6a58']},
 cidade:{n:'Cidade Vazia',l:5,sz:46,d:'Caixas, sucata e circuitos. Perigo alto, com um gigante.',gen:{caixa:14,carro:15,arvore:12,ipe:4,capim:14,arbusto:5},en:{lento:13,corredor:9,gigante:1,galinha:4},ruina:1,tone:['#8c6f62','#7d6258','#a08474','#77794c']}};
const BICHOS={
 lento:{hp:38,v:62,dmg:8,cd:1.1,r:15,see:210,xp:8,shirt:'#5d7a78',loot:{pano:.6,sucata:.25}},
 corredor:{hp:30,v:138,dmg:7,cd:.8,r:14,see:270,xp:12,shirt:'#7a3f58',loot:{pano:.5,sucata:.35}},
 gigante:{hp:300,v:84,dmg:24,cd:1.5,r:27,see:300,xp:90,shirt:'#4a4238',loot:{circuito:1,ferro:1,sucata:1}},
 // aves fogem em vez de atacar. solta: quantidade mínima e máxima de cada item
 galinha:{hp:12,v:150,r:10,see:0,xp:4,foge:85,fera:1,alt:.8,alt2:32,n:'Galinha caçada',solta:{avec:[1,1],pena:[2,3]}},
 peru:{hp:30,v:155,r:14,see:0,xp:9,foge:110,fera:1,alt:1.3,alt2:48,n:'Peru caçado',solta:{avec:[2,3],pena:[3,5]}},
 javali:{fera:1,alt:1.15,alt2:42,n:'Javali derrotado',hp:28,v:112,dmg:6,cd:1.6,r:16,see:0,xp:7,loot:{carnec:1,couro:1}}};
const LOOT={mata:['sem_cenoura:2','sem_morango:2','fibra:4','pano:2','bandagem:1','agua:1','semente:2','sucata:2'],pedreira:['sem_cenoura:2','sucata:4','bandagem:1','ferro:1','agua:1','flecha:8','carne:1'],cidade:['sem_morango:2','circuito:1','circuito:1','sucata:5','ferro:2','bandagem:2','agua:2','flecha:10','carne:2']};
const MISSOES=[
 ['Pegue 6 madeiras de galhos no chão','g_madeira',6],['Pegue 6 pedras no chão','g_pedra',6],['Crie um machado','c_machado',1],['Crie uma picareta','c_picareta',1],
 ['Crie uma lança e equipe na mochila','e_lanca',1],['Construa uma fogueira','b_fogueira',1],['Vá à Mata do Ipê pelo mapa','v_mata',1],['Derrote 2 javalis','k_javali',2],['Asse carne na fogueira','c_carne',1],
 ['Construa 8 paredes no abrigo','b_parede',8],['Construa um baú','b_bau',1],['Construa um coletor de água','b_coletor',1],['Derrote 12 infectados','k_inf',12],['Construa um forno','b_forno',1],
 ['Busque minério na Pedreira','g_minerio',8],['Crie um facão','c_facao',1],['Explore a Cidade Vazia','v_cidade',1],['Consiga 4 circuitos','g_circuito',4],['Construa o rádio no abrigo','b_radio',1],['Ligue o rádio e vença a horda','vitoria',1]];
// Dica de cada missão: [passos, painel do atalho, nome do botão]. Mesma ordem de MISSOES.
const DICAS=[
 [['Procure galhos caídos no chão.','Chegue perto e toque em Pegar, ou ligue o Auto para coletar sozinho.']],
 [['Procure pedrinhas cinzas no chão.','Chegue perto e toque em Pegar.']],
 [['Junte 3 madeiras e 3 pedras.','Abra Criar e toque em Criar ao lado do machado.','Com ele na mochila, já dá para cortar árvores.'],'craft','Abrir Criar'],
 [['Junte 3 madeiras e 3 pedras.','Crie a picareta. Ela quebra as pedras grandes.'],'craft','Abrir Criar'],
 [['Junte 4 madeiras, 2 pedras e 2 fibras. A fibra vem do capim alto.','Crie a lança.','Abra a Mochila, toque na lança e em Equipar.'],'craft','Abrir Criar'],
 [['Junte 5 madeiras e 3 pedras.','No abrigo, abra Construir e escolha a fogueira.','Toque no chão, perto de você, para colocar.'],'build','Abrir Construir'],
 [['Coma e beba antes de sair.','Leve a lança equipada e uma ou duas bandagens.','Abra o Mapa e viaje para a Mata do Ipê.'],'map','Abrir Mapa'],
 [['O javali só ataca se você bater primeiro.','Equipe a lança, chegue perto e segure Atacar.','Se a vida cair muito, toque na barra de vida para usar bandagem.']],
 [['Leve carne crua e 1 madeira.','No abrigo, fique ao lado da fogueira e toque em Cozinhar.','Espere alguns segundos e toque em Recolher.']],
 [['Cada parede custa 3 madeiras.','Feche um quadrado em volta das suas coisas e deixe um espaço para a porta.','Os infectados não abrem portas, mas quebram paredes com o tempo.'],'build','Abrir Construir'],
 [['Junte 8 madeiras e construa o baú dentro do abrigo.','O que está no baú não se perde quando você cai.'],'build','Abrir Construir'],
 [['Junte 6 madeiras e 6 fibras.','Ele enche 1 água por minuto, até 4. Volte sempre para buscar.'],'build','Abrir Construir'],
 [['Eles aparecem na mata, e à noite no abrigo.','Ataque um de cada vez e recue se vierem vários.']],
 [['Junte 12 pedras e 4 madeiras. Precisa do nível 3.','O forno transforma minério e sucata em ferro.'],'build','Abrir Construir'],
 [['Viaje para a Pedreira Velha com uma picareta.','O minério é a pedra escura com manchas laranja.'],'map','Abrir Mapa'],
 [['Faça 4 barras de ferro no forno.','Junte 2 madeiras e crie o facão. Precisa do nível 4.'],'craft','Abrir Criar'],
 [['Precisa do nível 5.','Leve facão, bandagens, água e comida. Lá tem corredores e um gigante.'],'map','Abrir Mapa'],
 [['Os circuitos ficam nas caixas da Cidade Vazia.','O gigante também derruba 2.'],'map','Abrir Mapa'],
 [['Junte 4 circuitos, 6 ferros e 8 sucatas. Precisa do nível 6.','Reforce o abrigo com muros antes de ligar.'],'build','Abrir Construir'],
 [['Encha a vida e leve bandagens.','Fique ao lado do rádio e toque em Ligar.','Derrote todos os infectados que chegarem.']]];
// Onde achar cada material: [coisas do mapa, bicho]
const FONTES={madeira:[['galho','arvore','ipe']],pedra:[['seixo','pedra']],fibra:[['capim']],semente:[['arbusto']],fruta:[['arbusto']],minerio:[['minerio']],circuito:[['caixa']],sucata:[['carro','caixa']],couro:[[],'javali'],carnec:[[],'javali']};

// ---------- Níveis de perigo, trajes e armas avançadas ----------
Object.assign(ITENS,{
 madeirad:{n:'Madeira nobre',s:P('M3 9l13-5 5 4v5L8 19l-5-4z','#4e2413')+P('M3 9l5 4v6l-5-4z','#a5532c')+L('M10 12l9-3.500','#2e130a',1.2)},
 carvao:{n:'Carvão',s:P('M4 16l3-8 6-3 6 4 1 8-6 3H8z','#2a2625')+P('M8 9l5-3 3 4-4 2z','#57504d')},
 aco:{n:'Barra de aço',s:P('M3 15l4-6h13l1 6-3 3H5z','#3f5566')+P('M7 9h13l-3 5H4z','#8fb1c6')},
 titanio:{n:'Titânio',s:P('M4 17l2-8 6-4 7 4 2 8-6 3H7z','#56506e')+P('M8 9l4-3 5 3-4 4z','#c3b8ec')},
 polvora:{n:'Pólvora',s:P('M7 6h10l2 14H5z','#7a4a28')+P('M9 3h6v4H9z','#c9a27a')+L('M9 13h6','#1d1614',3)},
 kevlar:{n:'Tecido balístico',s:P('M4 6l13-2 3 13-13 3z','#5c6136')+L('M7 9l9-1M8 13l9-1M10 6l2 12M14 5l2 12','#343819',1.2)},
 municao:{n:'Munição',s:P('M6 10c0-4 4-4 4 0v10H6zM14 10c0-4 4-4 4 0v10h-4z','#d2a23a')+P('M6 10c0-5 4-5 4 0zM14 10c0-5 4-5 4 0z','#a8552c')},
 kit:{n:'Kit médico',heal:80,s:P('M3 8h18v12H3z','#d8402a')+P('M9 5h6v3H9z','#8b2414')+P('M10.500 10h3v8h-3z','#fff')+P('M8 12.500h8v3H8z','#fff')},
 maca:{n:'Clava de pregos',w:1,dmg:21,cd:.55,rng:70,dur:100,s:L('M5 21L18 6','#6a3b18',5)+L('M13 6l-3-1M19 11l2 2M17 4l1-3M20 7l3-1','#c0cbd2',1.6)},
 guerra:{n:'Machado de guerra',w:1,dmg:46,cd:.62,rng:78,dur:170,s:L('M5 21L16 6','#2f2320',3.5)+P('M9 5c6-5 13-2 12 7l-5-1-5-4z','#8fb1c6')+P('M9 9l-3-4 5-1z','#8fb1c6')},
 pistola:{n:'Pistola',w:1,dmg:38,cd:.45,rng:300,dur:160,amo:'municao',s:P('M3 7h17v5H11l-1 3H8l-1 6H3l2-9z','#3c4247')+L('M5 9h13','#7b868d',1.4)},
 escopeta:{n:'Escopeta',w:1,dmg:85,cd:.95,rng:190,dur:140,amo:'municao',s:L('M2 17L22 7','#3c4247',3)+L('M2 18l6-3','#7a4a28',5)+L('M12 14l4-2','#7a4a28',4)},
 rifle:{n:'Rifle',w:1,dmg:64,cd:.32,rng:350,dur:240,amo:'municao',s:L('M2 16L22 8','#2f3438',3)+L('M2 17l5-2','#4a5130',5)+L('M12 13l2 5','#2f3438',3)+L('M10 10l5-2','#7b868d',2)},
});
Object.assign(ITENS.arco,{amo:'flecha'});
const NV_ARMA={machado:1,picareta:1,machadof:1,picaretaf:1,lanca:1,maca:1,arco:1,facao:2,guerra:2,pistola:2,escopeta:3,rifle:3};
RECEITAS.push(
 {id:'maca',c:{madeira:6,sucata:3},l:2,d:'Bate mais forte que a lança.'},
 {id:'kit',c:{bandagem:2,pano:3,carvao:1},l:7,d:'Recupera 80 de vida.'},
 {id:'municao',q:12,c:{polvora:1,ferro:1},l:7,d:'Para pistola, escopeta e rifle.'},
 {id:'pistola',c:{aco:4,circuito:1,sucata:6},l:7,d:'Primeira arma de fogo.'},
 {id:'guerra',c:{aco:5,madeirad:4},l:8,d:'Corpo a corpo pesado.'},
 {id:'escopeta',c:{aco:8,madeirad:6,sucata:10},l:11,d:'Dano altíssimo de perto.'},
 {id:'rifle',c:{aco:10,titanio:4,circuito:4},l:14,d:'Longo alcance e tiro rápido.'},
 {id:'carvao',c:{madeira:4},l:1,st:'forno',d:'Lenha queimada no forno. Serve para fazer aço.'},
 {id:'aco',c:{ferro:2,carvao:1},l:1,st:'forno',d:'Mais resistente que o ferro.'});
// nível necessário para entrar em cada nível de perigo
const ACESSO={mata:[1,5,11],pedreira:[3,7,12],cidade:[5,9,14]};
// multiplicadores por nível de perigo: vida, dano, xp, itens
const PERIGO=[null,{hp:1,dmg:1,xp:1,it:1,n:'Fácil'},{hp:2.1,dmg:1.6,xp:2.4,it:2,n:'Difícil'},{hp:4.2,dmg:3,xp:5,it:3,n:'Extremo'}];
const RARO={mata:[null,null,{arvore:['madeirad',.3],ipe:['madeirad',.45]},{arvore:['madeirad',.6],ipe:['madeirad',.8]}],pedreira:[null,null,{pedra:['carvao',.35],minerio:['carvao',.3]},{pedra:['carvao',.4],minerio:['titanio',.3]}],cidade:[null,null,{carro:['polvora',.25]},{carro:['kevlar',.25]}]};
const LOOT_NV={mata:[0,0,['carvao:3','madeirad:3','bandagem:3','polvora:2','carne:3'],['kit:2','kevlar:2','polvora:3','municao:16','madeirad:5']],pedreira:[0,0,['carvao:4','ferro:4','polvora:2','aco:1','bandagem:3'],['aco:3','titanio:2','kit:2','municao:16','polvora:3']],cidade:[0,0,['circuito:2','polvora:3','ferro:4','kevlar:1','municao:12','bandagem:3'],['kevlar:4','circuito:3','municao:20','kit:2','aco:4','titanio:2']]};
const EXTRA_EN={mata:[0,{},{corredor:4,soldado:2},{corredor:6,soldado:5,gigante:1}],pedreira:[0,{},{corredor:3,soldado:3,gigante:1},{corredor:5,soldado:6,gigante:2}],cidade:[0,{},{soldado:5,gigante:1},{soldado:9,gigante:2,colosso:1}]};
BICHOS.gigante.s=1.75;
BICHOS.soldado={hp:58,v:88,dmg:10,cd:1,r:16,s:1.1,see:260,xp:18,shirt:'#3a4231',loot:{sucata:.6,polvora:.3,pano:.4}};
BICHOS.gigante.v=100;
BICHOS.colosso={hp:1200,v:112,dmg:22,cd:1.7,r:36,s:2.4,see:340,xp:220,shirt:'#4a1f1c',loot:{titanio:1,kevlar:1,circuito:1,aco:1}};
MISSOES.push(['O posto pede ajuda: explore um local de nível 2','nv2',1],['Consiga 4 carvões','g_carvao',4],['Funda 4 barras de aço no forno','c_aco',4],['Crie uma pistola','c_pistola',1],['Vista as 4 peças do traje de patrulha','conj_patrulha',1],
 ['Derrote 3 gigantes','k_gigante',3],['Entre em um local de nível 3','nv3',1],['Vista as 4 peças do traje tático','conj_tatico',1],['Crie um rifle','c_rifle',1],['Derrote o Colosso da Cidade nível 3','k_colosso',1],['Vista as 4 peças do traje blindado','conj_blindado',1]);
DICAS.push([['Suba até o nível 5 e abra o Mapa.','Escolha o nível 2 da Mata do Ipê.','Os infectados têm o dobro de vida, mas tudo rende mais.'],'map','Abrir Mapa'],
 [['No forno, cada 4 madeiras viram 1 carvão.','Ele também sai das pedras e caixas da Pedreira nível 2, que abre no nível 7.'],'map','Abrir Mapa'],[['Fique ao lado do forno e toque em Fundir.','Cada barra usa 2 ferros e 1 carvão.']],
 [['Junte 4 aços, 1 circuito e 6 sucatas.','Crie também munição, com pólvora e ferro.'],'craft','Abrir Criar'],[['Boné, camiseta, calça e botas são feitos um por um, a partir do nível 7.','Também caem em caixas e de soldados no nível 2.'],'craft','Abrir Criar'],
 [['Eles aparecem na Cidade e nos locais de nível 2 e 3.','São lentos: bata, recue e use a pistola de longe.']],[['A Mata nível 3 abre no nível 11.','Vá com traje de patrulha, kit médico e munição.'],'map','Abrir Mapa'],
 [['As peças caem em caixas e de soldados no nível 3.','Para criar, junte tecido balístico na Cidade nível 3. A partir do nível 11.'],'craft','Abrir Criar'],[['O titânio sai do minério da Pedreira nível 3.','Precisa do nível 14.'],'craft','Abrir Criar'],
 [['Ele fica na Cidade Vazia nível 3.','Nunca pare de andar, e guarde a munição para ele.'],'map','Abrir Mapa'],[['O Colosso sempre derruba uma peça.','Para criar, junte titânio e tecido balístico. A partir do nível 14.'],'craft','Abrir Criar']);

// ---------- Trajes em 4 peças: cada uma é farmada e equipada separada ----------
const PECAS={cab:{n:'Cabeça',p:.2},cam:{n:'Camiseta',p:.4},cal:{n:'Calça',p:.25},bot:{n:'Botas',p:.15}};
// arm = proteção do conjunto completo; l = nível para criar; c = custo de cada peça
const TRAJES={
 roupa:{n:'Traje de couro',arm:.25,cor:'#a8622f',cor2:'#6a3b18',cab:'Chapéu de couro',cam:'Camiseta de couro',cal:'Calça de couro',bot:'Botas de couro',l:[2,3,3,2],c:[{couro:1,fibra:2},{couro:2,fibra:2},{couro:2,fibra:2},{couro:1,fibra:1}]},
 colete:{n:'Traje de ferro',arm:.45,cor:'#a7b3bb',cor2:'#5d6971',cab:'Chapéu reforçado',cam:'Camiseta com placas',cal:'Calça com placas',bot:'Botas com biqueira',l:[4,6,5,4],c:[{ferro:1,couro:1},{ferro:3,couro:1},{ferro:2,couro:1},{ferro:1,couro:2}]},
 patrulha:{n:'Traje de patrulha',arm:.55,cor:'#4d6070',cor2:'#2f3d49',cab:'Boné de patrulha',cam:'Camiseta de patrulha',cal:'Calça de patrulha',bot:'Botas de patrulha',l:[7,9,8,7],c:[{aco:1,pano:2},{aco:2,couro:2,pano:2},{aco:1,couro:2,pano:2},{aco:1,couro:2}]},
 tatico:{n:'Traje tático',arm:.68,cor:'#6a7046',cor2:'#3a4024',cab:'Capacete tático',cam:'Camiseta tática',cal:'Calça tática',bot:'Botas táticas',l:[11,13,12,11],c:[{kevlar:2,aco:1},{kevlar:3,aco:2,couro:2},{kevlar:2,aco:2,couro:2},{kevlar:1,aco:1,couro:2}]},
 blindado:{n:'Traje blindado',arm:.78,cor:'#7d74a6',cor2:'#484360',cab:'Capacete blindado',cam:'Camiseta blindada',cal:'Calça blindada',bot:'Botas blindadas',l:[14,16,15,14],c:[{titanio:2,kevlar:2,aco:1},{titanio:3,kevlar:4,aco:3},{titanio:2,kevlar:3,aco:2},{titanio:1,kevlar:1,aco:2}]}
};
const DESENHO={
 cab:(a,b,t)=>t=='roupa'||t=='colete'?P('M7 14c0-10 10-10 10 0z',a)+P('M2 14h20l-3 4H5z',b)+L('M7 13h10',b,2):t=='patrulha'?P('M5 14c0-11 13-11 14 0z',a)+P('M4 14h18l-2 3H4z',b):P('M4 15C4 3 20 3 20 15v3h-4v-3H8v3H4z',a)+P(t=='blindado'?'M7 11h10v4H7z':'M10 6h4v3h-4z',b),
 cam:(a,b,t)=>P('M8 3l4 2 4-2 6 5-3 4-2-1v10H7V11l-2 1-3-4z',a)+(t=='roupa'?L('M12 5v15',b,1.4):P('M8.500 8h7v8h-7z',b)),
 cal:(a,b,t)=>P('M6 3h12l1 18h-5l-2-11-2 11H5z',a)+P('M6 3h12v3H6z',b)+(t=='roupa'?'':P('M6 12h4v3H6zM14 12h4v3h-4z',b)),
 bot:(a,b)=>P('M4 4h6v10l3 3v3H3z',a)+P('M14 4h5v10l3 3v3h-9l1-4z',a)+P('M3 18h10v3H3zM13 18h9v3h-9z',b)
};
for(const t in TRAJES){const T=TRAJES[t];Object.keys(PECAS).forEach((k,i)=>{const id=t+'_'+k,arm=T.arm*PECAS[k].p;ITENS[id]={n:T[k],arm,sl:k,tj:t,cor:T.cor,cor2:T.cor2,s:DESENHO[k](T.cor,T.cor2,t)};RECEITAS.push({id,c:T.c[i],l:T.l[i],tj:t,d:'Reduz o dano em '+String(+(arm*100).toFixed(1)).replace('.',',')+'%.'})})}
// chance de achar uma peça em caixas, por local e nível de perigo
const LOOT_TRAJE={mata:[0,['roupa',.12],['patrulha',.16],['tatico',.18]],pedreira:[0,['colete',.14],['patrulha',.2],['tatico',.22]],cidade:[0,['colete',.08],['patrulha',.09],['tatico',.09]]};
const QUEDA_TRAJE={soldado:[0,['patrulha',.05],['patrulha',.12],['tatico',.12]],gigante:[0,['colete',.35],['patrulha',.45],['blindado',.25]],colosso:[0,0,0,['blindado',1]]};

// ---------- Golpes dos chefes ----------
// pan = pancada no chão (raio), inv = investida (velocidade e alcance), ped = pedra arremessada. av = segundos de aviso, f = força
const CHEFES={gigante:{pan:{av:1,raio:140,f:.9},inv:{av:.95,v:400,alc:400,f:1.1},esp:3.2,cansa:1.6},
 colosso:{pan:{av:.95,raio:168,f:1},inv:{av:.85,v:470,alc:480,f:1.2},ped:{av:1.15,raio:78,f:.7},esp:2.4,cansa:1.5}};
// horda: quantos infectados e gigantes vêm em cada noite de horda (o Colosso fica fora dela)
const tamHorda=d=>({n:d<=12?6+d:Math.min(50,20+Math.round((d-12)*.48)),g:d<20?0:Math.min(4,1+Math.floor((d-20)/20))});

// ---------- Horta, caça e cozinha ----------
const SEM=c=>P('M8 5c5 4 5 9 0 13-5-4-5-9 0-13z',c)+P('M16 7c4 4 4 8 0 12-4-4-4-8 0-12z',c)+L('M8 9v5M16 11v4','#4a2516',1.3);
const COXA=(a,b)=>P('M8 5c6-4 13 1 12 7-1 5-7 6-11 4l-2 1-3-4 2-2c-1-2 0-5 2-6z',a)+P('M10 6c3-2 7-1 8 2-3-1-6-1-8 0z',b)+L('M6 15l-3 4M3 16.500l2.500 3','#f7f0e2',2.6);
Object.assign(ITENS,{
 sem_cenoura:{n:'Semente de cenoura',nota:'Plante na horta para colher cenouras',s:SEM('#e08a35')},
 sem_morango:{n:'Semente de morango',nota:'Plante na horta para colher morangos',s:SEM('#d8543f')},
 sem_pequi:{n:'Semente de pequi',nota:'Plante na horta para colher pequi',s:SEM('#a9b03a')},
 cenoura:{n:'Cenoura',food:12,s:P('M14 8c3 1 3 4 1 6-3 4-7 7-11 8 1-4 3-9 7-12 1-1 2-2 3-2z','#ef7f22')+L('M10 13l2 1.500M8 16.500l1.500 1','#b9560f',1.3)+L('M14.500 8.500C14 6 15 4 17 2.500M15 9c1-3 3-4 6-4M15.500 9.500c2-1 4-1 6 0','#5f8f35',2)},
 morango:{n:'Morango',food:9,water:9,s:P('M12 21C6 18 3 12 6 8c3-2 9-2 12 0 3 4 0 10-6 13z','#d8301f')+P('M6 8l3-3 3 2 3-2 3 3-4 1-2 2-2-2z','#5f8f35')+L('M9 12v.6M13 13v.6M10.500 16v.6M15.500 11.500v.6','#ffd97a',1.5)},
 pena:{n:'Pena',s:P('M5 19C5 10 11 4 20 3c0 8-5 14-13 15z','#efe6d2')+P('M12 6c3-2 5-3 8-3 0 3-1 6-3 8z','#a8622f')+L('M3 21L16 7','#8a5a35',1.4)},
 avec:{n:'Ave crua',food:8,hurt:6,s:COXA('#e9a58f','#f6cdbd')},
 ave:{n:'Ave assada',food:34,heal:10,s:COXA('#a85a22','#d08a45')},
 ensopado:{n:'Ensopado',food:70,water:15,heal:45,s:P('M2 11h20c0 6-4 10-10 10S2 17 2 11z','#4d4642')+P('M3 11c0-3 18-3 18 0 0 2-18 2-18 0z','#c9722b')+P('M7 10h3v2H7zM13 9.500h3v2h-3z','#ef8f32')+L('M9 6c-1-1.500 1-2 0-3.500M14 6c-1-1.500 1-2 0-3.500','#d9cbb0',1.5)}
});
RECEITAS.push({id:'ave',c:{avec:1,madeira:1},l:1,st:'fogueira',d:'De galinha ou de peru. Mata a fome e recupera vida.'},
 {id:'ensopado',c:{cenoura:2,carnec:1,agua:1,madeira:1},l:1,st:'fogueira',d:'Feito com javali. A comida mais forte.'},{id:'ensopado',c:{cenoura:2,avec:1,agua:1,madeira:1},l:1,st:'fogueira',d:'Feito com ave. A comida mais forte.'});
// baú vazio recolhido, para colocar em outro lugar
ITENS.bau={n:'Baú vazio',nota:'Coloque de novo em qualquer lugar do abrigo',s:OBRAS.bau.s};
// ---------- Mais espaço: mochila de expedição e baú grande, com materiais próprios ----------
Object.assign(ITENS,{
 corda:{n:'Corda',s:L('M6 7c4-4 12-3 12 1s-12 3-12 7 9 5 12 2','#b98a4a',4.2)+L('M7 7c4-3 10-2 10 1M7 14.500c1 3 7 3.500 10 1','#e6c88c',1.3)},
 courot:{n:'Couro curtido',s:P('M4 6c5-2 11-2 16 0v12c-5 2-11 2-16 0z','#7a3f1d')+P('M4 6c5-2 11-2 16 0v3c-5-2-11-2-16 0z','#a8622f')+L('M7 11v6M17 11v6','#e6c88c',1.2)},
 ferragem:{n:'Ferragem',s:P('M4 4h7v12h9v5H4z','#7f8c96')+P('M4 4h7v2H4z','#c0cbd2')+P('M6.500 8h2v2h-2zM6.500 16h2v2h-2zM14 17.500h2v2h-2z','#2c3338')},
 mochilag:{n:'Mochila de expedição',bag:20,s:P('M6 10c0-6 12-6 12 0v11H6z','#5c4a2c')+P('M8 14h8v5H8z','#86703f')+P('M3 13h3v7H3zM18 13h3v7h-3z','#463820')+P('M4 4h16v4H4z','#8f3f24')+L('M8 4v4M16 4v4','#e6c88c',1.4)}
});
OBRAS.baug={n:'Baú grande',c:{madeira:20,ferragem:6,corda:2},l:6,hp:160,d:'Guarda 40 itens, o dobro do comum. Ferragem se faz no forno.',s:P('M2 8c0-5 20-5 20 0v13H2z','#6a3b18')+P('M2 11h20v2H2z','#3a2010')+P('M5 5h2.500v16H5zM16.500 5H19v16h-2.500z','#8b979f')+P('M10 9.500h4v6h-4z','#ffc21f')};
ITENS.baug={n:'Baú grande vazio',nota:'Coloque de novo em qualquer lugar do abrigo',s:OBRAS.baug.s};
OBRAS.bau.d='Guarda 20 itens. O que fica nele não se perde.';
RECEITAS.push({id:'corda',c:{fibra:6},l:1,d:'Fibra trançada. Usada na mochila de expedição e no baú grande.'},
 {id:'courot',c:{couro:2,agua:1},l:1,st:'fogueira',d:'Couro tratado, mais resistente. Usado na mochila de expedição.'},
 {id:'ferragem',q:2,c:{ferro:1,madeira:1},l:1,st:'forno',d:'Fivelas e cantoneiras para a mochila de expedição e o baú grande.'},
 {id:'mochilag',c:{courot:4,corda:3,ferragem:2,pano:4},l:7,d:'Mais 20 espaços, o dobro da mochila grande. O couro se curte na fogueira e a ferragem sai do forno.'});
{const o={...OBRAS};for(const k in OBRAS)delete OBRAS[k];for(const k in o){if(k!='baug')OBRAS[k]=o[k];if(k=='bau')OBRAS.baug=o.baug}}
// cada semente: o que rende, quanto, em quantos segundos e onde achar
const PLANTAS={
 semente:{g:'fibra',q:8,t:120,o:'Arbustos em qualquer lugar'},
 sem_cenoura:{g:'cenoura',q:4,t:180,o:'Capim e caixas da Mata e da Pedreira'},
 sem_morango:{g:'morango',q:5,t:180,o:'Arbustos e caixas da Mata e da Cidade'},
 sem_pequi:{g:'fruta',q:5,t:180,o:'Arbustos em qualquer lugar'}};
// 0 recém-plantada, 1 pronta para colher, -1 sem nada plantado
const faseH=(s,clock)=>PLANTAS[s.p]?Math.max(0,Math.min(1,(clock-s.c)/PLANTAS[s.p].t)):-1;
// chance de achar sementes ao colher: [semente, chance]
const ACHA_SEM={arbusto:{'':[['semente',.35],['sem_pequi',.18]],mata:[['sem_morango',.14]],cidade:[['sem_morango',.25]]},capim:{mata:[['sem_cenoura',.12]],pedreira:[['sem_cenoura',.14]]}};
MISSOES.push(['Cace 3 galinhas ou perus','k_ave',3],['Plante e colha cenouras na horta','h_sem_cenoura',1],['Cozinhe um ensopado','c_ensopado',1]);
DICAS.push([['Elas ficam na Mata do Ipê e em volta do abrigo.','Fogem quando você chega perto, mas cansam logo. Corra atrás ou use o arco.','Dão carne e penas, que servem para fazer flechas.']],
 [['A semente de cenoura sai do capim e das caixas da Mata e da Pedreira.','Fique ao lado da horta, toque em Plantar e escolha a semente.','Fica pronta em 3 minutos e devolve pelo menos 1 semente.'],'build','Abrir Construir'],
 [['Junte 2 cenouras, 1 carne crua, 1 água limpa e 1 madeira.','Fique ao lado da fogueira e toque em Cozinhar.','Espere alguns segundos e toque em Recolher.']]);

// ---------- Eventos surpresa e pedidos do rádio ----------
COISAS.queda={n:'Abrir',hp:1,r:24,xp:0};
const EVENTOS={
 caixa:{n:'Queda de suprimentos',d:'Uma caixa caiu de paraquedas. Vá até lá e siga a seta azul. Há infectados por perto. Com sorte, vem até uma arma.',cor:'#c23a24',s:P('M2 9C3 1 21 1 22 9l-10 8z','#c23a24')+P('M8.500 9c0-7 7-7 7 0l-3.500 8z','#f6e6c6')+P('M8 15h8v7H8z','#8a5227')},
 merc:{n:'Comerciante no abrigo',d:'Ele troca itens até anoitecer. Siga a seta azul e toque em Trocar.',cor:'#4f7a3a',s:P('M5 21v-7c0-5 14-5 14 0v7z','#4f7a3a')+P('M8 8c0-6 8-6 8 0 0 5-8 5-8 0z','#c98a5c')+P('M3 7h18l-4-2c-1-5-9-5-10 0z','#6a3b18')},
 chuva:{n:'Tempestade',d:'Os coletores enchem 4 vezes mais rápido, a horta cresce em dobro e a chuva mata um pouco da sede. Os infectados enxergam menos, e você também.',cor:'#2c86a8',s:P('M5 13c-4-1-3-7 1-7 2-5 10-5 11 0 5 0 5 7 1 7z','#8fa3ad')+L('M7 16l-1.500 4M12 16l-1.500 4M17 16l-1.500 4','#4fb0d0',2)},
 lua:{n:'Lua vermelha',d:'Os infectados dão o dobro de experiência e de itens, mas aparecem mais deles no abrigo.',cor:'#8f1f0e',s:P('M12 3a9 9 0 100 18 9 9 0 000-18z','#d8402a')+P('M8 8a2 2 0 100 4 2 2 0 000-4zM14 12a2.500 2.500 0 100 5 2.500 2.500 0 000-5z','#a12612')}};
// o que vem na caixa que cai, por nível de perigo do local
const QUEDA=[null,['ferro:6','couro:5','bandagem:4','corda:3','circuito:2','flecha:20','agua:4'],['aco:4','polvora:5','municao:20','kit:2','madeirad:6','kevlar:2','circuito:3'],['aco:6','titanio:3','kevlar:5','kit:3','municao:30','polvora:6','circuito:4']];
// chance de vir também uma arma nova
const QUEDA_ARMA=[.15,['arco','facao'],['pistola','guerra'],['escopeta','rifle']];
// trocas do comerciante: [dá, quanto, recebe, quanto, nível]
const TROCAS=[['madeira',15,'couro',4,1],['fibra',12,'bandagem',4,1],['pedra',15,'ferro',4,1],['fruta',8,'agua',5,1],['pena',6,'flecha',20,3],['pano',6,'corda',3,3],['ave',3,'courot',3,4],['sucata',10,'circuito',2,4],['ferro',6,'aco',4,6],['cenoura',6,'kit',2,6],['ensopado',2,'ferragem',8,6],['carvao',6,'polvora',6,7],['morango',8,'municao',20,7],['madeirad',6,'kevlar',3,10],['aco',6,'titanio',2,12]];
// pedidos do rádio: k = conta o que você faz depois do pedido; e = entrega itens. Cabem num dia do jogo
const PEDIDOS=[
 {k:'k_inf',t:'Derrote # infectados',n:[6,10],l:1,q:'Limpe o caminho para quem está tentando chegar ao posto.',i:'lanca'},
 {k:'k_ave',t:'Cace # aves',n:[2,3],l:1,q:'A despensa do posto está vazia.',i:'avec'},
 {k:'k_javali',t:'Derrote # javalis',n:[2,3],l:1,q:'Eles estão destruindo a plantação de uma família.',i:'carnec'},
 {k:'g_madeira',t:'Colete # madeiras',n:[20,32],l:1,q:'Vamos avisar onde deixar uma parte. O resto é seu.',i:'madeira'},
 {k:'g_pedra',t:'Colete # pedras',n:[20,28],l:1,q:'Precisamos saber quanto a região ainda rende.',i:'pedra'},
 {k:'g_minerio',t:'Colete # minérios de ferro',n:[10,16],l:3,q:'O posto quer mapear o minério da Pedreira.',i:'minerio'},
 {k:'cx',t:'Abra # caixas',n:[2,4],l:1,q:'Alguém escondeu mensagens nas caixas da região.',i:'circuito'},
 {k:'horta',t:'Colha # vezes na horta',n:[2,3],l:3,q:'Queremos provar que dá para plantar aqui de novo.',i:'cenoura'},
 {k:'k_gigante',t:'Derrote # gigante',n:[1,1],l:8,q:'Ele está bloqueando a estrada para o posto.',i:'guerra'},
 {e:'carne',t:'Entregue # carnes assadas',n:[2,4],l:1,q:'Chegaram sobreviventes com fome.'},
 {e:'agua',t:'Entregue # águas limpas',n:[4,6],l:1,q:'O poço do posto secou.'},
 {e:'bandagem',t:'Entregue # bandagens',n:[3,5],l:1,q:'Os feridos precisam de curativos.'},
 {e:'corda',t:'Entregue # cordas',n:[2,3],l:3,q:'Vamos içar uma antena nova.'},
 {e:'ferro',t:'Entregue # barras de ferro',n:[4,7],l:4,q:'O portão do posto não aguenta outra horda.'},
 {e:'couro',t:'Entregue # couros',n:[3,5],l:3,q:'As botas da patrulha estão no fim.'},
 {e:'aco',t:'Entregue # barras de aço',n:[2,4],l:7,q:'Estamos consertando o gerador.'},
 {e:'ensopado',t:'Entregue # ensopados',n:[1,2],l:5,q:'As crianças do posto pediram comida de verdade.'}];
const PREMIOS=[null,['ferro:4','bandagem:4','couro:4','corda:3','circuito:1','flecha:20'],['aco:3','kit:2','municao:20','polvora:4','kevlar:1','circuito:2'],['aco:5','kevlar:3','titanio:2','kit:3','municao:30','madeirad:5']];
