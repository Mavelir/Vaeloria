# VAELORIA — Cinemática de abertura e menu principal

A imagem que fica na memória: **a guardiã segurando a arma que, momentos antes, atravessou o próprio coração.**

- **Duração:** 46 s na primeira vez. Nas próximas, versão curta de cerca de 8 s. Qualquer tecla pula.
- **Onde roda hoje:** no navegador, junto com o jogo. A parte 5 diz como levar cada peça para Unity e Blender depois.
- **O que a cena não explica:** quem é a criatura, de onde vem a joia, quem move a arma e como ela acaba na mão dela.

## 1. Planejamento visual

| Tempo | O que se vê | Câmera | O que se ouve |
|---|---|---|---|
| **0–9 s — A lua** | Tela preta. A borda de uma lua escura surge devagar | Parada, depois avança para a lua | Vento distante, vibração grave, notas de vidro |
| **9–17 s — A criatura** | Ela flutua, adormecida: cabeça baixa, braços soltos, uma asa quebrada, a joia quase apagada | Desce da lua até ela e chega perto do peito e do capuz | Madeira e pedra, coração muito lento |
| **17–22 s — A arma** | O cetro se acende no escuro, de pé, e começa a flutuar. Partículas em volta | Acompanha o cetro de perto | Cada ornamento é uma nota |
| **22–26,2 s — A aproximação** | O cetro deita, aponta para o peito e avança: devagar, depois cada vez mais rápido | De lado, com o cetro e a criatura no quadro | Um tom que sobe, coração acelerando |
| **26,2–27,3 s — A pausa** | A ponta para a um palmo da joia. Tudo fica imóvel | Quase parada | Silêncio |
| **27,3 s — A perfuração** | A arma entra pelo peito, passa pela joia e sai pelas costas. Lascas de luz dos dois lados | De lado, treme com o golpe | Golpe metálico, grave profundo |
| **27,4–31 s — O grito** | Tronco se contrai e arqueia, cabeça para trás, boca aberta, asa boa se abre de uma vez | Chega ao rosto e recua | O grito, sozinho em primeiro plano |
| **31–35 s — A energia** | A joia dispara, luz iridescente corre pelo cetro, partículas giram, a lua racha em vermelho | Recua e sobe | Energia crescendo, eco do grito |
| **35 s — O clarão** | Uma onda enche a tela de luz | Parada | A onda |
| **35–39 s — A nova pose** | Na luz que baixa, a silhueta: o cetro sai do peito, gira até ficar de pé, e o braço sobe e o segura | Um movimento só, sem corte | Coro, o tema começa |
| **39–46 s — O nome** | VAELORIA é riscado em luz e vira ouro; o coração acende dentro do "O" | Vai para o lugar do menu | O tema chega ao auge e baixa |
| **Menu** | Cabeça, asa, joia, cetro, sangue pingando e partículas continuam vivos | Respira de leve | Vento, coração lento, tema de vez em quando |

## 2. A criatura

- **Uma asa quebrada**, com penas longas e rasgadas. A outra se move.
- **Um olho só.** Na imagem os dois olhos brilham; o texto pede a falta de um. Então um brilha e o outro é só sombra, sem nada no lugar. Enquanto ela dorme, o olho fica apagado.
- **A joia no peito**, presa ao coração, entre as costelas.
- **Vestido claro com ouro, capa rasgada, capuz e auréola de espinhos**, como na arte.

## 3. Estrutura dos objetos

```
Abertura
├─ Cenário ........ céu, lua, santuário em ruínas, chão, grama, névoa
├─ Guardiã
│  ├─ Corpo ....... capuz, rosto, tronco, braços (antebraço direito gira no cotovelo)
│  ├─ Vestido e capa
│  ├─ Asa boa / Asa quebrada (cada uma com seu eixo)
│  └─ Peito ....... vão, costelas, coração, joia
├─ Cetro .......... solto da mão: tem o próprio caminho no tempo
├─ Magia .......... lascas do golpe, redemoinho, ondas, gotas
├─ Lente .......... distorção, clarão, tremor
└─ Interface ...... nome, menu, cartão da temporada
```

## 4. Como cada parte difícil funciona

**A arma atravessando o corpo.** O peito já é aberto entre as costelas, então não é preciso cortar a malha. O cetro anda numa linha reta que passa pela joia: a frente do corpo esconde o meio dele e a ponta aparece atrás. Por isso o caminho é compreensível de lado. Não há simulação física.

**A reação do corpo.** Três dobras calculadas na placa de vídeo: tronco, pescoço e contração do peito. Cada uma tem uma curva própria, com um golpe rápido e um tremor que vai morrendo. A asa boa abre um instante depois do impacto. O cetro preso acompanha o tronco.

**Sangue e partículas.** Sangue escuro e pouco: alguns pingos no golpe, depois filetes que escorrem. O resto é luz. Cada partícula tem um caminho calculado pelo tempo, o que é leve e sempre igual.

**O grito e o impacto juntos.** Existe um só relógio. O instante do impacto é um número (`IMPACTO`), e golpe, grito, dobra do corpo, asa, tremor e lascas partem dele. A música quase some nesse momento.

**A passagem para a pose final.** Não há troca de modelo nem corte. É a mesma criatura e a mesma arma o tempo todo; o movimento acontece dentro da luz do clarão, em silhueta.

**No menu.** A cena é a mesma, com movimentos lentos e contínuos.

## 5. Para levar à Unity e ao Blender depois

| Peça | Blender | Unity |
|---|---|---|
| Guardiã, asas, cetro | Os modelos do jogo (`anjo.glb`, `cetro.glb`) entram direto; aqui se cria um esqueleto: coluna, pescoço, mandíbula, braço, asas | Animator com três estados: dorme, reage, segura |
| Reação e grito | Animar tronco, cabeça, mandíbula e asa boa em 4 s | Clipe na Timeline, no marcador do impacto |
| Arma | Só o modelo | Animada na Timeline; no fim, presa à mão por *Parent Constraint* |
| Câmeras | — | Cinemachine, uma câmera por linha da tabela 1, com misturas suaves |
| Lascas, redemoinho, gotas | — | Particle System; VFX Graph só em computador melhor |
| Lua, névoa, energia | — | Shader Graph (URP) |
| Som | — | Uma faixa por grupo; o grito numa saída própria, que abaixa a música |

O que passa direto: modelos, texturas, tempos da tabela 1 e a direção de tudo. O que se refaz: o código.

## 6. Etapas

1. Pintar a guardiã com a arte nova.
2. Soltar o cetro da mão e fazer o caminho dele; dobras do corpo; braço que segura.
3. Lascas, redemoinho, ondas, clarão, lua.
4. Golpe, grito e trilha.
5. Nome, menu, santuário ao fundo.
6. Medir: a meta é 60 quadros por segundo no seu computador.

**Fica para um computador melhor:** sombras em tempo real na guardiã, tecido com vento, mais penas soltas, reflexos na joia, desfoque de câmera e rosto com mais detalhes.
