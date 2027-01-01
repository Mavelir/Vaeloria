# VAELORIA — O Véu das Origens

Jogo narrativo de fantasia, em 3ª pessoa e mundo aberto, que roda direto no navegador. Todo feito por código, sem Unity e sem Blender.

## Jogar

**https://mavelir.github.io/Vaeloria/**

## Jogar neste computador

É preciso ter o [Node.js](https://nodejs.org). Depois, na pasta do projeto:

```
node oficina/servidor.mjs
```

Abra http://localhost:5179/jogo/index.html

## Controles

| Tecla | Ação |
|---|---|
| W A S D | andar |
| Shift | correr |
| Espaço | pular |
| Mouse | girar a câmera |
| Scroll | aproximar e afastar |
| E | tira e guarda a bússola, o menu do jogo (mapa, inventário, caderno, magias, personagem, objetivos e configurações) |
| R | abre o mapa direto (a roda aproxima, arrastar passeia) |
| F | interagir |
| Q | sentar |
| T | tela cheia |
| Esc | pausa |

Correr gasta energia: acima da metade ela dispara, abaixo da metade corre mais devagar e, quando acaba, só anda até se recuperar. Sentar recupera mais depressa.

## Pastas

- `jogo/`: o jogo
- `jogo/abertura/`: a cinemática de abertura (os tempos ficam em `roteiro.js`)
- `oficina/`: ferramentas usadas para preparar os modelos, as vozes e os testes
- `VAELORIA-documento.md`: a história e as regras
- `ABERTURA-plano.md`: o plano da abertura na floresta
- `jogo/mavelir.js` e `jogo/arte/mavelir/`: a Mavelir feita no Blender, em versão de jogo: esqueleto completo, expressões do rosto, 30 mil fios e mechas que balançam, saia que acompanha as pernas; gerada por `oficina/leve.html` e comparada com a anterior em `oficina/compara.html`
- `jogo/tela/`: a tela inicial: a Mavelir na floresta (`tela.js`), as reações dela a cada opção do menu (`reacoes.js`) e os desenhos feitos por código (`desenhos.js`); as camadas da imagem saem de `oficina/tela-nova.html`
- `jogo/mapa.js`: o mapa pintado e a setinha; a pintura não é uma planta, então `PINOS` liga cada lugar e trilha do mundo ao seu ponto nela. A pintura sai de `oficina/mapa-arte.html` e a da casa, de `oficina/mapa-casa.html`
- `jogo/ornamentos.js`: os enfeites do HUD, do mapa e das Configurações, desenhados por código
- `jogo/mundo/`: o mundo aberto. `morro.js` é o relevo do vilarejo (patamares, escadarias, riacho); `vilarejo.js` monta rochas, flores, água e enfeites; `casas.js` tem um formato para cada chalé; `feira.js` tem as barracas e as lojinhas; `formas.js` guarda as formas que todos usam. `vivos.js` cuida da fumaça, do brilho das janelas, dos passarinhos, dos coelhos e das borboletas; `sons.js` faz os sons do lugar e diz em que chão ela pisa.
- `jogo/efeitos.js`: a imagem final: sombra de contato, raios de sol, brilho, foco, rastro ao girar e cor; também o relevo das texturas e a luz que atravessa folhas e pele. `agua.js` é a água com reflexo e refração. Tudo pode ser desligado em Configurações.
- `jogo/inicio/`: a cinemática do anjo, guardada e fora do jogo por enquanto (só a música e os sons são usados): o anjo e o seu esqueleto (`esqueleto.js`), o cetro, o nome e a música; os tempos ficam em `roteiro.js`
- `MAVELIR-evolucao.md`: as 3 etapas para evoluir a Mavelir, com prompts, parâmetros e critérios
- `ARTE-DO-ANJO.md`: prompt, export, código e critérios para a versão em imagem do anjo
- `CINEMATICA-ABERTURA-plano.md`: o plano da cinemática da tela inicial
- `TELA-INICIAL-plano.md`: o primeiro plano, já substituído
