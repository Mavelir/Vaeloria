// Falas e escolhas. O terceiro valor de j.fala é a cara da Mavelir (CARAS em rosto.js). DOC = texto do documento de Vaeloria; RASCUNHO = escrito agora, espera aprovação.
const EU = 'Mavelir', LI = 'Liven';
export const historia = {
  async acordar(j) { // Cenas 1 a 3: a floresta, o despertar e a passagem para o jogo. Tudo em abertura/, sem nenhuma fala dela
    await j.filme(); j.lembra('acordou', true); j.lembra('onde', 'quarto');
  },
  async chamado(j) { // Cena 4: DOC até "Posso entrar?"
    j.som('batida'); j.sala.bate(); j.sala.luzPorta(true); await j.espera(.9); j.som('batida'); j.sala.bate(); await j.espera(.5); await j.olhaPara('porta');
    await j.fala(LI, 'MAVELIR!'); await j.fala(EU, 'O quê?', 'duvida'); await j.fala(LI, 'Você está acordada?'); await j.fala(EU, 'Não. Estou falando dormindo.', 'ironia'); await j.fala(LI, 'Ah…'); await j.fala(LI, 'Posso entrar?');
    const a = await j.escolhe(['Pode. Mas sem pular na cama.', 'Já vou, Liven. Me dá um minuto.', 'Depende. O que você quebrou?']); j.lembra('portaLiven', ['acolheu', 'adiou', 'desconfiou'][a]); // RASCUNHO daqui em diante
    if (a === 0) { await j.fala(LI, 'Nem um pulinho?'); await j.fala(EU, 'Liven.', 'seria'); await j.fala(LI, 'Tá.'); }
    if (a === 1) { await j.fala(LI, 'Um minuto de verdade ou um minuto seu?'); await j.fala(EU, '…Vai contando.', 'ironia'); }
    if (a === 2) { await j.fala(LI, 'Nada!'); await j.fala(LI, '…Nada que a mamãe já viu.'); }
    await j.fala(LI, j.sabe('artefato') === 'tocou' ? 'Tinha uma luz embaixo da sua porta. Aí ela apagou.' : 'Tem uma luz embaixo da sua porta. Ela tá piscando.');
    if (j.sabe('retrato')) await j.fala(LI, 'Você tava falando com o papai? Eu também falo, às vezes.');
    await j.fala(LI, 'Você teve sonho ruim?');
    const b = await j.escolhe(['Tive. E não sei explicar.', 'Não. Dormi feito pedra.', 'Por que você acha isso?']); j.lembra('sonho', ['contou', 'escondeu', 'desviou'][b]);
    if (b === 0) { await j.fala(LI, 'Tinha monstro?'); await j.fala(EU, 'Não. Isso é que foi estranho. Era bonito.', 'triste'); await j.fala(LI, 'Sonho bonito que dá medo é o pior.'); }
    if (b === 1) { await j.fala(LI, 'Pedra não respira alto.'); await j.fala(EU, 'Essa pedra respira.', 'ironia'); }
    if (b === 2) { await j.fala(LI, 'Porque você tá respirando igual quando eu ganho no esconde-esconde.'); await j.fala(EU, 'Você nunca ganha no esconde-esconde.', 'ironia'); await j.fala(LI, 'Viu? Tá mudando de assunto.'); }
    await j.fala(LI, 'Vem logo! O sol já tá nascendo!'); j.sala.luzPorta(false); j.lembra('livenChamou', true); j.dica('Abra a porta para o Liven');
  },
  // ---------- daqui até o fim: RASCUNHO ----------
  async naPorta(j) { // a porta abre e o Liven está ali
    const L = j.liven; L.p.set(1.72, 0, 3.98); L.giro = L.encara = Math.PI; L.senta = undefined; j.some(false); L.bota(false); j.humor('sorri'); j.poe(1.38, 1.62, .12); j.plano([.35, 1.62, .1], [1.75, 1.05, 3.3], 1.2); await j.espera(.5); j.som('porta'); j.casa.abrePorta(); await j.espera(1.3); L.pulo = .42; j.som('brinca'); await j.espera(.5); j.papo(true);
    const p = j.sabe('portaLiven');
    if (p === 'acolheu') { await j.fala(LI, 'Eu nem pulei na cama.'); await j.fala(EU, 'Você nem entrou ainda.', 'sorri'); await j.fala(LI, 'Então já tá contando.'); }
    else if (p === 'adiou') { await j.fala(LI, 'Eu contei até vinte. Três vezes.'); await j.fala(LI, 'Eu só sei até vinte.'); await j.fala(EU, '…Então foi um minuto de verdade.', 'sorri'); }
    else { j.humor('serio'); await j.fala(LI, 'Não olha pra cozinha.'); await j.fala(EU, 'O que tem na cozinha?'); await j.fala(LI, 'Nada. Por isso que não precisa olhar.'); }
    j.humor('sorri'); await j.fala(EU, 'Liven. Cadê a sua outra bota?'); j.humor('serio'); await j.fala(LI, 'Ela fugiu.');
    const a = await j.escolhe(['Bota não foge.', 'Fugiu para onde?', 'O que você fez com ela?']); j.lembra('fuga', ['duvidou', 'acreditou', 'desconfiou'][a]);
    if (a === 0) { await j.fala(LI, 'Fala isso pra ela.'); }
    if (a === 1) { j.humor('ri'); await j.fala(LI, 'Pra sala! Eu ouvi ela pulando.'); }
    if (a === 2) { await j.fala(LI, 'Eu só pedi pra ela andar mais rápido.'); await j.fala(EU, 'Pediu como?', 'duvida'); await j.fala(LI, 'Com a mão assim. Aí brilhou.'); }
    j.humor('ri'); await j.fala(LI, 'Vem me ajudar antes que a mamãe veja!'); j.lembra('livenNaPorta', true); j.lembra('onde', 'sala'); j.papo(false); j.bota.poe(3, 9); j.bota.solta = j.bota.m.visible = true; L.vai([[2.2, 4.25], [4.3, 4.5], [4.4, 6], [3.95, 7.75]], 3); j.dica('Vá atrás do Liven');
  },
  async sala(j) { // a bota fujona
    j.papo(true); j.humor('serio'); await j.fala(LI, 'Shhh. Ela tá ali.'); j.papo(false); j.planoBota(); await j.espera(1.7); j.papo(true); await j.fala(EU, '…Ela está pulando.', 'espanto'); j.humor('ri'); await j.fala(LI, 'Eu falei!'); j.lembra('botaVista', true); j.lembra('voltas', 0); j.dica('Pegue a bota');
  },
};
const abre = async (j, id) => { j.som('porta'); j.casa.abre(id); await j.espera(.75); };
const CAMINHO = [[[4.4, 10.2]], [[5.75, 10.35], [7, 8.75]]];
export const objetos = { // tudo RASCUNHO
  async artefato(j) {
    if (j.sabe('artefato')) return j.fala(EU, j.sabe('artefato') === 'tocou' ? 'Apagado. Como se nunca tivesse acontecido.' : 'Ainda está piscando. Bem devagar.');
    await j.fala('', 'Parece semente. Parece pedra. Parece madeira. Era do pai dela.'); await j.fala(EU, 'Você nunca fez isso antes.');
    if (await j.escolhe(['Tocar', 'Deixar quieto']) === 0) { j.lembra('artefato', 'tocou'); j.som('folhas'); j.magia(); await j.espera(.5); j.sala.est.brilho = 2.2; await j.espera(.9); j.sala.est.brilho = 0; await j.espera(.6); await j.fala(EU, 'Quente. …E agora, nada.', 'seria'); }
    else { j.lembra('artefato', 'deixou'); await j.fala(EU, 'Tá. Fica aí brilhando, então. Finge que eu não vi.', 'ironia'); }
  },
  async retrato(j) { if (!j.sabe('retrato')) { j.lembra('retrato', true); await j.fala('', 'Auren. O retrato está um pouco torto, como sempre.'); await j.fala(EU, 'Bom dia, pai.', 'terna'); await j.fala(EU, 'Tive um daqueles sonhos. Você ia rir. Depois ia fingir que não riu.', 'terna'); } else await j.fala(EU, 'Eu endireito você depois. Prometo.', 'terna'); },
  async livro(j) { await j.fala('', '"Pequenas magias do dia a dia: acender, aquecer, encontrar meias."'); await j.fala(EU, 'A das meias nunca funcionou.', 'ironia'); },
  async lampiao(j) { const l = j.sala.est; j.magia(); await j.espera(.3); l.alvoL = l.alvoL ? 0 : 1; j.som(l.alvoL ? 'folhas' : 'pisa'); if (!j.sabe('lampiao')) { j.lembra('lampiao', true); await j.espera(.8); await j.fala(EU, 'Viu? De primeira. Quase de primeira.', 'sorri'); } },
  async estante(j) { await j.fala(EU, 'Metade é da tia Zarri. Ela chama de empréstimo.'); await j.fala(EU, 'Eu chamo de falta de espaço no quarto dela.', 'ironia'); },
  async janela(j) { if (j.sala.dia > .5) { await j.fala(EU, 'Amanheceu. O sol não perguntou se eu tinha dormido.'); return; } await j.fala(EU, 'O vilarejo inteiro dormindo.'); await j.fala(EU, 'Menos eu, a lua e algum bicho que não sabe a hora de ficar quieto.'); },
  async desenho(j) { await j.fala('', 'Dois bonecos de mãos quase dadas. Um tem o cabelo do tamanho do corpo.'); await j.fala(EU, 'Meu cabelo não é assim.', 'seria'); await j.fala(EU, '…É exatamente assim.', 'sorri'); },
  async cama(j) { await j.fala(EU, 'Não. Se eu deitar, eu fecho os olhos.', 'triste'); },
  async porta(j) { if (j.sabe('livenChamou') && !j.sabe('livenNaPorta')) return historia.naPorta(j); await j.olhaPara('porta'); if (!j.sabe('livenChamou')) return j.fala(EU, 'Ainda está escuro. Se eu sair agora, acordo a casa toda.'); j.casa.abrePorta(); j.som('porta'); },
  // corredor e sala
  async auren(j) { await j.fala('', 'O pai dela, de costas, na trilha do morro. Ela nos ombros dele, apontando para alguma coisa.'); await j.fala(EU, 'Ninguém lembra o que eu estava mostrando.'); if (!j.sabe('quadroAuren')) { j.lembra('quadroAuren', true); await j.fala(EU, 'Nem eu.', 'triste'); } },
  async varal(j) { await j.fala('', 'Três desenhos do Liven, presos com pregador.'); await j.fala(EU, 'A mamãe, a tia Zarri e ele. Ele se desenhou do tamanho de um pão.'); if (!j.sabe('bota')) await j.fala(EU, 'E esse aqui é… uma bota correndo?'); },
  async portaLiven(j) {
    if (!j.sabe('portaL')) { await j.fala('', '"Bata antes de entrar", com um erro em quase toda palavra.'); await j.fala(EU, 'Ele nunca bate antes de entrar no meu.', 'ironia'); const a = await j.escolhe(['Bater na porta', 'Entrar direto']); j.lembra('portaL', a ? 'entrou' : 'bateu'); if (!a) { j.som('batida'); await j.espera(.9); await j.fala(EU, 'Ninguém respondeu. Mas eu bati.', 'ironia'); } }
    await abre(j, 'liven');
  },
  async portaZarri(j) { if (!j.sabe('viuZarri')) { j.lembra('viuZarri', true); await j.fala('', 'Do outro lado, alguma coisa borbulha.'); if (j.sabe('recadoMae')) await j.fala(EU, 'A tia Zarri saiu com a mamãe. O borbulho ficou.', 'ironia'); else { await j.fala(EU, 'Tia Zarri?'); await j.fala('', 'Ninguém responde. Só borbulha.'); } } await abre(j, 'zarri'); },
  async portaMyra(j) {
    if (!j.sabe('portaM')) { await j.fala('', 'O quarto da mãe. Está tudo quieto.'); await j.fala(EU, 'Ela sempre acorda se eu paro aqui.', 'seria'); const a = await j.escolhe(['Bater de leve', 'Abrir devagar', 'Deixar para depois']); if (a === 2) return; j.lembra('portaM', a ? 'abriu' : 'bateu'); if (!a) { j.som('batida'); await j.espera(.9); } await j.fala(EU, j.sabe('recadoMae') ? 'É verdade. Ela saiu com a tia Zarri.' : '…Mãe?', j.sabe('recadoMae') ? 'calma' : 'duvida'); }
    await abre(j, 'myra');
  },
  async banheiro(j) { if (!j.sabe('colher')) { j.lembra('colher', true); await j.fala(EU, 'Trancado por fora. Isso é coisa do Liven.', 'ironia'); await j.fala('', 'Uma colher de pau atravessada na maçaneta.'); await j.fala(EU, 'Ninguém entra, ninguém toma banho. Bem pensado.', 'sorri'); } await abre(j, 'banheiro'); },
  async lareira(j) { await j.fala(EU, 'Alguém já acendeu.'); await j.fala(EU, 'A mamãe deve ter levantado no meio da noite. De novo.', 'triste'); },
  async sofa(j) { await j.fala(EU, 'Tem migalha de pão embaixo dessa almofada desde o inverno.'); j.dica('Q senta'); },
  async poltrona(j) { if (!j.sabe('poltrona')) { j.lembra('poltrona', true); await j.fala('', 'A poltrona do Auren. Ninguém combinou nada, mas ninguém senta nela.'); } await j.fala(EU, 'Ainda tem o formato dele.', 'triste'); },
  async estanteSala(j) { await j.fala('', 'Livros de receita, livros de magia e um de receita de magia.'); await j.fala(EU, 'Esse último a mamãe deixou bem no alto.'); },
  async cristais(j) { const e = j.casa.est; j.magia(); await j.espera(.3); e.alvoC = e.alvoC ? 0 : 1; j.som(e.alvoC ? 'liberta' : 'pisa'); await j.espera(.9); if (!j.sabe('cristais')) { j.lembra('cristais', true); await j.fala(EU, 'A mamãe acende todos sem nem olhar.'); await j.fala(EU, 'Eu ainda preciso olhar.', 'terna'); } },
  async bolsaAuren(j) { await j.fala('', 'O casaco, a bolsa de ferramentas e o cajado de caminhada. Tudo no lugar de sempre.'); await j.fala(EU, 'Tem pó em tudo. Menos no casaco.', 'triste'); },
  async cozinha(j) { if (!j.sabe('viuCozinha')) { j.lembra('viuCozinha', true); await j.fala(EU, j.sabe('portaLiven') === 'desconfiou' ? 'Tem farinha embaixo da porta. E uma pegada pequena na farinha.' : 'Tem cheiro de pão. E farinha no chão, do lado de fora.', 'duvida'); } await abre(j, 'cozinha'); },
  async recadoMae(j) { await j.fala('Bilhete da mamãe', 'Fui com a Zarri colher orvalho antes que o sol seque tudo. O pão está quente. Não deixe o Liven chegar perto da farinha.'); if (!j.sabe('recadoMae')) { j.lembra('recadoMae', true); await j.fala(EU, j.sabe('farinha') === 'limpou' ? 'Que farinha?' : 'Tarde demais.', 'ironia'); } },
  async pao(j) {
    if (j.sabe('pao')) return j.fala(EU, 'Se eu pegar mais, ela conta as fatias. Ela sempre conta.', 'ironia');
    await j.fala('', 'O pão ainda solta fumaça.'); const a = await j.escolhe(['Pegar um pedaço', 'Pegar um pedaço para o Liven também', 'Deixar para depois']); if (a === 2) return; j.lembra('pao', a ? 'dois' : 'um'); j.ganha('pao'); if (a) j.ganha('pao'); await j.fala(EU, a ? 'Um meu, um dele. O dele é o maior, senão tem discussão.' : 'Quente. Quente. Muito quente.', a ? 'terna' : 'espanto');
  },
  async farinha(j) {
    if (j.sabe('farinha') === 'limpou') return j.fala(EU, 'Aqui nunca aconteceu nada.', 'ironia');
    await j.fala('', 'Um saco tombado, uma nuvem de farinha e pegadas pequenas até a porta.'); if (j.sabe('farinha')) return j.fala(EU, 'Continua aqui. Farinha não foge. Já a bota…', 'ironia');
    await j.fala(EU, j.sabe('portaLiven') === 'desconfiou' ? '"Não olha pra cozinha", ele disse.' : 'Ele deve ter achado que ninguém ia ver.', 'ironia');
    if (await j.escolhe(['Limpar com magia', 'Deixar para o Liven limpar']) === 0) { j.magia(); j.som('folhas'); await j.espera(.4); j.lembra('farinha', 'limpou'); await j.espera(.6); await j.fala(EU, 'Pronto. A mamãe não precisa saber.', 'sorri'); await j.fala(EU, 'Mas eu sei.', 'ironia'); } else { j.lembra('farinha', 'deixou'); await j.fala(EU, 'Quem fez, limpa. É a regra da casa.', 'seria'); await j.fala(EU, 'Eu odiava essa regra.', 'sorri'); }
  },
  async fogao(j) { await j.fala('', 'A colher mexe a panela sozinha, bem devagar.'); await j.fala(EU, 'A mamãe ensinou a colher em uma tarde.', 'terna'); if (!j.sabe('fogao')) { j.lembra('fogao', true); await j.fala(EU, 'Eu levei um mês para aprender a mesma magia.', 'ironia'); } },
  async ervas(j) { await j.fala(EU, 'Camomila, sálvia e uma que a tia Zarri proibiu de cheirar duas vezes.'); await j.fala(EU, 'Uma vez pode. Foi assim que a gente descobriu.', 'ironia'); },
  // banheiro
  async banheira(j) { await j.fala('', 'Um barquinho navega na espuma, sem ninguém empurrar.'); await j.fala(EU, 'Capitão Liven esqueceu o navio ligado.', 'sorri'); },
  async espelho(j) { const s = j.sabe('sonho'); await j.fala(EU, s === 'escondeu' ? '"Dormi feito pedra." Com essa cara.' : 'Essa cara não dormiu nada.', s === 'escondeu' ? 'ironia' : 'triste'); await j.fala(EU, 'Tá. Água fria e fingir que está tudo bem.', 'seria'); },
  async frascos(j) { await j.fala('', 'Sabonete, óleo de lavanda e um vidro com a etiqueta "não é sabonete".'); await j.fala(EU, 'Obrigada pelo aviso, tia Zarri.', 'ironia'); },
  // quarto do Liven
  // APROVADO em 2026-12-29: a letra do pai dá lugar à da mãe
  async medidas(j) { await j.fala('', 'Um risco para cada aniversário do Liven. Os primeiros têm a letra do pai. Os outros, a da mãe.'); if (!j.sabe('medidas')) { j.lembra('medidas', true); await j.fala(EU, 'Eu nunca tinha reparado que a letra muda.', 'triste'); } else await j.fala(EU, 'Ele cresceu quase um palmo.', 'terna'); },
  async dragao(j) { await j.fala('', 'Um dragão de madeira com uma roda torta.'); await j.fala(EU, 'Ele guarda o quarto. Mal, mas guarda.', 'sorri'); },
  async cabana(j) { await j.fala('', 'Uma cabana de cobertor. A placa diz: "só entra irmã", com dois erros.'); await j.fala(EU, '…Só tem uma irmã.', 'terna'); },
  async desenhosLiven(j) { await j.fala(EU, 'Nós quatro, um dragão e um homem em cima do morro.'); await j.fala(EU, 'Ele fez o homem sem rosto. Deve ter esquecido.', 'triste'); },
  async camaLiven(j) { await j.fala(EU, 'Arrumada. Quer dizer, coberta.', 'ironia'); j.dica('Q senta'); },
  // quarto da Zarri
  async dente(j) { await j.fala('', 'Um dente pequeno num vidro. A etiqueta diz: "Liven. Para um dia".'); if (!j.sabe('dente')) { j.lembra('dente', true); await j.fala(EU, 'Ele não inventou isso.', 'espanto'); } else await j.fala(EU, 'Que dia, tia?', 'duvida'); },
  async mapaZarri(j) { await j.fala('', 'Um mapa cheio de alfinetes. Alguns estão em lugares sem nome.'); await j.fala(EU, 'Perguntei uma vez. Ela disse que o mapa é que está atrasado.', 'ironia'); },
  // APROVADO em 2026-12-29: a mala sempre pronta
  async mala(j) { await j.fala('', 'A mala está pronta, perto da porta.'); await j.fala(EU, 'Está sempre pronta. Ela nunca diz para onde.', 'seria'); },
  async alambique(j) { await j.fala(EU, 'Não vou encostar.', 'seria'); await j.fala('', 'O vidro borbulha mais forte, como se tivesse ouvido.'); await j.fala(EU, 'Não vou encostar!', 'espanto'); },
  async rede(j) { await j.fala(EU, 'A tia Zarri diz que cama é para quem vai ficar.'); await j.fala(EU, 'Ela está aqui desde que eu me lembro.', 'terna'); },
  // quarto da Myra
  async camaMyra(j) { await j.fala('', 'Dois travesseiros. Só um está amassado.'); await j.fala(EU, 'Ela ainda arruma os dois lados.', 'triste'); },
  // APROVADO em 2026-12-29: a gaveta trancada (o conteúdo ainda não foi definido)
  async gaveta(j) { await j.fala('', 'Uma das gavetas da penteadeira está trancada.'); await j.fala(EU, 'Não é da minha conta.', 'seria'); },
  async livrosMyra(j) { await j.fala('', 'Livros de magia mais velhos que a casa. As lombadas estão gastas de tanto uso.'); await j.fala(EU, 'Ela deixa eu ler quando eu parar de pular páginas.', 'ironia'); },
  async janelaMyra(j) { await j.fala(EU, 'Daqui dá para ver a trilha inteira, até o morro.'); await j.fala(EU, 'Ela senta aqui todo fim de tarde.', 'triste'); j.dica('Q senta'); },
  async janelaSala(j) { await j.fala(EU, 'Já tem fumaça saindo de duas chaminés.'); await j.fala(EU, 'O vilarejo acorda sempre na mesma ordem.'); },
  async saida(j) { if (!j.sabe('bota') && !j.sabe('saiuSemBota')) { j.lembra('saiuSemBota', true); await j.fala(LI, 'E a minha bota?'); if (await j.escolhe(['Eu volto para te ajudar.', 'Tá. Vamos achar.'])) return; j.lembra('prometeu', true); } j.lembra('saiu', true); j.som('porta'); await j.vaiPara('mundo'); },
  async bota(j) {
    const n = j.sabe('voltas') || 0, L = j.liven, B = j.bota; if (n < 2) { j.lembra('voltas', n + 1); B.pula(CAMINHO[n]); L.pulo = .42; L.vai(n ? [[5.2, 10.3], [6.3, 9.4]] : [[3.7, 9.2]], 2.6); await j.espera(.5); if (n) { await j.fala(LI, 'Agora ela tá brava.'); await j.fala(EU, 'Bota não fica brava.', 'ironia'); await j.fala('', 'A bota bate o salto no chão. Três vezes.'); } else { await j.fala(EU, 'Ei! Volta aqui!', 'espanto'); await j.fala(LI, 'Ela é mais rápida que você!'); } return; }
    j.planoBota(); await j.espera(.5);
    const a = await j.escolhe(['Segurar a bota com magia', 'Pedir com educação', 'Deixar o Liven falar com ela']); const jeito = ['magia', 'pediu', 'confiou'][a];
    if (a === 0) { j.magia(); j.som('folhas'); await j.espera(.35); B.preso = true; await j.espera(1.3); await j.fala(EU, 'Quieta.', 'seria'); j.som('bota'); B.preso = false; await j.espera(.4); }
    if (a === 1) { await j.fala(EU, 'Com licença, dona bota.', 'ironia'); await j.fala('', 'A bota pensa um pouco. Depois para.'); }
    if (a === 2) { await j.fala(EU, 'Foi você que pediu para ela correr. Pede para ela parar.'); await j.fala(LI, 'E se ela não me ouvir?'); await j.fala(EU, 'Aí a gente corre de novo.', 'terna'); await j.fala(LI, 'Bota… chega.'); await j.fala('', 'A bota para na mesma hora.'); }
    j.lembra('bota', jeito); j.bota.m.visible = false; L.rota = []; L.bota(true); j.som('brinca'); L.pulo = .42; j.papo(true); j.humor('ri'); await j.espera(.5);
    await j.fala(LI, ['Você segurou ela no ar!', 'Eu nem pensei em pedir por favor.', 'Ela me ouviu! Você viu? Ela me ouviu!'][a]); await j.fala(EU, ['Foi só um pouquinho. Não conta pra mamãe.', 'Funciona com quase tudo.', 'Eu vi.'][a], ['sorri', 'ironia', 'terna'][a]);
    j.humor('serio'); await j.fala(LI, 'O papai ia ficar bravo?'); const b = await j.escolhe(['Ele ia rir primeiro.', 'Não sei, Liven.', 'Vai calçar direito essa bota.']); j.lembra('papai', ['lembrou', 'naoSei', 'desviou'][b]);
    if (b === 0) { j.humor('sorri'); await j.fala(LI, 'Rir alto ou rir baixinho?'); await j.fala(EU, 'Baixinho. Pra mamãe não ouvir.', 'ri'); }
    if (b === 1) { await j.fala(LI, 'Mas você é a mais velha. Você tinha que saber.'); await j.fala(EU, 'É. Eu tinha.', 'triste'); }
    if (b === 2) { await j.fala(LI, 'Você faz isso quando é coisa do papai.'); await j.fala(EU, 'Faço o quê?'); await j.fala(LI, 'Isso.'); }
    j.humor('sorri'); if (!j.sabe('bilhete')) { await j.fala(LI, 'Deixei um segredo pra você. Na porta da rua, do lado de fora.'); await j.fala(EU, 'Por que do lado de fora?', 'duvida'); await j.fala(LI, 'Porque dentro a mamãe lê.'); }
    j.papo(false); L.vai([[7.1, 9.4], [7.35, 9.15]], 1.6).then(j.noFogo); j.dica('A porta verde leva para fora');
  },
  async liven(j) {
    if (!j.sabe('botaVista')) return historia.sala(j); j.papo(true);
    if (!j.sabe('bota')) { j.humor('serio'); await j.fala(LI, j.sabe('prometeu') ? 'Você voltou! Ela ainda tá solta.' : 'Vai devagar. Ela escuta o pé da gente.'); return; }
    if (j.tem('pao') && !j.sabe('paoLiven')) {
      await j.fala(LI, 'Você tá com cheiro de pão.'); const a = await j.escolhe(['Dar o pão para ele', 'Dividir no meio', 'Que pão?']); if (a < 2) { j.lembra('paoLiven', a ? 'dividiu' : 'deu'); j.tira('pao'); j.som('brinca'); j.humor('ri'); await j.fala(LI, a ? 'A sua metade é maior.' : 'Inteiro? Só pra mim?'); await j.fala(EU, a ? 'A sua tem a casca.' : 'Inteiro. Mastiga dessa vez.', a ? 'ironia' : 'terna'); if (a) await j.fala(LI, '…A casca é melhor mesmo.'); return; }
      j.lembra('paoLiven', 'negou'); j.humor('serio'); await j.fala(LI, 'O pão que tá na sua bolsa.'); return j.fala(EU, 'Ah. Esse pão.', 'ironia'); }
    if (j.sabe('portaL') && !j.sabe('falouPorta')) { j.lembra('falouPorta', true); if (j.sabe('portaL') === 'bateu') { j.humor('ri'); await j.fala(LI, 'Você bateu na minha porta! O dragão me contou.'); return j.fala(EU, 'Eu sei ler placa. Mais ou menos.', 'ironia'); } j.humor('serio'); await j.fala(LI, 'Você entrou no meu quarto sem bater. O dragão me contou.'); await j.fala(EU, 'O dragão fala?', 'duvida'); return j.fala(LI, 'Só quando é importante.'); }
    if (j.sabe('farinha') && !j.sabe('falouFarinha')) { j.lembra('falouFarinha', true); if (j.sabe('farinha') === 'limpou') { await j.fala(LI, 'A cozinha tá limpa.'); await j.fala(EU, 'Está? Nem reparei.', 'ironia'); j.humor('ri'); return j.fala(LI, 'Nem eu.'); } await j.fala(EU, 'Eu vi a cozinha, Liven.', 'seria'); j.humor('serio'); await j.fala(LI, 'Eu ia fazer pão pra você. Porque você acorda triste.'); return j.fala(EU, '…A gente limpa junto.', 'terna'); }
    const n = j.sabe('papos') || 0; j.lembra('papos', n + 1);
    if (n === 0 && j.sabe('bilhete')) { await j.fala(LI, 'Você achou o meu segredo?'); await j.fala(EU, 'Achei.', 'sorri'); j.humor('ri'); return j.fala(LI, 'Então agora é nosso segredo.'); }
    const f = [async () => { await j.fala(LI, 'Tem um homenzinho morando no fogo.'); await j.fala(EU, 'E o que ele faz?'); await j.fala(LI, 'Fica quentinho.'); },
      async () => { if (j.sabe('topo')) { await j.fala(LI, 'Tinha alguém em cima do cogumelo?'); await j.fala(EU, 'A pessoa tinha saído.', 'ironia'); j.humor('espanto'); await j.fala(LI, 'Então ela existe!'); } else { await j.fala(LI, 'Se você for lá fora, olha em cima do cogumelo grande.'); await j.fala(EU, 'O que tem lá?'); await j.fala(LI, 'Eu ia perguntar pra você.'); } },
      async () => { await j.fala(LI, 'Meu dente caiu e a tia Zarri guardou num vidro.'); await j.fala(EU, 'Pra quê?'); await j.fala(LI, 'Ela disse que um dia vai ser útil.'); },
      async () => { await j.fala(LI, 'Isso aqui é uma capa, tá? Não é cobertor.'); await j.fala(EU, 'Ontem à noite era cobertor.', 'ironia'); await j.fala(LI, 'De noite ela descansa.'); }];
    await f[n % 4]();
  },
  // lá fora
  async casa(j) { if (!j.sabe('bilhete')) { j.lembra('bilhete', true); await j.fala('', 'Tem um bilhete preso na porta, com letra torta.'); await j.fala('Bilhete do Liven', j.recado()); j.ganha('bilhete'); return; } if (await j.escolhe(['Entrar em casa', 'Ficar aqui fora']) === 0) await j.vaiPara('sala'); },
  async poco(j) { await j.fala(EU, 'A tia Zarri jura que tem uma cidade inteira lá embaixo.'); await j.fala(EU, 'Ela também jura que sopa fria é remédio.', 'ironia'); },
  async placa(j) { await j.fala('', 'Alguém repintou os nomes. Dá para ver que embaixo havia outros.'); await j.fala(EU, 'Devia estar escrito errado.'); },
  async circulo(j) { await j.fala(EU, 'Ninguém sabe quem pôs essas pedras aqui.'); await j.fala(EU, 'O estranho é que ninguém acha isso estranho.', 'duvida'); },
  async lago(j) { await j.fala('', 'A pedra está morna. O desenho nela não parece com nenhuma letra que ela aprendeu.'); await j.fala(EU, 'Eu devia ter trazido a tia Zarri. …Não. Ela ia querer levar a pedra.'); },
  async cogumelos(j) { await j.fala(EU, 'O Liven disse que mora alguém lá em cima.'); await j.fala(EU, 'Eu disse que era mentira. Agora quero conferir.', 'duvida'); },
  async topo(j) { j.lembra('topo', true); await j.fala(EU, 'Ninguém. Só vento.'); await j.fala(EU, 'Vou dizer pro Liven que a pessoa tinha saído.', 'sorri'); },
  async ruinas(j) { await j.fala(EU, 'Um arco sem parede, sem porta e sem casa.'); await j.fala(EU, 'Alguém teve muito trabalho para não levar a lugar nenhum.', 'ironia'); },
  async coleta(j, it) { await j.espera(.25); j.pega(it); },
  async vale(j) { await j.fala('', 'O frio daqui não vem do vento.'); await j.fala(EU, 'Tá. Já vi. Já posso ir embora.', 'seria'); },
};
