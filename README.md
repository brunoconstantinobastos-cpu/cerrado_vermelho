# Cerrado Vermelho

Jogo de sobrevivência em português para celular e computador, que funciona sem internet depois de instalado.

## Instalar no celular
1. Abra o endereço do jogo no navegador.
2. iPhone (Safari): Compartilhar > Adicionar à Tela de Início. Android (Chrome): menu > Instalar app.
3. Abra pelo ícone uma vez com internet, até aparecer "Pronto para jogar sem internet".

## Arquivos
- A raiz contém o app pronto, do jeito que a página é servida.
- `fonte/` tem a página original e o que transforma o jogo em app (`fonte/app_fonte/monta_app.py`).

Para remontar: junte numa pasta os arquivos do jogo da raiz (`*.js`, `modelos.bin`, `som/`, `tex/`) com o conteúdo de `fonte/` e rode
`python3 app_fonte/monta_app.py <pasta do jogo> <pasta de saída>`. A lista em `sw.js` guarda a marca de cada arquivo, por isso é preciso remontar a cada mudança.

## Créditos
- Javali feito a partir de "Pig" e aves a partir de "Chicken", de Polyfork (polyfork.dev), CC BY 4.0, com alterações.
- Texturas de chão do Babylon.js, CC BY 4.0.
- Corpo humano do MakeHuman e animações de Quaternius, CC0.
- three.js, MIT. Efeitos sonoros de Kenney e de autores do OpenGameArt e do Freesound, CC0.
- Fontes Lilita One, Saira Stencil One e Nunito Sans, SIL Open Font License.
