# Mavelir: evolução em 3 etapas

- **Imagem 1**: a Mavelir de hoje dentro do jogo.
- **Imagem 2**: a Mavelir da tela inicial.
- **Caminho**: a Imagem 1 chega primeiro ao nível da Imagem 2 e só depois fica mais realista.
- **Regra**: refinar, nunca trocar a personagem. Cada etapa só começa depois que a anterior for aprovada.

## O que nunca muda

- Elfa jovem, de 15 para 16 anos, com aparência e postura de adolescente. Roupa fechada, sempre a mesma.
- Cabelo ruivo ondulado, comprido, repartido, com mechas soltas no rosto.
- Orelhas pontudas, viradas para fora e um pouco para trás.
- Rosto em coração, queixo pequeno, nariz curto, boca fechada e calma.
- Capuz e capa verde-musgo com a barra recortada, camisa creme, colete com folhas bordadas, cinto e braçadeiras de couro, pingente.

**Falta decidir:** a cor dos olhos. No jogo eles são castanho-escuros e, na tela inicial, âmbar. Os prompts abaixo usam âmbar, a cor da Imagem 2.

## De onde partimos

| Item | Hoje no jogo |
|---|---|
| Malha | 36 mil triângulos, 18 ossos |
| Material | um só para o corpo todo: aspereza 0,8, metal 0, sem mapa de aspereza |
| Texturas | cor e relevo |
| Rosto | olhos e boca animados sobre a própria textura |

O maior limite é o material único: pele, cabelo, olho e couro brilham igual. Separar isso é o centro da Etapa 2.

---

## Etapa 1: escultura e proporção

**Objetivo:** mesmo rosto da Imagem 2, ainda com materiais simples.

- Olhos cerca de 10% maiores, com pálpebra de cima e canto do olho definidos.
- Bochecha mais suave, queixo um pouco mais fino, ponta do nariz arredondada.
- Orelhas com dobra interna e base bem ligada à cabeça.
- Cabelo em mechas grandes, médias e finas, com uma trança discreta de cada lado.

### Prompt

Use a Imagem 1 como base e a Imagem 2 como referência de rosto.

```text
Refine this exact character, using image 1 as the base and image 2 as the reference for face and hair. Same young teenage elf girl, same red hair, same outfit, same pose, same framing and camera angle.

Sculpt only: heart-shaped face with soft youthful cheeks, small chin, short rounded nose, calm closed mouth. Eyes slightly larger, with clearly modelled upper eyelids and clean eye corners, warm amber irises. Long pointed ears angled outward and slightly back, with an inner fold and a natural connection to the head.
Hair: long wavy copper-red hair built from large, medium and fine locks, natural hairline, loose strands framing the face, one subtle thin braid on each side.
Outfit unchanged: moss-green hooded cape with scalloped hem, cream shirt, dark green vest with leaf embroidery, leather belt, pouches and bracers, small pendant.

Stylized 3D game character, simple matte materials, soft neutral studio light, plain mid-grey background, clean silhouette, sharp focus on the face, no text.
```

**Evitar**

```text
different person, adult face, older look, makeup, revealing clothing, changed outfit, changed hair color, short hair, human ears, oversized ears, doll face, huge anime eyes, asymmetrical eyes, open mouth, deformed hands, extra fingers, different pose, busy background, text, watermark
```

Força da mudança para começar: **0,30 a 0,40**. Acima de 0,45 o rosto costuma virar outra pessoa.

### Parâmetros no jogo

| Item | Valor |
|---|---|
| Malha | até 45 mil triângulos, com o acréscimo só na cabeça e no cabelo |
| Cor (albedo) | a atual, sem sombra pintada nova |
| Aspereza | 0,75 em tudo |
| Relevo | força 0,6, só formas médias |
| Luz dentro da pele (SSS) | desligada |

### Só passa para a Etapa 2 se

- [ ] De frente, de lado e em três quartos, ela é reconhecida como a mesma Mavelir.
- [ ] Lado a lado com a Imagem 2, olhos, nariz, boca e queixo estão na mesma altura.
- [ ] Ela continua com aparência de adolescente.
- [ ] Piscar, falar e sorrir funcionam sem deformar; andar e correr não abrem falhas no pescoço nem nos ombros.
- [ ] A silhueta é reconhecida de longe, só pelo contorno.
- [ ] Você aprovou.

---

## Etapa 2: materiais e microdetalhe

**Objetivo:** pele, olho, cabelo e tecido se comportarem como coisas diferentes.

### Prompt

Use o resultado aprovado da Etapa 1 como base.

```text
Keep this exact character: same face, proportions, hairstyle, outfit, pose, framing and camera angle. Change only surface materials and fine detail.

Skin: soft natural young skin, very fine pores visible only up close, light freckles across nose and cheeks, gentle warm redness on cheeks, nose and ear tips, matte with a faint sheen on nose and lower lip.
Eyes: layered amber iris with darker outer ring, clear cornea with one clean reflection, thin moist line on the lower lid, fine natural eyelashes, softly shaded eye whites.
Hair: individual copper-red strands within the existing locks, soft stretched highlights, a few flyaway hairs, slightly darker roots.
Fabric: visible wool weave on the green cape, finer linen weave on the cream shirt, raised thread on the leaf embroidery, softly worn edges.
Leather and metal: worn brown leather with creases and stitching, small aged brass buckles.

High-end stylized 3D character, physically based materials, soft neutral light, plain mid-grey background, sharp focus on the eyes, no text.
```

**Evitar**

```text
changed face, changed proportions, older look, wrinkles, heavy makeup, glossy lips, oily skin, plastic skin, wax skin, exaggerated pores, dense freckles, glowing eyes, hair helmet, noisy texture, oversharpening, revealing clothing, changed outfit, new accessories, text, watermark
```

Força da mudança para começar: **0,20 a 0,30**.

### Parâmetros no jogo

| Parte | Cor (albedo) | Aspereza | Relevo | Extra |
|---|---|---|---|---|
| Pele | `#E8B99C`, bochecha `#DC9480` | 0,50 a 0,60; nariz e lábio 0,40 | 0,25 (poros) | sardas pintadas na cor, 20% a 35% visíveis |
| Olho: íris | `#B8741F`, borda `#4A2A0C` | 0,35 | 0,15 | profundidade falsa de 0,02 |
| Olho: córnea | transparente | 0,05 | 0 | um só reflexo, IOR 1,376 |
| Cílios | `#3A2018` | 0,70 | 0 | alpha com corte em 0,4 |
| Cabelo | `#B4481C`, raiz `#7A2C12` | 0,40 a 0,55 | 0,50 no sentido do fio | brilho esticado (anisotropia 0,6) |
| Capa de lã | `#3E4F26` | 0,90 | 0,70 (trama) | sheen 0,35 |
| Camisa de linho | `#DDD0B4` | 0,85 | 0,45 (trama fina) | sheen 0,15 |
| Bordado | `#8E9A5A` | 0,60 | 0,90 | fio mais alto que o tecido |
| Couro | `#4B3020` | 0,55 a 0,70 | 0,60 | borda gasta mais clara |
| Metal | `#A8854A` | 0,35 a 0,50 | 0,30 | metal 1,0 |

**Balanço do cabelo:** ponta de 1 a 2 cm parada e até 6 cm correndo, com a raiz sempre fixa.

### Só passa para a Etapa 3 se

- [ ] Com luz branca simples, dá para dizer o que é pele, lã, linho, couro e metal.
- [ ] De perto, a pele não parece plástico nem cera. A 3 metros, poros e sardas não viram sujeira.
- [ ] O olho tem um só reflexo e continua vivo quando ela pisca.
- [ ] O cabelo balança sem atravessar o rosto, a orelha ou o capuz.
- [ ] O rosto é o mesmo aprovado na Etapa 1.
- [ ] No seu computador, o jogo perde no máximo 2 quadros por segundo.
- [ ] Você aprovou.

---

## Etapa 3: luz e câmera

**Objetivo:** ela pertencer ao cenário, com o realismo vindo da luz e não de mudar o rosto.

### Prompt

Use o resultado aprovado da Etapa 2 como base.

```text
Keep this exact character: same face, proportions, materials, hairstyle, outfit and pose. Change only lighting, camera and scene integration.

Place her in a lush forest beside a quiet lake at golden hour. Warm soft key light from the front left, cool sky fill, a thin warm rim light along the hair, ears and shoulders. Subtle light passing through the ear tips and nostrils. Soft green bounce from the grass on the lower clothing, contact shadow under the boots, light haze between her and the background trees.
Camera: eye level, 85mm portrait lens, shallow depth of field, sharp focus on the eyes, softly blurred forest.

Cinematic realistic fantasy game render, natural color grading in greens and golds, gentle contrast, no text.
```

**Evitar**

```text
changed face, older look, changed outfit, revealing clothing, harsh light, neon colors, purple light, thick white outline, glow over the face, heavy bloom, lens flare, blurred eyes, floating character, missing shadow, flat lighting, oversaturated orange skin, text, watermark
```

Força da mudança para começar: **0,25 a 0,35**, com o rosto protegido por máscara se a ferramenta permitir.

### Parâmetros no jogo

| Item | Valor |
|---|---|
| Luz principal | `#FFE0AC`, a mesma do sol do jogo |
| Preenchimento | `#D6E4FF`, entre 25% e 35% da principal |
| Luz de contorno | `#FFD9A0`, força 0,5, só na borda contra a luz |
| Luz dentro da pele (SSS) | cor `#D9543A`, força 0,25; raio de 1,2 cm no rosto e 0,4 cm na orelha |
| Luz que volta do chão | verde `#6E7F3A`, força 0,15, da cintura para baixo |
| Sombra de contato | raio de 12 cm, força 0,5 |
| Câmera de conversa | campo de visão de 24 a 28 graus, na altura dos olhos |
| Desfoque do fundo | só nas conversas, nunca andando |

### Está pronta se

- [ ] De manhã, na sombra e dentro de casa, a pele mantém a mesma cor de base.
- [ ] A luz de contorno separa o cabelo do fundo sem virar uma linha branca.
- [ ] A orelha avermelha de leve contra o sol e só contra o sol.
- [ ] Os pés estão firmes no chão, com sombra de contato.
- [ ] Ao lado da Imagem 2, parece a mesma pessoa, agora dentro do mundo.
- [ ] O jogo continua fluido no seu computador.
- [ ] Você aprovou.

---

## Resumo dos mapas

| Mapa | Tamanho | Cor ou dado | O que guarda |
|---|---|---|---|
| Cor (base color) | 2048 | sRGB | cor pura, sem luz nem sombra pintada |
| Aspereza (roughness) | 2048 | linear | claro = fosco, escuro = liso |
| Relevo (normal) | 2048 | linear, padrão OpenGL (Y+) | poros, trama, costura e fios |
| Transparência (alpha) | 1024 | linear | cílios e pontas das mechas |
| Metal (metalness) | dentro da aspereza | linear | branco só nas fivelas e no pingente |
| Espessura (para o SSS) | 512 | linear | claro onde a luz atravessa: orelha e nariz |

**No Unity (URP):**

- O relevo OpenGL já é o padrão certo.
- O Unity usa *smoothness*, que é a aspereza ao contrário: 1 menos o valor da tabela.
- Só o mapa de cor fica marcado como sRGB.

Os números são pontos de partida: o ajuste final é olhando a personagem dentro do jogo.
