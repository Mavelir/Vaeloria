# VAELORIA — Cinemática de abertura

Plano completo, já com os tempos do que está funcionando no jogo.

- **Duração:** 61 s de floresta + 33 s de quarto = cerca de **1 min 34 s**. Dá para pular (Enter ou botão).
- **Onde roda:** no navegador, no nosso próprio motor. O pedido citava Unity; vale a decisão anterior do projeto (sem Unity e sem Blender).
- **O que a cena não conta:** quem caminha, de quem são as vozes, o que é o objeto, quem é a criatura, e se foi sonho, lembrança, visão ou acontecimento real.

## 1. Storyboard

Tempo contado desde o clique em "Começar a história".

| Tempo | O que se vê | Câmera | Som | Animação |
|---|---|---|---|---|
| 0–4 s | Tela preta | parada | vento, folhas, água, um pássaro | — |
| 4–9 s | A imagem surge desfocada: copas e luz; a mão se ergue contra o sol | 1ª pessoa, olhando para cima, 56° | floresta viva | olhos abrindo; mão esquerda sobe |
| 9–12 s | Olha para baixo: mãos, manga, um objeto escuro cortado pelo quadro e fora de foco | desce para as mãos | pano roçando | a direita mostra o objeto sem deixar ver direito |
| 12–28 s | Caminha pela trilha: árvores antigas, raios de sol, partículas. **O ar vai ficando sombrio, a névoa fecha e os cogumelos luminosos acendem** (de 12 a 44 s). Toca uma flor. Um bichinho observa e some | andar com balanço leve; olha para a flor, para as copas, para o bicho | passos, sininho da flor, fuga do bicho | os braços balançam alternados; o ponto máximo cai em cada pisada |
| 28–30 s | Diminui o passo | quase para | **"Você demorou."** (voz feminina) | — |
| 31–35 s | Ninguém à vista; a floresta segue igual | parada, respirando | **"Eu não deveria ter encontrado você."**; depois o vento para e os bichos calam | partículas perdem força |
| 36–41 s | Uma árvore se torce sem vento | vira para ela e volta | madeira rangendo, um grave cresce | tronco e galhos se torcem devagar |
| 41–50 s | O espírito da floresta surge entre duas árvores, de pé, de frente, com olhos vermelhos; metade do corpo e do rosto fica atrás do tronco | fecha a lente devagar (56° → 30°) e **não desvia** | **"Ah… então começou."** | sai andando de lado, respira, ergue a mão enquanto fala, pisca uma vez e recua |
| 50–53 s | As mãos apertam o objeto; um símbolo acende por um instante | desce de repente, foco nas mãos | aperto, brilho | dedos fecham; a imagem treme uma vez |
| 53–58 s | Volta à floresta: a criatura sumiu e a ruína antiga muda de forma. A luz esfria | sobe e vira para a ruína | pedra se movendo; uma risada baixa e distante | blocos se rearranjam |
| 58–59,6 s | Tudo ondula, borra e escurece nas bordas | lente abre | som abafado | — |
| 59,6 s | **Corte seco para o preto** | — | **silêncio total por 2,8 s** | — |
| 62,4 s | Ainda preto | — | respiração rápida | — |
| 64–67 s | Quarto. Mavelir dorme | bem perto do rosto | respiração | peito sobe rápido |
| 66,8 s | Os olhos se abrem de uma vez. Não há grito | mesma posição | coração | pálpebras em 0,1 s; ela fica imóvel |
| 68–77 s | Olha o quarto, leva a mão ao peito, recupera o ar, fecha os olhos por um instante | recua um pouco | a respiração vai acalmando | olhar para os dois lados; mão no peito |
| 77–79 s | Pensativa | parada | quase nada | testa relaxa |
| 79–82 s | O artefato de Auren brilha de leve em primeiro plano; ela olha, ao fundo | junto ao criado-mudo | quase nada | vira a cabeça |
| 82–89 s | Senta, vira para a beira da cama, levanta | acompanha de frente e se afasta | passos no chão | cobertor escorrega |
| 89–94 s | Em pé, ao lado da cama | dá a volta nela em arco e para atrás: **já é a câmera do jogo** | a harpa do jogo entra baixinho | — |
| 94 s | **O jogador assume o controle**, sem corte | 3ª pessoa | jogo normal | — |

## 2. As 12 partes

Cada parte fica em seu próprio arquivo, em `jogo/abertura/`. O arquivo `roteiro.js` guarda **só os tempos e valores**; os outros leem dele. Para mudar o ritmo da cena, mexe-se em um lugar só.

| # | Parte | O que foi criado | Materiais | Onde está | Animação e sincronia |
|---|---|---|---|---|---|
| 1 | Floresta | trilha, árvores antigas, samambaias, flores, cogumelos luminosos, névoa rasteira, raios de sol, partículas, ruína | tudo gerado por código | `floresta.js` | trilha `sombra` (escuro, névoa e cogumelos juntos), vento, frio e tensão |
| 2 | Câmera em 1ª pessoa | olhar, lente, balanço do passo, respiração | — | `abertura.js` | trilhas `lado`, `alto`, `lente` |
| 3 | Caminhada | cerca de 21 m de trilha | — | `roteiro.js` (`passo`, `trilha`) | o som do passo sai da distância andada |
| 4 | Mãos e objeto | poses das duas mãos, objeto, símbolo | braços recortados do modelo da garota-cervo (`arte/maos.*`) | `maos.js`, `alcance.js` | lista `MAOS`: pose e hora |
| 5 | Áudio e vozes | ambiente, três vozes, risada, respiração | falas em `arte/vozes/` (voz do Windows transformada por `oficina/faz-vozes.mjs`); o resto é feito na hora | `vozes.js` | listas `SONS` e `FALAS` |
| 6 | Aparição da criatura | espírito da floresta em alta definição | seu modelo (`arte/espirito.glb`), vestido com a sua arte de frente e costas (`arte/espirito-arte.webp`); formas arredondadas, musgo, folhas e samambaias por código | `espirito.js`, `ossos.js`, `vultos.js` | esqueleto de 22 ossos: anda de lado, respira, fala, ergue a mão; trilhas `vulto`, `cabeca` e `gesto` |
| 7 | Distorção | desfoque, ondulação, separação de cores, bordas escuras | — | `lente.js` | trilhas `foco`, `onda`, `abafa` |
| 8 | Transição para o quarto | corte seco e silêncio; a floresta sai da memória | — | `jogo.js` (`rodaFilme`) | `CORTE` = 59,6 s |
| 9 | Despertar | olhos, medo quieto, respiração, mão no peito | a própria Mavelir | `despertar.js`, `rosto.js` | um relógio só para respiração, peito e som |
| 10 | Transição para 3ª pessoa | sentar, levantar, câmera em arco | — | `despertar.js` | termina na posição exata da câmera do jogo |
| 11 | Controle ao jogador | libera teclado e mouse, mostra os controles | — | `jogo.js` | no último quadro, sem corte |
| 12 | Primeiro diálogo com Liven | ele bate à porta | cena que já existia | `historia.js` (`chamado`) | depois de 3 coisas examinadas ou 80 s |

## 3. Leveza

- A floresta e o quarto nunca são desenhados ao mesmo tempo.
- As sombras da floresta são calculadas uma vez só.
- Só três arquivos de som, com 250 KB. As mãos e o espírito somam menos de 1 MB.
- A névoa e o brilho no chão são desenhos leves; só três lâmpadas de verdade acompanham os cogumelos mais próximos.

## 4. Rascunhos meus, esperando a sua aprovação

Nada disto é oficial até você aprovar:

- os **movimentos do espírito** (passos de lado e a mão erguida ao falar);
- a aparência do **objeto** (pedra escura com dois fios amarrados) e o desenho do **símbolo**;
- a **ruína** em arco e a forma em que ela se transforma;
- o **bichinho** que observa na trilha;
- as **vozes** de agora são provisórias, feitas com as vozes do Windows transformadas em sussurro.

## 5. Decidido por você

- Espírito: aparência da sua arte de frente e costas, corpo reto e **olhos vermelhos brilhantes**.
- A floresta escurece e enche de névoa durante a caminhada; cogumelos luminosos clareiam o caminho.
- Vozes definitivas: **Ginger** (feminina) e **Gideon** (masculina), do Higgsfield. Ainda não gravadas: dependem de créditos.
