# Vaeloria: refinamento de arte do anjo caído

Base: a arte aprovada do anjo (`jogo/arte/anjo-arte.webp`, 864 × 1152, fundo transparente).
Regra de tudo o que segue: **refinar, nunca redesenhar**.

## 1. Prompt mestre (image-to-image)

**Prompt**

```text
Refine this exact character illustration. Preserve the design, pose, silhouette, proportions, face, camera angle, framing and color palette of the reference image with no redesign. Full-body fallen angel, dark gothic fantasy, hand-painted AAA game key art.

Feathers: individually readable barbs and shafts, layered primaries and coverts, frayed and split tips, matte charcoal-black with cold grey edge light, dried crimson staining concentrated near the wing roots; keep the broken wing broken, with the exposed bone unchanged.
Aged metal: thorned halo, armor trims, belt and staff in worn antique gold and blackened iron, fine scratches, pitting, dark patina in the recesses, polished highlights only on the raised edges.
Fabric: hooded robe in heavy worn ivory linen, visible weave, frayed torn hems, natural fold weight, subtle grime toward the floor, crisp gold embroidery with the original pattern.
Crimson hearts: faceted translucent ruby on the staff and the gem inside the open ribcage, internal fractures, contained inner glow, light falling only on the nearest surfaces.
Blood: dark, thick, wet specular, thin drips along the staff and ribs, no added gore.
Lighting: cold teal moon rim light from behind, soft neutral key from the front left, restrained red bounce from the hearts.
Edges: clean anti-aliased silhouette, no halo, no matte fringe, no stray pixels, complete feather tips, fingers and staff ornaments, isolated on a plain flat mid-grey background.

Sharp focus on face, hands and hearts, slightly softer detail toward the lower robe, painterly micro-texture, no text.
```

**Negative prompt**

```text
redesign, different pose, different face, extra wings, repaired wing, extra fingers, fused fingers, deformed hands, changed staff, changed halo, new armor, new symbols, modern clothing, revealing clothing, plastic skin, oversharpening, noise, smeared feathers, heavy bloom, glow over the face, lens flare, white outline, dark outline, colored fringe, cropped wings, cropped staff, busy background, text, watermark, signature
```

**Ajustes de partida** (os nomes mudam de uma ferramenta para outra)

| Passada | Força (denoise) | Para quê |
|---|---|---|
| 1. Geral | 0,20 a 0,30 | textura de penas, metal e tecido |
| 2. Por partes, com máscara | 0,30 a 0,40 | asa, auréola, cajado e barra da túnica, uma de cada vez |
| 3. Rosto e mãos, com máscara | 0,10 a 0,18 | só limpeza |
| 4. Ampliação | 0,10 a 0,15 | chegar ao tamanho final |

- Acima de 0,40 o desenho começa a mudar: descarte.
- Se a ferramenta aceitar, trave o contorno (controle por linhas ou profundidade).
- Guarde a semente e o prompt de cada versão aprovada.
- **Olhos:** na arte os dois brilham; no jogo 3D só um brilha, porque a sua descrição pedia que ele não tivesse um olho. O prompt segue a arte. Para igualar ao jogo, acrescente: `one glowing eye on the viewer's right, the other eye socket empty and in deep shadow`.

## 2. Checklist de export PNG/HD

**Resolução**
- [ ] Mestre com 3456 × 4608 (4 vezes a arte atual), sRGB, 16 bits se a ferramenta permitir
- [ ] Versões finais: 1728 × 2304 (tela 4K) e 864 × 1152 (tela Full HD)
- [ ] Reduzir sempre a partir do mestre; nunca ampliar uma versão pequena
- [ ] Nitidez leve só depois de reduzir

**Margem de segurança**
- [ ] 4% livres em cada lado, no mínimo (138 px na largura e 184 px na altura do mestre)
- [ ] Pontas das asas, auréola e cajado inteiros dentro da margem
- [ ] Pés sempre na mesma linha, a 96% da altura, para trocar versões sem o anjo pular

**Transparência**
- [ ] PNG-24 com canal alfa de 8 bits, nunca PNG-8
- [ ] Alfa reto (não pré-multiplicado) no arquivo; na Unity, marcar *Alpha Is Transparency*
- [ ] Interior do corpo 100% opaco: preencher furos de alfa em pele, metal e tecido
- [ ] Fundo com alfa zero de verdade, sem sujeira de 1% a 3%
- [ ] Brilhos, partículas, sombra e névoa **fora** do PNG: são feitos na tela

**Fringing (franja de cor na borda)**
- [ ] Recolher a máscara de 1 a 2 px no mestre e suavizar 0,5 px
- [ ] Descontaminar a borda: puxar a cor de dentro para fora
- [ ] Estender a cor 8 a 16 px sob a área transparente, para não surgir linha ao reduzir
- [ ] Conferir sobre preto, branco, verde forte e o azul-petróleo do menu (`#0d1a1f`), a 100% e a 200%
- [ ] Penas finas: refazer a máscara à mão onde a automática falhar

**Entrega**
- [ ] WebP com alfa (qualidade 88 a 92) para a web e PNG para a Unity
- [ ] Nome com versão: `anjo-titulo_v03_1728x2304.png`
- [ ] Até 600 KB na versão Full HD em WebP

## 3. Código CSS/Canvas

Pronto para abrir: [`oficina/anjo-vivo.html`](oficina/anjo-vivo.html). É uma versão à parte, para site, loja ou um menu leve; o jogo continua com o anjo em 3D.

| Efeito | Como foi feito | Onde ajustar |
|---|---|---|
| Respiração | CSS, a partir dos pés, 0,55% de altura a cada 5,6 s | `--folego` e `@keyframes respira` |
| Brilho dos corações | luz recortada pela própria arte, então não vaza; batida dupla, 28 por minuto | `--pulso`, `--rubi` e `.brilho` |
| Partículas | dois planos em Canvas (70 atrás, 16 na frente), 30 desenhos por segundo | os números em `planos` |
| Texto livre | as partículas somem a 140 px do título | função `longe` |
| Integração | névoa sobre os pés e cor da arte levemente rebaixada | `.nevoa` e o `filter` da imagem |

Quem usa "reduzir animações" no Windows vê a cena parada e liga pelo botão. Com a aba escondida, o desenho para.

<details><summary>Código completo</summary>

```html
<!DOCTYPE html>
<html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Anjo em imagem, com vida</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600&family=Alegreya:wght@400&display=swap">
<style>
/* Versão em imagem (PNG/WebP com transparência) do anjo da tela de título. O jogo usa o modelo 3D; esta serve para site, loja ou um menu leve. */
:root{--arte:url(../jogo/arte/anjo-arte.webp);--rubi:255,42,60;--folego:5.6s;--pulso:2.14s} /* 28 batidas por minuto, como no jogo */
html,body{margin:0;height:100%;background:#05080b;overflow:hidden;color:#e9dcc0;font-family:Alegreya,serif}
.cena{position:fixed;inset:0;background:radial-gradient(44vh 44vh at 74% 30%,#0b1418 96%,#b9d6d2 98%,#7fa6a5 99%,transparent 104%),radial-gradient(90vh 80vh at 74% 34%,#27444a,transparent 72%),linear-gradient(#070c10,#0d1a1f 72%,#070b0d)}
.anjo{position:absolute;right:4vw;bottom:-7vh;height:112vh;aspect-ratio:3/4}
.corpo{position:absolute;inset:0;transform-origin:52% 96%;animation:respira var(--folego) ease-in-out infinite}
.corpo img{width:100%;height:100%;display:block;filter:brightness(.88) contrast(1.05) saturate(.94)}
/* o brilho é recortado pela própria arte: nunca vaza para o fundo nem para o texto */
.brilho{position:absolute;inset:0;mix-blend-mode:screen;-webkit-mask:var(--arte) 0 0/100% 100%;mask:var(--arte) 0 0/100% 100%;animation:pulsa var(--pulso) infinite;
 background:radial-gradient(circle at 52.3% 36.5%,rgba(var(--rubi),.80),rgba(var(--rubi),.22) 5%,transparent 13%),radial-gradient(circle at 21.4% 14.1%,rgba(var(--rubi),.55),rgba(var(--rubi),.16) 8%,transparent 17%)}
/* a névoa cobre os pés e a borda: é o que prende a imagem no cenário */
.nevoa{position:absolute;inset:auto 0 0;height:34vh;background:linear-gradient(transparent,rgba(13,26,31,.72) 60%,#070b0d);pointer-events:none}
canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.titulo{position:absolute;left:6vw;top:17vh;width:min(38vw,620px)}h1{font:600 clamp(34px,5.6vw,84px)/1 Cinzel,serif;margin:0;color:#e3c793}.titulo p{font-size:clamp(16px,1.5vw,22px);margin:.7em 0 0}
button{position:absolute;left:6vw;bottom:5vh;font:inherit;color:inherit;background:#0b0f12;border:1px solid #a98a52;padding:.55em 1em;cursor:pointer}button:focus-visible{outline:2px solid #f0d6a0;outline-offset:3px}
@keyframes respira{0%,100%{transform:none}45%{transform:translateY(-.22%) scale(1.0025,1.0055)}}
@keyframes pulsa{0%,100%{opacity:.34}5%{opacity:.92}15%{opacity:.52}21%{opacity:.76}48%{opacity:.36}}
.calma .corpo{animation:none}.calma .brilho{animation:none;opacity:.5}
</style>
<body><div class="cena" id="cena">
<canvas id="tras"></canvas>
<div class="anjo"><div class="corpo"><img src="../jogo/arte/anjo-arte.webp" alt="Anjo caído com cajado de coração carmesim"><div class="brilho"></div></div></div>
<div class="nevoa"></div><canvas id="frente"></canvas>
<div class="titulo" id="titulo"><h1>VAELORIA</h1><p>O Santuário Caído</p></div><button id="mexe"></button></div>
<script>
const $ = i => document.getElementById(i), cena = $('cena'), pede = matchMedia('(prefers-reduced-motion: reduce)');
let calma = pede.matches, L, A, dpr, caixa, antes = 0, laco = 0;
// dois planos: poucas brasas grandes na frente, mais pó atrás do anjo
const faz = (n, frente) => Array.from({ length: n }, () => ({ x: Math.random(), y: Math.random(), v: .010 + Math.random() * .022, r: frente ? 1.2 + Math.random() * 2.2 : .6 + Math.random() * 1.3, f: Math.random() * 6.28, rubi: Math.random() < .6 }));
const planos = [[$('tras'), faz(70, 0), .55], [$('frente'), faz(16, 1), .8]].map(([c, p, a]) => ({ c, x: c.getContext('2d'), p, a }));
// uma bolinha pronta por cor: carimbar é bem mais leve que sombra ou desfoque a cada quadro
const carimbo = cor => { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, `rgba(${cor},1)`); g.addColorStop(.25, `rgba(${cor},.55)`); g.addColorStop(1, `rgba(${cor},0)`); x.fillStyle = g; x.fillRect(0, 0, 32, 32); return c; };
const RUBI = carimbo('255,60,76'), OSSO = carimbo('236,226,200');
function mede() { dpr = Math.min(devicePixelRatio || 1, 1.5); L = innerWidth; A = innerHeight; for (const { c, x } of planos) { c.width = L * dpr; c.height = A * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); } const b = $('titulo').getBoundingClientRect(); caixa = [b.left - 30, b.top - 30, b.right + 30, b.bottom + 30]; desenha(0); }
// perto do texto as partículas somem: distância até a caixa do título
const longe = (x, y) => { const dx = Math.max(caixa[0] - x, 0, x - caixa[2]), dy = Math.max(caixa[1] - y, 0, y - caixa[3]); return Math.min(1, Math.hypot(dx, dy) / 140); };
function desenha(t) { for (const { x, p, a } of planos) { x.clearRect(0, 0, L, A); x.globalCompositeOperation = 'lighter'; for (const q of p) { const y = (((q.y - t * q.v) % 1) + 1) % 1, px = q.x * L + Math.sin(t * .35 + q.f) * 22, py = y * A, k = a * longe(px, py) * Math.sin(y * Math.PI) * (.65 + .35 * Math.sin(t * 1.7 + q.f * 3)); if (k < .02) continue; const r = q.r * 4 * A / 900; x.globalAlpha = k; x.drawImage(q.rubi ? RUBI : OSSO, px - r, py - r, r * 2, r * 2); } } }
function anda(ms) { laco = requestAnimationFrame(anda); if (ms - antes < 32) return; antes = ms; desenha(ms / 1000); } // 30 desenhos por segundo bastam para o pó
function liga() { cancelAnimationFrame(laco); cena.classList.toggle('calma', calma); $('mexe').textContent = calma ? 'Ligar movimento' : 'Pausar movimento'; if (calma) desenha(0); else if (!document.hidden) laco = requestAnimationFrame(anda); }
$('mexe').onclick = () => { calma = !calma; liga(); }; pede.onchange = e => { calma = e.matches; liga(); }; document.addEventListener('visibilitychange', liga); addEventListener('resize', mede); document.fonts.ready.then(mede); mede(); liga();
</script></body></html>
```

</details>

## 4. Critérios de aprovação

Reprovou em um item **obrigatório**, volta para ajuste.

| # | Critério | Como conferir | Obrigatório |
|---|---|---|---|
| 1 | Desenho igual ao da referência | sobrepor a 50%: contorno, rosto, mãos, auréola e cajado coincidem | sim |
| 2 | Borda limpa | sem linha clara, escura ou colorida sobre `#0d1a1f` a 200% | sim |
| 3 | Mesma luz do cenário | contorno frio do lado da lua; vermelho só perto dos corações | sim |
| 4 | Pretos combinando | o preto mais fundo do anjo não é mais escuro que o do fundo perto dele | sim |
| 5 | Pés presos ao chão | a névoa cobre a barra da túnica; nenhum corte reto visível | sim |
| 6 | Título é lido primeiro | desfocar a tela: nome e botão principal continuam visíveis | sim |
| 7 | Texto com contraste | 4,5:1 ou mais nos itens do menu, no pior momento do brilho | sim |
| 8 | Nada invade o menu | asa, cajado e partículas fora da área do texto em 16:9, 16:10 e 21:9 | sim |
| 9 | Brilho contido | não clareia o rosto nem forma mancha fora do contorno | sim |
| 10 | Respiração quase imperceptível | nota-se em 5 s de atenção, não à primeira vista; pés parados | sim |
| 11 | Mesma textura do fundo | nitidez e grão parecidos; o anjo não parece mais "digital" que o cenário | não |
| 12 | Leve | 60 quadros por segundo num Intel UHD em 1366 × 768 | sim |

**Teste rápido de "colado":** veja a tela em preto e branco, espelhada e bem pequena. Se o anjo saltar para fora do cenário em alguma das três, ajuste primeiro os pretos, depois a luz de contorno e só então a cor.
