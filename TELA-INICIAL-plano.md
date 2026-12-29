# VAELORIA — Plano da animação da tela inicial

Só o plano. Nada foi construído ainda.

- **Duração:** cerca de 38 s na primeira vez. Qualquer tecla ou toque pula direto para o menu.
- **Nas próximas vezes:** versão curta de 6 s (só a joia, a onda e o nome).
- **O que a cena não conta:** quem é a guardiã, quem quebrou a asa, de onde veio a joia e o que o cetro é dela.
- **Onde roda:** no navegador, como o resto do jogo. O seu texto cita Unity e Blender, mas a decisão que está valendo é não usar nenhum dos dois. As partes 5 e 6 trazem as duas versões, para o plano servir se isso mudar.

## 1. Sequência em cenas e momentos

Os números entre parênteses são os 12 momentos do seu pedido.

| Cena | Tempo | O que se vê | O que se ouve |
|---|---|---|---|
| **1. O escuro** | 0–5 s | Tela preta (1). Quase no fim, um contorno finíssimo no alto | Um grave distante, um sopro, uma nota de vidro (2) |
| **2. A lua escura** | 5–11 s | O contorno vira a borda de uma lua coberta por sombras (3). Partículas começam a subir, bem poucas (4) | O sopro vira vento lento; harpa muito grave |
| **3. A silhueta** | 11–17 s | Contra a borda da lua, uma forma grande e imóvel: um ombro, o arco de uma asa inteira (5). A outra asa termina cedo demais | Madeira e pedra se acomodando, como algo que não se move há séculos |
| **4. A asa e a joia** | 17–25 s | A câmera chega perto e passa pela quebra da asa (6). O rosto sem olho aparece só na penumbra. No peito, uma luz fraca pulsa (7) e, a cada batida, alcança mais longe (8) | Um coração lento, batida dupla, que cresce |
| **5. O cetro** | 25–29 s | A luz da joia toca um brilho no chão: é o cetro, cravado diante dela. Os ornamentos acendem um a um, no mesmo ritmo do coração (9) | Cada ornamento é uma nota; juntas formam o tema do jogo |
| **6. A onda** | 29–32 s | Joia e cetro batem juntos uma vez. Um anel de luz corre pelo chão e pelo ar (10). Clarão curto (11) | Silêncio de meio segundo, depois a onda grave |
| **7. O nome** | 32–37 s | As partículas empurradas pela onda voltam e preenchem as letras de VAELORIA (12) | O tema completo, na harpa, com um coro distante |
| **8. O menu** | 37–38 s | A cena se acalma e as opções aparecem | Vento, coração bem baixo, harpa espaçada |

**O clarão:** um só, com brilho máximo de 70%, em tom de joia e não branco, com subida de 0,15 s e descida de 1,2 s. As bordas da tela continuam escuras, para não perder o mistério.

## 2. Movimentos de câmera

É um **plano único, sem cortes**. A câmera é lenta e pesada, como se tivesse receio de acordar alguém.

| Cena | Movimento | Lente | Foco |
|---|---|---|---|
| 1–2 | Parada, olhando para cima, para a lua; desce devagar a partir de 8 s | 35° | lua |
| 3 | Continua descendo até a guardiã ocupar metade do quadro, contra a luz | 35° → 40° | contorno |
| 4 | Aproxima em arco pelo lado da asa quebrada; passa rente à quebra e termina de frente para o peito | 40° → 30° | asa, depois joia |
| 5 | Desce da joia até o cetro, acompanhando o caminho da luz | 30° → 36° | cetro |
| 6 | Para. Na onda, recua num impulso curto e estremece uma vez | 36° → 46° | quadro todo |
| 7–8 | Recuo suave até a posição do menu: lua no alto, guardiã à direita, nome e opções à esquerda | 46° → 42° | quadro todo |

No celular, em pé, o nome vai para o alto, a guardiã fica no centro e as opções embaixo. Com "reduzir animações" ligado no computador (o seu está), o tremor sai e o recuo fica mais suave; o resto continua igual.

## 3. Como cada elemento se anima

**Lua escura.** Um disco com borda iluminada e duas camadas de sombra que giram em velocidades diferentes. Só a borda brilha; o centro nunca se mostra.

**Partículas.** Até 700. Três comportamentos: flutuar (cenas 2 a 5), ser empurradas pela onda (6) e voltar para formar as letras (7). São sempre as mesmas partículas, e é isso que liga a magia ao nome.

**Guardiã.** Quase imóvel. Uma respiração a cada 7 s. A asa inteira abre poucos graus na cena 5. A quebrada tenta acompanhar e para no meio, sem dramatizar. A cabeça se inclina na direção do cetro uma única vez.

**Joia.** Batida dupla, como um coração. O ritmo vai de 26 para 44 batidas por minuto, e o alcance da luz, de um palmo até o rosto e as asas. Um relógio só comanda luz, som e cetro, então nunca saem de sincronia.

**Cetro.** Começa apagado e coberto de pó. A cada batida um ornamento acende, de baixo para cima. No fim, o pó se solta. A ligação com a guardiã aparece só no **ritmo igual** e no gesto da cabeça.

**Onda.** Um anel que cresce no chão, outro mais fraco no ar, e uma ondulação leve da imagem. A grama e o pó se deitam quando ela passa.

**Logotipo**
- Letras em relevo, com cara de entalhe antigo em metal: dourado envelhecido, bordas gastas, hastes que terminam em ponta de folha.
- O **O** é um anel fino que lembra a borda da lua.
- Uma raiz delgada sublinha o nome. É o único ornamento.
- Primeiro a luz corre pelos sulcos, da esquerda para a direita; depois o metal aparece em volta. No menu, o dourado reage de leve a cada batida da joia.

## 4. Som e trilha

| Som | Quando | Como se comporta |
|---|---|---|
| Grave de fundo | 0 s até o menu | quase mais sentido que ouvido |
| Sopro e vento | 2 s em diante | vem do lado da asa inteira |
| Notas de vidro | com as primeiras partículas | poucas e espaçadas |
| Madeira e pedra | 11–17 s | baixo, sem susto |
| Coração da joia | 17 s em diante | cresce, e continua baixinho no menu |
| Notas do cetro | 25–29 s | uma por ornamento |
| Onda | 29,5 s | meio segundo de silêncio antes; grave longo depois |
| Tema | 32 s | harpa e coro distante |

**Trilha:** harpa, que já é o instrumento do jogo, cordas graves e um coro sem palavras. O tema tem poucas notas e termina sem resolver, para deixar a pergunta no ar. Tudo é gerado na hora, sem arquivos.

**Um limite do navegador:** nenhum site pode tocar som antes do primeiro clique. Por isso, antes da cena 1, aparece só uma frase discreta no escuro, "Toque para despertar". Esse toque libera o som e começa a animação.

## 5. Estrutura da cena

### No nosso jogo

```
jogo/inicio/
  roteiro.js     tempos, câmera e intensidades (mexe-se só aqui para mudar o ritmo)
  inicio.js      monta a cena, toca, pula e entrega ao menu
  lua.js         lua, sombras e névoa
  guardia.js     modelo, ossos, respiração, asas
  joia.js        o relógio do coração e a luz
  cetro.js       modelo e ornamentos
  magia.js       partículas, onda e clarão
  nome.js        letras do logotipo
  menu.js        opções e configurações
  trilha.js      sons e tema
```

### Na Unity, se um dia for o caso

```
TelaInicial (cena)
├── _Direção        PlayableDirector + Timeline "Abertura", ControleTelaInicial.cs
├── Câmeras         CinemachineBrain, VCam_Lua, VCam_Guardia, VCam_Joia, VCam_Cetro, VCam_Menu
├── Iluminação      luz da lua (contorno), luz da joia (pontual), Volume de pós-processamento
├── Ambiente        Lua, Sombras, Névoa, Chão
├── Guardia         modelo, Animator, Joia (PulsoJoia.cs)
├── Cetro           modelo, Ornamentos (ReageAoPulso.cs)
├── Efeitos         Particulas, Onda, Clarao
├── Logotipo        letras, preenchimento
├── Som             AudioMixer (Ambiente, Efeitos, Música)
└── Interface       Canvas: Menu, Configurações, Pular
```

URP, com uma Timeline comandando tudo e um evento de pulso que a joia envia para luz, cetro, som e logotipo.

### Peso máximo

| Item | Limite |
|---|---|
| Triângulos na tela | 60 mil |
| Partículas | 700 |
| Luzes de verdade | 2 (lua e joia), sem sombra em tempo real |
| Pós-processamento | brilho suave em um quarto da resolução, bordas escuras, ajuste de cor |
| Arquivos novos | até 1,5 MB |

Fora por enquanto: fumaça volumétrica, reflexos em tempo real e desfoque de movimento. Como cada peça tem seu próprio arquivo, dá para trocar uma por outra mais bonita sem refazer a cena.

## 6. Quem faz o quê

| Tarefa | No nosso jogo | Com Blender e Unity |
|---|---|---|
| Modelo da guardiã e do cetro | modelo enviado por você ou esculpido por código, como o Liven | **Blender** |
| Pintura e materiais | oficina, a partir da sua arte, como no espírito da floresta | **Blender** para textura; **Unity** para o material final |
| Ossos, respiração, asas | código, como no espírito | **Blender** |
| Letras em relevo | código | **Blender** |
| Câmera, luz, pulso da joia | `roteiro.js`, `joia.js` | **Unity** (Timeline, Cinemachine) |
| Partículas, onda, clarão | `magia.js` | **Unity** (Particle System, Shader Graph) |
| Som, menu, transição | `trilha.js`, `menu.js` | **Unity** (Audio Mixer, interface) |

## 7. Passagem para o menu

**Não existe troca de tela.** A câmera termina o recuo exatamente na posição do menu e a mesma cena continua viva: lua, partículas, respiração e joia.

1. O nome termina de se formar (37 s).
2. Uma centelha sai da raiz do logotipo e desce; cada opção acende quando ela passa.
3. As opções passam a aceitar clique, teclado e toque só depois de acesas.
4. Quem pula vai para o mesmo ponto final, com um escurecer de 0,4 s.

| Opção | O que faz |
|---|---|
| **Jogar** | A câmera mergulha na joia até tudo ficar escuro, e a abertura da floresta começa desse mesmo escuro. Se já houver jogo salvo, pergunta antes de recomeçar |
| **Continuar** | A luz se recolhe e abre no ponto salvo. Sem jogo salvo, aparece apagada |
| **Configurações** | Volume, qualidade da imagem, sensibilidade do mouse, reduzir animações, legendas |
| **Sair** | Um site não pode fechar a própria aba. A joia se apaga, a lua fecha e aparece "Você já pode fechar esta página". Num programa instalado, fecharia o jogo |

**Aparência:** sem caixas. Texto dourado envelhecido sobre a cena, com uma folha fina ao lado da opção escolhida e um traço de raiz por baixo.

"Explorar o mundo", que existe hoje, iria para dentro de Configurações como "Passeio livre", já que não está na sua lista.

Voltar à tela inicial pela pausa cai direto no menu, sem repetir a animação.

## 8. Ordem de construção

1. Lua, partículas, câmera e tempos, com formas simples no lugar da guardiã e do cetro. Já dá para sentir o ritmo.
2. Logotipo e menu funcionando.
3. Guardiã e cetro definitivos.
4. Som, onda e acabamento.
5. Testes de peso, celular e página atualizada.

## 9. O que depende de você

O documento da história ainda não fala da guardiã, da joia nem do cetro. Seguem só como você descreveu, sem acréscimos meus.

1. **Aparência da guardiã.** Preciso de uma imagem ou modelo dela, como você fez com o espírito da floresta. Sem isso eu teria que inventar a criatura, e você pediu para não inventar.
2. **Cetro ou outra arma.** O plano usa um cetro. Se houver imagem, melhor.
3. **Cor da joia.** Sugiro **esmeralda**: está na paleta do jogo e não se confunde com o azul dos cogumelos nem com o vermelho dos olhos do espírito.

São **sugestões minhas**, para aprovar ou trocar: o O em forma de lua, a raiz sob o nome, a frase "Toque para despertar", o mergulho na joia ao clicar em Jogar e a cabeça que se inclina para o cetro.
