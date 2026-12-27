#!/usr/bin/env python3
"""Monta a versão instalável do jogo. Uso: monta_app.py <pasta do jogo> <pasta de saída>"""
import hashlib,json,re,shutil,sys
from pathlib import Path
J,S=Path(sys.argv[1]),Path(sys.argv[2]);F=J/'app_fonte'
S.mkdir(parents=True,exist_ok=True)
JS=['dados.js','historia.js','falas.js','realista.js','som.js','jogo.js','mundo3d.js','golpes.js','three.module.min.js','modelos.bin']
for f in JS:shutil.copy2(J/f,S/f)
for d in['tex','som','voz']:shutil.copytree(J/d,S/d,dirs_exist_ok=True)
for d in['fontes','icones']:shutil.copytree(F/d,S/d,dirs_exist_ok=True)
shutil.copy2(F/'app.js',S/'app.js')
h=(J/'index.html').read_text()
def troca(a,b):
    global h
    assert h.count(a)==1,(h.count(a),a);h=h.replace(a,b)
h,n=re.subn(r'<meta name="claude:search"[^>]*>\n?','',h);assert n==1
h,n=re.subn(r'<link href="https://fonts\.googleapis\.com[^>]*>\n?','',h);assert n==1
troca('<style>','''<meta name="robots" content="noindex">
<meta name="theme-color" content="#5d2316">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icones/chapeu-192.png"><link rel="apple-touch-icon" href="icones/chapeu-180.png">
<meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Cerrado"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<script>window.CVAPP=1</script>
<style>
'''+(F/'fontes'/'fontes.css').read_text())
troca('<small id="cloud">','<button class="btn" id="bAtu" hidden>Atualizar o jogo</button><small id="offline" role="status"></small><small id="cloud">')
troca('<script src="jogo.js"></script>','<script src="jogo.js"></script><script src="app.js"></script>')
(S/'index.html').write_text(h)
(S/'manifest.webmanifest').write_text(json.dumps({'name':'Cerrado Vermelho','short_name':'Cerrado','description':'Jogo de sobrevivência no cerrado.','lang':'pt-BR','start_url':'./','scope':'./','id':'./','display':'fullscreen','display_override':['fullscreen','standalone'],'orientation':'any','background_color':'#5d2316','theme_color':'#5d2316','categories':['games'],
 'icons':[{'src':'icones/chapeu-192.png','sizes':'192x192','type':'image/png'},{'src':'icones/chapeu-512.png','sizes':'512x512','type':'image/png'},{'src':'icones/chapeu-512m.png','sizes':'512x512','type':'image/png','purpose':'maskable'}]},ensure_ascii=False,indent=1))
arq={p.relative_to(S).as_posix():hashlib.sha256(p.read_bytes()).hexdigest()[:12] for p in sorted(S.rglob('*')) if p.is_file() and p.name not in('sw.js','README.md','.nojekyll') and '.git' not in p.parts and p.suffix not in('.css','.txt')}
t=(F/'sw.js').read_text();assert t.count('/*ARQUIVOS*/{}')==1
(S/'sw.js').write_text(t.replace('/*ARQUIVOS*/{}',json.dumps(arq,indent=1)))
(S/'.nojekyll').write_text('')
print(len(arq),'arquivos,',round(sum((S/f).stat().st_size for f in arq)/1e6,1),'MB')
