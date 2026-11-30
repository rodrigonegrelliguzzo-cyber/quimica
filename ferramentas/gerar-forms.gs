/**
 * Caderno de Química — cria o Google Forms avaliativo de uma aula.
 *
 * Como usar (uma vez por aula):
 *  1. Entre em https://script.google.com com a conta @educador.edu.es.gov.br
 *  2. Clique em "Novo projeto", apague o que estiver no editor e cole este arquivo inteiro
 *  3. Salve (ícone de disquete)
 *  4. No menu de funções, escolha criarFormulario e clique em Executar
 *  5. Na primeira vez o Google pede autorização: aceite (Forms e acesso externo)
 *  6. O link do formulário aparece no "Registro de execução", embaixo
 *
 * As questões vêm do site: entram só as marcadas como "avaliativa" no banco da aula.
 * Para outra aula, troque o valor de AULA (ex.: '1-serie/aula-02') e rode de novo.
 */

// Endereço do site. A cópia da página /teste/ já vem com o valor certo.
const SITE = 'https://rodrigonegrelliguzzo-cyber.github.io/quimica';
const AULA = '1-serie/aula-01'; // série/aula

function criarFormulario() {
  const endereco = SITE + '/questoes/' + AULA + '.json';
  const resposta = UrlFetchApp.fetch(endereco, { muteHttpExceptions: true });
  if (resposta.getResponseCode() !== 200) {
    throw new Error('Não consegui ler as questões em ' + endereco +
      ' (código ' + resposta.getResponseCode() + '). Confira se o site está no ar.');
  }
  const banco = JSON.parse(resposta.getContentText());
  const questoes = banco.questoes.filter(function (q) { return q.uso.indexOf('avaliativa') !== -1; });
  if (questoes.length === 0) throw new Error('Nenhuma questão avaliativa em ' + AULA + '.');

  const form = FormApp.create(banco.titulo + ' — atividade avaliativa');
  form.setIsQuiz(true);
  form.setDescription('Caderno de Química · ' + banco.titulo + '\nCada questão vale ponto. Leia com atenção antes de marcar.');
  form.setShuffleQuestions(true);
  form.setLimitOneResponsePerUser(true);
  try {
    form.setEmailCollectionType(FormApp.EmailCollectionType.VERIFIED);
  } catch (e) {
    form.setCollectEmail(true);
  }

  questoes.forEach(function (q) {
    // O contexto vai na descrição da questão; a pergunta, no título.
    const linhas = String(q.enunciadoTexto).split('\n').filter(function (l) { return l.trim(); });
    const titulo = linhas.pop();
    const ajuda = linhas.concat(q.fonte ? ['(' + q.fonte + ')'] : []).join('\n\n');

    if (q.tipo === 'multipla') {
      const item = form.addMultipleChoiceItem();
      item.setTitle(titulo);
      if (ajuda) item.setHelpText(ajuda);
      item.setChoices(q.alternativas.map(function (a, j) { return item.createChoice(a, j === q.correta); }));
      item.setPoints(q.pontos || 1);
      item.setRequired(true);
      if (q.explicacao) {
        const fb = FormApp.createFeedback().setText(q.explicacao).build();
        item.setFeedbackForCorrect(fb);
        item.setFeedbackForIncorrect(fb);
      }
    } else {
      const aberta = form.addParagraphTextItem();
      aberta.setTitle(titulo);
      if (ajuda) aberta.setHelpText(ajuda);
      aberta.setRequired(true);
    }
  });

  Logger.log('Formulário criado com ' + questoes.length + ' questões.');
  Logger.log('Para editar: ' + form.getEditUrl());
  Logger.log('Para os alunos: ' + form.getPublishedUrl());
  return form.getEditUrl();
}
