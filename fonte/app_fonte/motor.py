import numpy as np,onnxruntime as ort,espeakng_loader,phonemizer,re
from phonemizer.backend.espeak.wrapper import EspeakWrapper as W
W.set_library(espeakng_loader.get_library_path());W.set_data_path(espeakng_loader.get_data_path())
B=phonemizer.backend.EspeakBackend('pt-br',preserve_punctuation=True,with_stress=True,tie='^')
M='modelos/kokoro-multi-lang-v1_0/'
V={}
for l in open(M+'tokens.txt',encoding='utf8'):
    a=l.rstrip('\n').rsplit(' ',1);V[a[0] or ' ']=int(a[1])
o=ort.SessionOptions();o.intra_op_num_threads=4
S=ort.InferenceSession(M+'model.onnx',o)
E=np.fromfile(M+'voices.bin',dtype=np.float32).reshape(54,-1,1,256)
T=[('a^ɪ','I'),('a^ʊ','W'),('d^z','ʣ'),('d^ʒ','ʤ'),('e^ɪ','A'),('o^ʊ','O'),('t^s','ʦ'),('t^ʃ','ʧ'),('ɔ^ɪ','Y')]
def fon(t):
    p=B.phonemize([t])[0].strip()
    for a,b in T:p=p.replace(a,b)
    return p.replace('^','').replace('r','ɾ' if 0 else 'r').replace('̃','̃')
falta=set()
def fala(t,sid,vel=1.0,mistura=None):
    p=fon(t);falta.update(c for c in p if c not in V);ids=[V[c] for c in p if c in V][:508]
    e=E[sid] if mistura is None else E[sid]*(1-mistura[1])+E[mistura[0]]*mistura[1]
    i={x.name:x for x in S.get_inputs()};n=list(i)
    f={n[0]:np.array([[0,*ids,0]],dtype=np.int64),n[1]:e[min(len(ids),e.shape[0]-1)].astype(np.float32),n[2]:np.array([vel],dtype=np.float32 if 'float' in i[n[2]].type else np.int32)}
    return S.run(None,f)[0].reshape(-1),p
