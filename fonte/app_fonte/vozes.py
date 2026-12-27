#!/usr/bin/env python3
"""Grava as falas da história. Voz: modelo Kokoro 82M (Apache 2.0), vozes em português do Brasil.
Uso, na pasta que tem motor.py: python vozes.py <pasta do jogo> [ids...]"""
import json,re,subprocess,sys
from pathlib import Path
import numpy as np
SR=24000;J=Path(sys.argv[1]);so=sys.argv[2:]
# personagem: (voz, velocidade, mistura, tom, efeito)
P={'eu':(43,.94,None,.965,'limpo'),'le':(43,.92,None,.965,'limpo'),'helena':(42,.93,None,1,'radio'),'mae':(42,.88,None,.94,'limpo'),
 'tropeiro':(44,.86,None,.91,'limpo'),'capataz':(44,.95,(43,.35),.95,'fita'),'soldado':(43,1.0,(44,.3),1.07,'fita'),'tecnico':(44,.95,(43,.6),1.05,'limpo'),'fita':(42,.93,None,1,'fita')}
B='BATIDAS'
F={
'bolso':[[('eu','Ao guardar o machado, você sente algo no bolso da calça. Um papel dobrado em quatro, já gasto nas dobras.')],[('le','Se você acordou, deu certo.'),('le','Fique longe das antenas.'),('le','E não ligue o rádio.')],[('eu','Você lê três vezes. Não se lembra de ter escrito aquilo.'),('eu','Mas a letra... é a sua.')]],
'noite':[[('eu','Eles vieram de todos os lados, mas o que assustou não foi isso.')],[('eu','De tempos em tempos, todos paravam ao mesmo tempo e viravam a cabeça para o mesmo ponto. Para o norte.')],[('eu','Como quem escuta alguém chamar.')]],
'tropeiro':[[('tropeiro','Os bichos foram embora antes das pessoas. Os cachorros uivaram às três da tarde, todos juntos, e correram para o sul.')],[('tropeiro','A minha mulher diz que escuta um zumbido. Eu não escuto nada.')],[('tropeiro','Hoje ela saiu andando no meio da noite, descalça.'),('tropeiro','Quando segurei o braço dela, ela não me conheceu.')]],
'ordem':[[('le','Cliente: Instituto Horizonte. Serviço: abertura de poço, noventa metros.')],[('le','Observação: o contratado não deve perguntar a finalidade.')],[('eu','No rodapé, a lápis:'),('capataz!','Pagaram o triplo. Mas por que o cadeado da tampa fica do lado de fora?')]],
'cinco':[[('eu','Você risca os dias na parede, e só então percebe.')],[('eu','As hordas vêm de cinco em cinco dias, sempre na mesma hora.')],[('eu','Doença não usa relógio.'),('eu','Alguém usa.')]],
'geladeira':[[('mae','Filho, fomos para o posto do Planalto. A moça do rádio disse que lá é seguro. Pediu para levar comida, remédio e metal.')],[('mae','Ela é muito educada. Só achei estranho uma coisa: me chamou pelo nome, e eu não tinha dito.')],[('mae','Venha logo.'),('mae','Mãe.')]],
'voz':[[('eu','A voz do posto é calma, de quem já fez aquilo muitas vezes.')],[('eu','Antes de se apresentar, antes de perguntar quem fala, ela disse duas palavras:')],[('helena','Você demorou.')],[('eu','À noite, você tira do bolso o papel com a sua letra. Não ligue o rádio.'),('eu','Tarde demais.')]],
'entrega':[[('eu','Desta vez você deixou a encomenda no ponto combinado e se escondeu no mato para ver quem vinha buscar.')],[('eu','Ninguém veio.')],[('eu','De manhã, a caixa tinha sumido. Na terra fofa em volta, não havia uma única pegada. Só um círculo de poeira, como se o chão tivesse se aberto e fechado.')]],
'coleira':[[('eu','Uma coleira de couro, com uma placa de metal:')],[('le','Instituto Horizonte. Animal trinta e um. Responde ao tom. Intervalo entre os testes: cinco dias.')],[('eu','Atrás, riscado com a ponta de uma faca:'),('le','Funciona em gente.')]],
'capataz':[[('capataz','Hoje concretamos a boca do poço. Mandaram fazer rápido.')],[('capataz','Quando o caminhão desligou, todo mundo ouviu. Lá de baixo, bateram de volta. Três batidas. Pausa. Três batidas.'),(B,'')],[('capataz','O engenheiro disse que era água nos canos.'),('capataz','Água não espera a gente responder.')]],
'jornal':[[('le','Lua vermelha assusta moradores.')],[('le','O Instituto Horizonte nega qualquer relação entre a cor da lua e as novas antenas do vale. É poeira, garante a diretora do projeto, Helena Prado.')],[('eu','A foto está rasgada. Sobrou só metade: a diretora sorrindo, com a mão no ombro de alguém que foi arrancado do papel.')]],
'ficha':[[('le','Voluntário sete. Soldado Nunes, vinte e quatro anos. Altura na entrada: um metro e oitenta e dois. Na décima primeira semana: quatro metros e trinta.')],[('le','A armadura foi soldada ao corpo para conter o crescimento. Ainda atende pelo nome.'),('le','Às vezes chora.')],[('eu','Autorizado por: a assinatura foi queimada com cigarro. Só dá para ver a primeira curva da letra.'),('eu','Você conhece aquela curva.')]],
'soldado':[[('soldado','Repetindo a ordem: ninguém derruba as antenas. Os infectados não encostam nelas, e nós também não.')],[('soldado','Quem derrubou a do sul foi o doutor. Fugiu depois. Se acharem, tragam vivo. Só ele sabe desligar o resto.')],[('soldado','Descrição:')],[('eu','A fita acaba aí.')]],
'nunes':[[('eu','Sob a placa do peito do Colosso havia um papel plastificado, guardado com cuidado: a planta de uma moto, feita para aguentar a estrada do Vale das Antenas.')],[('eu','No verso, uma frase escrita às pressas. A letra é a sua.')],[('le','Perdão, Nunes.')],[('eu','Fim do capítulo um.')]],
'estrada':[[('eu','O motor tossiu duas vezes, e pegou na terceira.')],[('eu','Atrás de você, no abrigo, o rádio chiou. Ele estava desligado.')],[('helena','Não venha.'),('eu','Disse a voz.')],[('eu','Foi a primeira vez que ela pediu para você não fazer alguma coisa.')]],
'antenas':[[('tecnico','Refiz as contas quatro vezes. As antenas não transmitem para fora do vale.')],[('tecnico','Não há cidade nenhuma ouvindo. Não há satélite.')],[('tecnico','Elas apontam para baixo.')]],
'posto':[[('eu','A porta abre com um estalo. A poeira no chão tem anos. Nenhuma cama, nenhum prato, nenhuma Helena.')],[('eu','Só um gravador numa mesa, ligado a um cabo grosso como um braço. Você aperta a tecla.'),('fita','Aqui é o posto do Planalto.'),('eu','É uma fita.')],[('eu','Mas então, quem respondia quando você falava?')],[('eu','O cabo desce por um buraco no piso. Você encosta o ouvido no metal frio.')],[('eu','Lá de baixo, três batidas. Pausa. Três batidas.'),(B,'')],[('eu','Fim do capítulo dois.')]],
'radio':[[('helena','Aqui é o posto do Planalto. Recebemos seu sinal. Há outros sobreviventes, mas os locais mais perigosos precisam ser limpos. Contamos com você.')]],
}
if __name__=='__main__':
    sys.path.insert(0,'.');from motor import fala
    rg=np.random.default_rng(7)
    def ff(y,f):
        r=subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af',f,'-f','f32le','-ar',str(SR),'-ac','1','-'],input=y.astype(np.float32).tobytes(),capture_output=True,check=True);return np.frombuffer(r.stdout,np.float32).copy()
    def tira(y):
        a=np.flatnonzero(np.abs(y)>.012);return y[max(0,a[0]-600):a[-1]+1800] if len(a) else y
    def batidas():
        y=np.zeros(int(SR*4.6),np.float32);n=int(SR*.35);t=np.arange(n)/SR
        for s in(.3,.75,1.2,2.7,3.15,3.6):
            k=(np.sin(2*np.pi*(62*t+6*np.exp(-t*30)))*np.exp(-t*13)+.25*np.sin(2*np.pi*181*t)*np.exp(-t*28)).astype(np.float32);i=int(s*SR);y[i:i+n]+=k*.8
        return ff(y,'aecho=.8:.6:90|170:.35|.2,lowpass=f=900')
    E={'limpo':'highpass=f=70,acompressor=threshold=.12:ratio=2.5:attack=8:release=160','radio':'highpass=f=420,lowpass=f=2900,acompressor=threshold=.06:ratio=6:attack=3:release=90,volume=1.5','fita':'highpass=f=260,lowpass=f=3600,vibrato=f=5:d=.035,acompressor=threshold=.09:ratio=4,volume=1.25'}
    def voz(q,t):
        ef=None
        if q.endswith('!'):q=q[:-1];ef='limpo'
        s,v,m,tom,e=P[q];e=ef or e;y,_=fala(t,s,v,m);y=tira(y)
        if tom!=1:y=ff(y,f'asetrate={int(SR*tom)},aresample={SR},atempo={1/tom:.5f}')
        r=np.sqrt(np.mean(y**2))+1e-6;y=ff(y*(.09/r),E[e]);r=np.sqrt(np.mean(y**2))+1e-6;y*=.1/r
        if e!='limpo':
            n=ff(rg.normal(0,1,len(y)+int(SR*.5)).astype(np.float32),'highpass=f=700,lowpass=f=4200')*(.012 if e=='radio' else .007);z=np.zeros(len(n),np.float32);i=int(SR*.25);z[i:i+len(y)]=y[:len(z)-i];y=z+n;k=int(SR*.04);y[:k]*=np.linspace(0,1,k);y[-k:]*=np.linspace(1,0,k)
        return y
    T=J/'falas.js';tab=json.loads(re.search(r'=(\{.*\})',T.read_text()).group(1)) if T.exists() else {}
    for id,L in F.items():
        if so and id not in so:continue
        o=[np.zeros(int(SR*.25),np.float32)];n=len(o[0]);ts=[]
        for par in L:
            ts.append(round(n/SR,2))
            for q,t in par:
                y=batidas() if q==B else voz(q,t);s=np.zeros(int(SR*.38),np.float32);o+=[y,s];n+=len(y)+len(s)
            s=np.zeros(int(SR*.4),np.float32);o.append(s);n+=len(s)
        y=np.concatenate(o);y=np.tanh(y*1.5)/1.5
        subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af','alimiter=limit=.9','-c:a','libmp3lame','-b:a','48k',str(J/'voz'/(id+'.mp3'))],input=y.tobytes(),check=True)
        tab[id]=[round(n/SR,2),*ts];print(id,tab[id][0],flush=True)
    T.write_text('// feito por app_fonte/vozes.py: duração de cada fala e o segundo em que cada parágrafo começa\nconst FALAS='+json.dumps(tab,separators=(',',':'))+';\n')
