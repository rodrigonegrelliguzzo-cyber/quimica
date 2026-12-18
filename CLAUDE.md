# Caderno de Química — instruções para o Claude

Site de aulas de Química do Ensino Médio do Prof. Dr. Rodrigo Guzzo, professor da rede estadual do Espírito Santo. Cada aula é um roteiro em MDX com animações em SVG, exercícios que corrigem na hora e questões de vestibular. Publicado no GitHub Pages em `https://rodrigonegrelliguzzo-cyber.github.io/quimica/`. Nome de repositório no GitHub não aceita acento ("química" vira `qu-mica`). O caminho segue o nome do repositório: se ele for renomeado, `astro.config.mjs` acompanha sozinho no deploy.

O plano completo do projeto (arquitetura, fases, riscos) está no documento "Plano da Sala de Aula Virtual", no projeto "Professor de Química" do Claude.

## Regras que não se quebram

1. **Nenhum dado de aluno entra neste repositório.** Ele é público. Nome, e-mail, matrícula, nota, resposta, foto — nada. Dado de aluno vive só no Google institucional da SEDU (Sala de Aula e Forms), sob a conta `@educador.edu.es.gov.br` do professor. O site não tem login, não tem formulário que envie dados, não tem banco de dados.
2. **Questão de vestibular nunca é inventada.** Antes de usar uma questão como ENEM ou vestibular: achar na web, confirmar enunciado, alternativas e gabarito em pelo menos duas fontes independentes, conferir se a lógica fecha, e registrar prova, ano, edição (regular ou PPL), caderno e número no campo `fonte`. Questão escrita por nós não leva `fonte`.
3. **Sem propriedade intelectual de terceiros.** Nada de personagens de desenho, memes, logos, páginas escaneadas de livros. As animações são desenhadas aqui. O livro de referência (*O Grande Livro de Química do Manual do Mundo*) inspira os princípios didáticos, não o layout nem as ilustrações.
4. **Código de habilidade só depois de conferido** nas Orientações Curriculares de Química da SEDU-ES. A extração do PDF oficial de 2026 está em `src/data/curriculo.json` (uma entrada por página, com o número da página): confira lá. Nunca citar de memória.
5. **Revisar antes de publicar.** Todo push para `main` vai ao ar. Rode o build e a conferência (abaixo) antes de cada commit.

## Estrutura

```
src/
  content/aulas/<serie>/aula-NN.mdx      uma aula = um arquivo; sai em /<serie>/aula-NN/
  cenas/                                 animações SVG (um componente por cena)
  components/                            Caixa, Nota, Mascote, Quiz, Verificacao, Video, Curiosidade, Elemento…
  data/curriculo.json                    Orientações Curriculares SEDU-ES 2026, extraídas página a página
  data/curso.ts                          série → trimestre → tema → aulas planejadas (usa o curriculo.json)
  data/questoes/<serie>/aula-NN.json     banco de questões da aula
  scripts/cenas.ts                       motor das animações (render de cada cena)
  styles/caderno.css                     identidade visual (tokens, caixas, cenas, lettering, marca-texto)
  pages/                                 início, página da série, aula, teste da Fase 0, JSON das questões
ferramentas/modelo-aula.mdx              MODELO de aula — toda aula nova começa copiando este arquivo
ferramentas/modelo-questoes.json         modelo do banco de questões
ferramentas/gerar-forms.gs               Apps Script que cria o Google Forms avaliativo
```

## Como o site é organizado

- **Início** (`/`): uma entrada para cada série, com os temas dos três trimestres.
- **Série** (`/<serie>/`): na capa, o lema do ano em lettering azul (campo `lema` da série em `curso.ts`; o tema da aula, na capa da aula, é verde-limão). Depois, 1º, 2º e 3º trimestre (âncoras `#trimestre-N`). Cada trimestre lista os **temas** do currículo; cada tema mostra o que se estuda (objetos de conhecimento), as aulas (Disponível / Em breve) e os códigos das habilidades.
- **Aula** (`/<serie>/aula-NN/`): trilha "série › trimestre › aula" no alto e link de volta para o trimestre no fim.
- **Modo apresentação** (projetor): botão "Apresentar" no topo de toda página de aula (séries e Físico-Química; some no celular). Abre em tela cheia e divide a aula em telas: capa, blocos agrupados até encher a altura (cada `##` começa tela nova) e próxima aula. Passador de slides: Page Down/seta/espaço avança, Page Up volta; bloco mais alto que a tela rola antes de trocar; B ou . apaga a tela; Esc sai. Tudo em `src/components/Apresentacao.astro` (ligado por `<Base apresentar>`), estilos no fim do `caderno.css`. Texto ampliado por `zoom` (até 1,6×) conforme o tamanho da tela.
- Os temas estão em `src/data/curso.ts`, cada um apontando para as páginas do `curriculo.json`. O build falha se alguma página do currículo ficar sem tema ou cair no trimestre errado.
- Aula numerada na ordem da série (Aula 1, 2, 3… atravessando os trimestres).
- O endereço antigo da Aula 1 (`/aulas/1-serie/unidade-1/aula-01/`) redireciona para o novo.

## Físico-Química (ensino superior)

Área à parte das séries, para o estudo do professor para o processo seletivo do Ifes (Físico-Química I, nível de Atkins, Castellan e Levine). Sai em `/fisico-quimica/`, com cartão próprio na página inicial ("Ensino superior").

- Temas e aulas planejadas em `src/data/fisico-quimica.ts` (sem trimestre nem código de habilidade: não segue o currículo da SEDU-ES).
- Aula: `src/content/fisico-quimica/aula-NN.mdx` (coleção `fisicoQuimica`; imports partem de `../../`); questões em `src/data/questoes/fisico-quimica/aula-NN.json` (`aula`: `"fisico-quimica/aula-NN"`).
- Mesmo padrão visual das séries (capa com mascote e gancho, caixas, notas, marca-texto, quiz, verificação). No lugar da questão de vestibular: exercícios resolvidos em `<details>` e a caixa "Perguntas que costumam cair". Equações com `<Eq>` e `<M>`; deduções em `<ol class="passos">` (um `<li>` por passo, com linha em branco dentro).
- Notação: subscritos em HTML no texto (p<sub>ext</sub>, C<sub>p,m</sub>, Δ<sub>f</sub>H°); convenção IUPAC (ΔU = q + w), sempre avisando a do Castellan.
- O professor pediu: sempre que possível, imagem vira animação (cena animada), para prender a atenção.
- Cores: **calor laranja × trabalho azul** (as mesmas dos slides do professor e da área do `<TrabalhoPV />`).
- Material-fonte do Tema 1: e-book "Primeira Lei e Termoquímica", Plano de aula 1 e os slides do professor (conversa "Processo seletivo IFES"). Tema 2 (Segunda lei): a Aula 3 nasceu da aula teste de 35 min do professor para a prova didática (gancho do café, Carnot, Clausius como figura central, ΔS = q/T no café, flecha do tempo e Boltzmann como gancho); Aulas 4 e 5 planejadas em `fisico-quimica.ts`. A Aula 3 segue fielmente os slides da aula teste (pedido do professor): mesmo texto, mesmas contas, sem exercícios resolvidos, sem "Perguntas que costumam cair" e sem curiosidades; ficaram só os dois quizzes, a verificação, o podcast e as referências. Não acrescentar conteúdo que não esteja na apresentação. A apresentação final entra no topo da aula como `<Slides>`: para atualizar, exportar o PDF do .pptx, gerar as imagens com `pdftoppm -jpeg -scale-to-x 1600` em `public/img/fisico-quimica/aula-03/`, copiar o PDF para `public/material/` e conferir a lista de `titulos`. O slide de dedução da entropia está oculto na apresentação (o professor decidiu explicar de forma resumida), mas a seção "A entropia" do site mantém a dedução como material de revisão. Podcast "Primeira Lei da Termodinâmica" (Spotify, programa "Termodinâmica e Termoquímica com Muse", 29 min) ligado ao Tema 1, no cartão do tema e em "Para ir além" das Aulas 1 e 2. Podcast "Segunda Lei da Termodinâmica: por que o café nunca esquenta sozinho" (mesmo programa, 31 min) ligado ao Tema 2, no cartão do tema e em "Para ir além" da Aula 3. As três aulas de Físico-Química trazem também a chamada `<Alquimista />` em "Para ir além", logo depois do podcast.

## Como uma aula é feita

1. **Currículo.** Achar o tema em `src/data/curso.ts` e ler as páginas dele em `src/data/curriculo.json`: habilidade, objetos de conhecimento, expectativas de aprendizagem. Listar o que a aula precisa cobrir. Uma habilidade costuma render de 4 a 8 aulas de 50 minutos — não espremer.
2. **Plano.** Se o tema ainda não tem `aulas` em `curso.ts`, planejar a sequência e registrar lá (número, título, resumo) antes de escrever.
3. **Roteiro.** Copiar `ferramentas/modelo-aula.mdx` para `src/content/aulas/<serie>/aula-NN.mdx` e preencher. A Aula 1 da 1ª série é o exemplo completo. O número e o tema precisam bater com `curso.ts`; aí a aula aparece como "Disponível" na página da série.
4. **Questões.** Copiar `ferramentas/modelo-questoes.json` para `src/data/questoes/<serie>/aula-NN.json` (o campo `aula` é `"<serie>/aula-NN"`). Marcar `uso`: `pratica` aparece no site, `avaliativa` vai para o Google Forms. As avaliativas devem incluir questões que **não** aparecem resolvidas no site.
5. **Cenas.** Reaproveitar as existentes ou criar novas (ver abaixo).
6. **Conferir e publicar.**

### Estrutura de uma aula de 50 minutos

capa (gancho no frontmatter) → o que você vai conseguir fazer → gancho provocativo → conceitos em blocos de 8–10 min, com uma caixa de prática entre eles → mapa/resumo → voltando ao começo (responde o gancho) → verifique seus conhecimentos → questão de vestibular → próxima aula (no frontmatter).

O gancho de abertura sempre é respondido no fechamento. Usar exemplos capixabas quando couber: rochas ornamentais, granito, café, moqueca. O ES é o maior produtor de rochas ornamentais do Brasil.

Regra de escrita: um conceito por bloco, frases curtas, termo técnico em **negrito** na primeira vez. O humor vem do texto e das analogias. Português correto sempre — nada de maiúscula no meio da palavra como macete (o professor pediu): para destacar uma letra, use negrito.

### O padrão da aula (conferir antes de publicar)

Firmado com o professor na Aula 1. Toda aula nova segue:

- [ ] **Capa:** trilha série › trimestre › aula, título, o **tema** em lettering verde-limão (vem do `tema`, automático) e os dados; tudo num bloco centralizado na altura do mascote, que faz a pergunta-gancho no balão (vem do `gancho`).
- [ ] **Abertura:** frase-promessa (`<p class="lead">`) e a caixa verde "Nesta aula você vai conseguir" com 3 objetivos.
- [ ] **Títulos de seção** (`##`) — saem em lettering automaticamente; título curto, de 1 a 4 palavras.
- [ ] **Marca-texto:** termo definido em amarelo; par que se opõe em duas cores (ver abaixo). Máximo de um ou dois grifos por caixa.
- [ ] **Notas do mascote** (`<Nota>`) entre os blocos: humor, analogia, ligação com o ES.
- [ ] **Uma cena animada** por conceito que se mexe (no máximo 220 px de altura).
- [ ] **Prática no meio** (`<Quiz>`) e **verificação** (`<Verificacao>`) no fim.
- [ ] **Questão de vestibular** real, conferida em duas fontes, com `fonte` completa.
- [ ] **Curiosidade** opcional (`<Curiosidade>`), com dois gatilhos.
- [ ] **Voltando ao começo** responde o gancho; **próxima aula** no frontmatter.

## Componentes

| Componente | Uso |
| --- | --- |
| `<Caixa tipo="definicao">` | verde — o conceito em uma frase |
| `<Caixa tipo="dia">` | azul — onde aparece na vida real |
| `<Caixa tipo="cuidado">` | rosa — o erro clássico que derruba na prova |
| `<Caixa tipo="praticar">` | amarelo — prática no meio da aula |
| `<Caixa tipo="verifique">` | roxo — fechamento |
| `rotulo="..."` | troca o rótulo padrão da caixa, mantendo a cor |
| `<Nota>` | o mascote comentando, com o rosto dele e um balão — a voz do professor |
| `<Mascote fala="..." />` | mascote de corpo inteiro com balão; usado na capa (fala = gancho), no mapa e na próxima aula |
| `<Quiz aula="1-serie/aula-01" id="..." rotulo="...">` | múltipla escolha que corrige na hora |
| `<Verificacao aula="1-serie/aula-01" />` | lista as questões abertas de prática, com resposta escondida |
| `<Video id="link ou id do YouTube" titulo="..." />` | vídeo não listado, via youtube-nocookie, só carrega ao clicar |
| `<Podcast id="link ou id do episódio do Spotify" titulo="..." programa? duracao? />` | player do Spotify (embed compacto) que só carrega ao apertar o play, com o link "Abrir no Spotify" sempre à vista. Na Físico-Química, o campo `podcast` do tema em `fisico-quimica.ts` mostra o player no cartão do tema |
| `<Slides pasta titulos pdf? titulo? />` | Passador de slides com as imagens de `public/<pasta>/slide-NN.jpg` (1600 px), botões Anterior e Próximo, setas do teclado, clique para avançar, tela cheia e link do PDF. Não carrega nada de fora. Hoje: a apresentação da Aula 3 de Físico-Química, no topo da aula; os slides ocultos da apresentação (a dedução da entropia) ficam de fora, e os cliques aparecem já completos |
| `<LinhaTempo itens={[{ ano, quem, texto, cor? }]} citacao? autor? />` | linha do tempo vertical (ano, bolinha no trilho, texto), cor `azul` ou `laranja` como nos slides do professor; os itens entram um a um quando aparecem na tela (sem animação com `prefers-reduced-motion`). Com `citacao`, um cartão escuro ao lado (embaixo no celular). `texto` aceita HTML. Usada na Aula 3 de Físico-Química no lugar da tabela |
| `<Foto src="img/..." alt largura altura legenda? credito? link? />` | foto de `public/` com legenda e crédito (o `link` vai no crédito). Só foto com licença livre e crédito ao autor. Hoje: o túmulo de Boltzmann (Daderot, Wikimedia Commons) na Aula 3 de Físico-Química |
| `<Mohs />` | escala de dureza |
| `<Curiosidade id="..." titulo="...">` | cartão que abre por cima da aula (fecha no botão, no Esc ou clicando fora); o conteúdo é MDX livre |
| `<VerCuriosidade id="...">palavra</VerCuriosidade>` | abre a curiosidade de mesmo `id`; funciona no texto e dentro de tabela, com lampadinha |
| `<Elemento z={74} simbolo="W" nome="Tungstênio">` | quadradinho da tabela periódica com uma lista de dados ao lado |
| `<Densidade />`, `<Tenacidade />`, `<LaminaFio />`, `<Solubilidade />`, `<Condutividade />`, `<Lampada />` | cenas da Aula 1 (`Lampada`: filamento de ferro × tungstênio, na curiosidade) |
| `<Estados />`, `<CurvaAquecimento />` | Aula 2: partículas nos três estados; curva de aquecimento da água com os patamares |
| `<MudancasEstado />` | diagrama das seis mudanças de estado (setas laranja = absorve, azuis = libera); cada nome aparece ao clicar no "?", com o exemplo embaixo — pedido do professor no lugar da tabela |
| `<CicloAgua />` | Aula 3: paisagem com evaporação, transpiração, condensação, precipitação, escoamento e infiltração |
| `<Revela titulo="..." itens={[{ nome, resposta, detalhe?, cor? }]} dica="..." />` | cartões para o aluno pensar antes de ver a resposta: cada um tem um "?" que revela; botões "Mostrar todas" e "Esconder todas". Usa `data-cartoes` (o `data-revela` é da `<Verificacao>` — não reaproveitar) |
| `<CurvasMisturas />` | Aula 5: quatro curvas de aquecimento (pura, mistura comum, eutética, azeotrópica) para o aluno descobrir quem é quem, no mesmo esquema do `<Revela>` |
| `<Modelos ate={1..4} />` | linha do tempo Dalton → Thomson → Rutherford → Bohr; os modelos depois de `ate` aparecem como "?" |
| `<Distribuicao posicao? z={26} />` | distribuidor eletrônico: o aluno escolhe Z (1 a 56) e vê a distribuição de Pauling, as camadas e a camada de valência; avisa nas exceções (Cr, Cu…). Com `posicao`, mostra também período, grupo e bloco (Aula 16) |
| `<TabelaPeriodica modo="..." modos={[...]} titulo="..." destaque={['Na']} z={26} />` | tabela periódica interativa. `modo`: `posicao`, `classes`, `familias`, `blocos`, `raio`, `ionizacao`, `eletronegatividade`; `modos` mostra botões para trocar; `destaque` contorna elementos; `z` abre com os dados de um elemento. Tocar num elemento mostra nome, massa, período, grupo, bloco, classe, família, configuração e propriedades. Dados em `src/data/elementos.json` (gerado da base do Materials Project/pymatgen; nomes da SBQ; classificação sem semimetais, como a SBQ desde 2001). As cores das classes, famílias e blocos são as mesmas dos grifos |
| `<Nuclideo a={23} z={11} s="Na" />` | símbolo com o número de massa em cima e o número atômico embaixo |
| `<Substancias />` | Aula 4: partículas de substância simples, composta, mistura homogênea e heterogênea |
| `<CurvaSolubilidade />` | Aula 6: curvas do nitrato de potássio e do cloreto de sódio; solução saturada esfriando e cristalizando |
| `<FunilSeparacao />` | Aula 7: água escorrendo do funil de separação, óleo ficando |
| `<RaiosCatodicos />` | Aula 8: feixe entortando para a placa positiva |
| `<FolhaOuro />`, `<SaltoBohr />` | Aula 9: partículas alfa na folha de ouro; elétron subindo de nível e voltando com um fóton |
| `<Isotopos />`, `<FormacaoIons />`, `<Pauling />` | Aulas 10, 11 e 12: isótopos do hidrogênio; Na → Na⁺ e Cl → Cl⁻; diagrama de Pauling com as setas em ordem |
| `<Periodicidade />`, `<Circuito />`, `<AlcalinosAgua />` | Aulas 13, 14 e 15: os 18 primeiros elementos se dobrando em períodos; cobre acende a lâmpada e enxofre não; Li, Na e K na água |
| `<BlocosTabela />`, `<RaioAtomico />`, `<CaboGuerra />` | Aulas 16, 17 e 18: a tabela se montando por blocos s, p, d e f; raio crescendo no grupo e encolhendo no período; o par de elétrons indo para o átomo mais eletronegativo |
| `<OctetoLewis />`, `<RedeIonica />`, `<Compartilha />`, `<MarEletrons />`, `<SolucaoCondutora />` | Aulas 19 a 23: símbolos de Lewis de Li a Ne; íons se arrumando no retículo do sal; dois H dividindo o par (e H–H, O=O, N≡N); cátions num mar de elétrons, com a camada de cima deslizando; teste de condutividade (sal sólido, água com sal, água com açúcar). A Aula 20 reaproveita `<FormacaoIons />` |
| `<Balanceia equacoes={[{ nome, reagentes: ['H2', 'O2'], produtos: ['H2O'] }]} titulo? />` | Aula 25: balanceador de equações. O aluno ajusta os coeficientes com + e −, acompanha a contagem de átomos por elemento e é avisado quando fecha ou quando dá para simplificar; "Ver resposta" mostra os menores inteiros (busca até 12). Fórmulas em texto simples, números viram índices, aceita parênteses (`Ca(OH)2`). Com várias equações, aparecem botões para trocar |
| `<Evidencias />`, `<Rearranjo />`, `<Balanca />`, `<SinteseDecomposicao />`, `<TrocaPares />` | Aulas 24 a 28: cor, gás, precipitado, luz e calor; 2 H₂ + O₂ → 2 H₂O com os átomos trocando de parceiro; vinagre com bicarbonato em frasco aberto (a balança cai) e fechado (não muda); síntese × decomposição; simples troca e dupla troca (quadrilha) |
| `<IonizacaoAcido />`, `<DissociacaoBase />`, `<Neutralizacao />`, `<ChuvaAcida />` | Aulas 29, 30, 32 e 33: HCl se ionizando na água (H⁺ verde, Cl⁻ rosa); pastilha de NaOH se dissociando; H⁺ + OH⁻ virando água e o rosa da fenolftaleína sumindo; chaminé, nuvem escura e chuva ácida corroendo o mármore |
| `<EscalaPH titulo? itens? />` | Aula 31: escala de pH interativa. O aluno toca numa substância (15 do dia a dia, com valores típicos a 25 °C) ou arrasta o controle e vê o pH, se é ácido, neutro ou básico, e a cor da fenolftaleína, do tornassol e do repolho roxo. Cores de ácido rosa, neutro verde e básico azul, as mesmas dos grifos |
| `<MassaMolar exemplos? inicial? massa? titulo? />` | Aula 36: calculadora de massa molar. Lê a fórmula digitada (parênteses e hidratos com ·), mostra átomos, massa atômica e subtotal por elemento e, com a massa da amostra, calcula n = m ÷ M e o número de partículas. Massas de `elementos.json` com uma casa decimal; avisa símbolo desconhecido e fórmula malformada |
| `<MesmoNumero />`, `<VolumeMolar />`, `<Proporcao />`, `<Sanduiches />` | Aulas 35, 37, 38 e 39: 1 mol de carbono, água e sal na balança; três balões iguais de H₂, O₂ e CO₂ (Avogadro); 2 H₂ + O₂ → 2 H₂O lida em moléculas, mol, massa e volume; 10 pães e 3 queijos (limitante e excesso) |
| `<Solucao molar? soluto? massa? volume? titulo? />` | 2ª série, Aulas 5, 6 e 8: simulador de solução. O aluno escolhe o soluto (sal, açúcar ou sulfato de cobre), a massa e o volume da solução pronta e vê o béquer (nível, partículas e, no sulfato de cobre, a cor) e as contas de g/L e, com `molar` (padrão), de n e mol/L. O botão "Acrescentar 100 mL de água" dilui e mostra C₁ × V₁ = C₂ × V₂. As massas máximas por soluto ficam abaixo da solubilidade a 25 °C no menor volume (100 mL) |
| `<Antimofo />`, `<AltoForno />` | 2ª série, Aulas 1 e 3: água do ar entrando no pote de CaCl₂ e a balança subindo de 111 g para 147 g; minério e carvão descendo no alto-forno, gusa no fundo e CO₂ no topo. A Aula 1 reaproveita `<MesmoNumero />` e a `<MassaMolar>`; a Aula 2, `<Proporcao />` e o `<Balanceia>` |
| `<Dissolucao />`, `<LatasDensidade />`, `<BalaoVolumetrico />`, `<TesteProveta />`, `<Diluicao />` | 2ª série, Aulas 4 a 8: cristal de sal se desfazendo, íons cercados de água; lata comum afunda e diet boia; 1 mol de NaCl no balão de 1 L até a marca; teste da proveta (o etanol passa da gasolina para a água com sal); 50 mL de suco concentrado + 250 mL de água. A Aula 4 reaproveita `<SolucaoCondutora />` e `<CurvaSolubilidade />` da 1ª série |
| `<DiagramaEnergia ativacao? catalisador? exemplos? inicial? titulo? />` | 2ª série, Aulas 10, 16 e 18: diagrama de entalpia pelo caminho da reação. O aluno escolhe a reação (metano, calcário, amônia, bolsa de gelo, evaporação) e vê os níveis de reagentes e produtos e a seta do ΔH (laranja quando absorve, azul quando libera). Com `ativacao`, a seta roxa da energia de ativação; com `catalisador`, a chave "Com catalisador" e o caminho verde tracejado, mais baixo, com o mesmo ΔH. Alturas esquemáticas, fora de escala |
| `<Compressas />`, `<QuebraForma />`, `<NivelZero />`, `<CaminhosHess />`, `<Calorimetro />` | 2ª série, Aulas 9 e 11 a 14: bolsa de gelo (NH₄NO₃, absorve) × bolsa de calor (CaCl₂, libera), com setas laterais e termômetros; H₂ + Cl₂ → 2 HCl com a barra laranja das ligações quebradas (+679) e a azul das formadas (−862); entalpias de formação penduradas no nível zero das substâncias simples; caminho direto (−394) e em etapas (−111 e −283) da lei de Hess; calorímetro de lata (Q = m · c · ΔT) |
| `<Colisoes temperatura? concentracao? catalisador? grafico? nivel? quantidade? titulo? />` | 2ª série, Aulas 15 a 18: simulador de colisões A + B → AB (A rosa, B laranja, produto azul). Choque efetivo vira estrelinha amarela; sem efeito, anel cinza. Controles de temperatura (gelada a quente, com termostato), concentração (4 a 16 de cada reagente) e, com `catalisador`, a chave que baixa a energia de ativação. Placar (tempo, choques, efetivos e %, produto), aviso do tempo de meia reação e gráfico de reagente e produto pelo tempo, com a corrida anterior tracejada. Só anda quando o aluno aperta "Começar" e pausa fora da tela. Modelo esquemático, calibrado para a metade reagir em ~9 s no ambiente e ~3 s no quente ou com catalisador; como é aleatório, cada corrida dá um tempo um pouco diferente (a Aula 17 usa isso para falar de incerteza) |
| `<GraficoVelocidade />`, `<Colisao />`, `<Comprimidos />`, `<Superficie />` | 2ª série, Aulas 15 a 18: curvas de reagente (rosa) e produto (azul) se desenhando, com o triângulo Δt e Δ[reagente] da velocidade média; choque sem efeito (bate e volta) × colisão efetiva com complexo ativado (halo roxo) virando AB; comprimido efervescente na água gelada e na quente; bloco de 2 cm partido em 8 cubinhos, faces novas em laranja e área de 24 para 48 cm² |
| `<Pilha metais? inicial? titulo? />` | 2ª série, Aulas 20 e 21: montador de pilhas. O aluno escolhe o metal de cada eletrodo (Mg, Al, Zn, Fe, Ni, Pb, Cu, Ag, com o E° de redução no botão) e vê quem é o ânodo (polo −, oxida, rosa) e o cátodo (polo +, reduz, verde), os elétrons andando no fio, as semirreações, a equação global balanceada e a FEM = E°(cátodo) − E°(ânodo). Dois metais iguais: 0 V. Potenciais de tabela didática a 25 °C |
| `<Equilibrio modo? titulo? />` | 2ª série, Aulas 24 a 26: simulador de N₂O₄ ⇌ 2 NO₂ (incolor × castanho) numa seringa. `modo="dinamico"`: começar só com N₂O₄ ou só com NO₂, barras das velocidades direta e inversa e gráfico das concentrações; `modo="kc"`: mais Q e Kc e os botões de acrescentar N₂O₄ e retirar NO₂; `modo="lechatelier"` (padrão): mais esfriar/esquentar (o Kc muda), comprimir/expandir e catalisador. Marca no gráfico cada perturbação. Modelo esquemático (k₁ e Kc escolhidos para o equilíbrio chegar em poucos segundos); com `prefers-reduced-motion`, pula direto para o novo equilíbrio |
| `<PregoCobre />`, `<Daniell />`, `<MetalSacrificio />`, `<PontoColeta />`, `<Galvanoplastia />` | 2ª série, Aulas 19 a 23: prego de ferro no sulfato de cobre (Fe oxida, Cu²⁺ reduz, o azul clareia); pilha de Daniell com elétrons no fio, lâmpada, zinco afinando e cobre engrossando; blocos de zinco se gastando no casco de um navio; pilha gasta indo para o ponto de coleta × lixo comum; chave sendo cobreada por eletrólise |
| `<Refrigerante />`, `<ExtensaoK />`, `<SeringaNO2 />`, `<AutoIonizacao />` | 2ª série, Aulas 24 a 27: CO₂ dissolvendo (rosa) e escapando (azul) na garrafa fechada; três frascos com Kc = 0,001, ≈ 1 e 1 000; seringa comprimida que escurece e depois clareia um pouco; duas moléculas de água trocando um H⁺ (OH⁻ azul, H₃O⁺ rosa). A Aula 27 reaproveita a `<EscalaPH />` da 1ª série |

| `<Penetracao />`, `<Decaimento />`, `<CarbonoQuatorze />`, `<Fissao />`, `<Fusao />`, `<Distancia />` | 3ª série, Aulas 1, 2 e 4 a 7: alfa para no papel, beta no alumínio, gama atravessa o chumbo; emissão alfa (²³⁸U → ²³⁴Th) e beta (nêutron vira próton); C-14 nascendo no ar, entrando na árvore e sumindo do tronco morto (8 → 1 em 3 meias-vidas); fissão do U-235 com reação em cadeia; fusão D + T → He + n; raios em leque e dose no dobro da distância |
| `<MeiaVida inicial? titulo? />` | 3ª série, Aulas 3 e 4: 100 núcleos; cada "Passar uma meia-vida" sorteia 50% de decaimento para cada um; placar de tempo, meias-vidas, restam e esperado, gráfico de barras com a curva 100/2ⁿ tracejada. Isótopos: iodo-131, césio-137, carbono-14 (`inicial="carbono"`) |
| `<Encadeamento />`, `<TresFormulas />`, `<FechaCadeia />`, `<Amadurece />`, `<Benzeno />`, `<TorreDestilacao />`, `<Combustao />` | 3ª série, Aulas 8, 9, 10 (e 13), 12 e 14 a 16: carbono pegando 4 H e quatro C se encadeando; butano estrutural → condensada → de linhas; seis carbonos em fila se curvando até fechar o anel; eteno saindo da banana e amadurecendo o mamão; duplas de Kekulé trocando de lugar até o círculo da ressonância; torre de destilação com vapor subindo e as frações saindo pelos canos; chama azul (CO₂ e água) × amarela (fuligem e CO) |
| `<Hidrocarboneto n? tipo? ciclo? linhas? semCiclo? titulo? />` | 3ª série, Aulas 9, 11, 12 e 13: montador de hidrocarbonetos sem ramificação. O aluno escolhe carbonos (1 a 10), só simples / uma dupla / uma tripla, a posição da insaturação (numerada pela ponta mais perto, então vai até n/2), cadeia fechada (3 a 10, ciclano ou cicleno) e "só linhas". Mostra a estrutura (com os grupos CH₃, CH₂… ou em linhas), o nome IUPAC (but-2-eno, com o antigo 2-buteno entre parênteses), a fórmula molecular, a geral e a condensada. `semCiclo` esconde o botão de cadeia fechada |
| `<Grupos />`, `<PonteHidrogenio />`, `<Carbonila />`, `<Esterificacao />`, `<AminaLimao />` | 3ª série, Aulas 17, 18, 19, 21 e 22: a cauda CH₃CH₂– recebendo OH, CHO, COOH e NH₂, um por vez; duas moléculas de etanol e a ponte de hidrogênio tracejada; carbonila circulada na ponta (aldeído) e no meio (cetona); OH do ácido e H do álcool saindo como água e as metades virando éster; H⁺ do limão chegando à amina e o cheiro sumindo. As Aulas 20 e 23 não têm cena: a 20 é de leitura (ácidos, sabão) e a 23 usa o `<Revela>` |
| `<Eq tex="..." />`, `<M tex="..." />` | Físico-Química: equação em destaque (`Eq`) ou no meio da frase (`M`), em LaTeX. O KaTeX gera o HTML no build e as fontes saem do próprio site. Em atributo JSX a barra invertida fica como está (`tex="\Delta U = q + w"`). Vírgula decimal: `12{,}47`. Não use `·` dentro do `tex` (use `\cdot`). Equação longa estoura no celular: quebre em duas `<Eq>` |
| `<Joule />`, `<BombaBicicleta />`, `<BombaCalorimetrica />` | Físico-Química, Aulas 1 e 2: peso descendo e girando as pás na água isolada, termômetro subindo; êmbolo da bomba de bicicleta comprimindo o ar (25 → 135 °C, w > 0, q ≈ 0, ΔU > 0); amostra queimando no vaso de aço fechado dentro da água (volume fixo, q = ΔU) |
| `<Cafe />`, `<MaquinaTermica />`, `<Espalha />` | Físico-Química, Aula 3: café esfriando de 80 °C para 25 °C, com o vapor sumindo e ondas de calor saindo para a sala; máquina térmica com o calor q<sub>q</sub> saindo da fonte quente, o trabalho w (azul) e o calor q<sub>f</sub> indo para a fonte fria; gás preso na metade da caixa se espalhando quando a divisória sobe (flecha do tempo) |
| `<TrabalhoPV inicial? titulo? />` | Físico-Química, Aula 1: diagrama p–V de 1 mol de gás ideal de 10 L a 20 L a 298 K, com quatro caminhos (vácuo, 1 bar, isotérmico e adiabático reversíveis); a área azul sob a pressão externa é \|w\| e o placar mostra w, q, ΔU e T final |

Curiosidade é para aprofundar, não para conteúdo que cai na prova: a aula tem que funcionar sem abrir o cartão. Cada uma tem dois gatilhos — um onde o termo aparece (ex.: a linha da tabela) e um explícito numa caixa ("Abra a curiosidade…"). Resposta escondida dentro dela usa `<details><summary>Ver resposta</summary>…</details>`.

**Marca-texto nas palavras-chave:** `<mark>**Termo**</mark>` grifa em amarelo; `<mark class="verde|rosa|azul|laranja|roxo">` troca a cor. Amarelo vai no termo que está sendo definido. Dois conceitos que se opõem ganham duas cores e mantêm essas cores sempre que voltarem: dureza rosa × tenacidade azul e maleabilidade verde × ductilidade laranja (Aula 1); transformação física verde × química roxo e **absorve energia laranja × libera energia azul** (Aula 2 em diante — as mesmas cores das setas "aquecer" e "resfriar" da cena dos estados; volta na Aula 9, no salto do elétron); substância simples verde × composta laranja e **mistura homogênea azul × heterogênea rosa** (Aula 4; a Aula 7 usa o mesmo par para dividir as técnicas); eutética laranja × azeotrópica azul (Aula 5); insaturada azul × saturada verde (Aula 6); isótopos azul, isóbaros laranja e isótonos roxo (Aula 10); cátion verde × ânion rosa (Aula 11); período azul × grupo verde (Aulas 13 e 16); **metal azul, ametal verde, gás nobre roxo** (Aula 14 em diante, as mesmas cores da tabela interativa); alcalinos laranja, alcalinoterrosos azul, calcogênios verde, halogênios rosa e gases nobres roxo (Aula 15, iguais ao modo famílias da tabela); raio atômico laranja × energia de ionização azul (Aula 17); caráter metálico azul (Aula 18); **ligação iônica laranja, covalente verde, metálica azul** (Aula 19 em diante; na Aula 23, compostos iônicos, moleculares e metálicos com as mesmas cores — metal azul e ametal verde, como na Aula 14); reagentes rosa × produtos azul e coeficiente laranja × índice roxo (Aula 25); conservação das massas (Lavoisier) verde × proporções definidas (Proust) azul (Aula 26); **síntese verde × decomposição rosa, simples troca laranja × dupla troca azul** (Aulas 27 e 28); **ácido rosa, neutro verde, básico azul** (Aula 29 em diante, também nos óxidos ácidos, neutros e básicos da Aula 33 e na escala de pH); reagente limitante rosa × reagente em excesso azul (Aula 39). Na 2ª série: coeficiente laranja × índice roxo de novo (Aula 2); **soluto laranja × solvente azul** (Aula 4, que repete insaturada azul × saturada verde); concentração comum laranja × densidade roxo (Aula 5 — a concentração conta o soluto, laranja como ele); endotérmico/absorve laranja × exotérmico/libera azul, e ligação quebrada laranja × formada azul (Aulas 9 a 14, as mesmas setas do ΔH); reagente rosa × produto azul nos gráficos de velocidade (Aula 15); **energia de ativação roxo** e **catalisador verde** (Aulas 16 a 18, as mesmas cores do diagrama de energia; enzimas também verde); superfície de contato laranja (Aula 18, a cor das faces novas da cena); **oxidação e ânodo rosa × redução e cátodo verde** (Aulas 19 a 23 — as mesmas cores de ânion rosa × cátion verde da 1ª série: ânion vai ao ânodo, cátion vai ao cátodo; metal de sacrifício rosa, porque oxida); logística reversa verde (Aula 22); reagentes rosa × produtos azul na leitura do Kc e no gráfico do simulador de equilíbrio (Aula 25); endotérmico laranja × exotérmico azul e catalisador verde no princípio de Le Châtelier (Aula 26); ácida rosa × básica azul (Aula 27). Na 3ª série: **alfa laranja, beta azul, gama roxo** (Aulas 1 e 2, as mesmas cores da cena de penetração; prótons vermelhos e nêutrons cinza nos desenhos de núcleo); **fissão laranja × fusão azul** (Aulas 5 e 6); **cadeia aberta azul × fechada rosa** e **normal verde × ramificada laranja** (Aula 10); **alcano verde, alceno laranja, alcino roxo** (Aulas 11 e 12); aromático roxo (Aula 14); octanagem azul e craqueamento laranja (Aula 15); **combustão completa azul × incompleta laranja** (Aula 16, as cores das chamas da cena). **Funções orgânicas (Aulas 17 a 23):** álcool azul, enol roxo, fenol verde (Aula 18); aldeído laranja × cetona roxo (Aula 19); ácido carboxílico rosa (Aula 20); éster verde × éter azul (Aula 21); amina verde × amida roxo (Aula 22); na Aula 17 e na Aula 23 cada função mantém a cor da aula dela (álcool azul, aldeído laranja, ácido rosa, amina verde). Os textos das cenas usam essas mesmas cores. Não grifar frase inteira nem mais de um ou dois termos por caixa. Uma linha que **começa** com `<mark>` dentro de uma caixa vira bloco e o grifo ocupa a largura toda — comece a linha com texto.

**Títulos de seção** (`##` da aula) saem em lettering: letra de caneta com contorno de marca-texto, cor girando entre verde, roxo, azul e rosa. É automático, pelo CSS; não precisa marcar nada no MDX.

Em MDX, separe linhas dentro de uma caixa com linha em branco — uma quebra simples vira espaço. Tabelas largas vão dentro de `<div class="tw">` com linha em branco antes e depois.

## Cenas animadas

Cada cena tem duas partes:

1. **O desenho**, em `src/cenas/Nome.astro`, dentro de `<Cena nome="..." viewBox="..." rotulo="..." legenda="...">`. Todo elemento que se move leva `data-el="chave"`.
2. **O movimento**, em `src/scripts/cenas.ts`: uma função `nome(p, el)` no objeto `CENAS`, com `p` indo de 0 a 1. Ela posiciona os elementos por quadro, sem animação CSS.

Cada volta dura 3,4 s; cena com várias etapas pede mais (`<Cena duracao={8000}>`). A cena repete enquanto está na tela, então movimento contínuo (partículas, chuva) usa frequências inteiras de `p` para a volta emendar sem pulo. Rótulo escrito sobre desenho colorido leva a classe `halo`. Como a cena encolhe no celular (uns 320 px de largura), texto numa cena de `viewBox` com 600 de largura precisa de `font-size` 19 ou mais — abaixo disso fica ilegível.

Tamanho: a cena é uma ilustração no meio do texto, não um pôster. O desenho tem no máximo 220 px de altura e o cartão no máximo 460 px de largura (340 px quando o `viewBox` é mais alto que largo). Pedido do professor: não aumentar.

Coreografia que funciona em sala: o movimento acontece nos primeiros ~45% da volta e o resto é repouso no estado final — é esse estado que ensina. A cena começa parada no último quadro e toca sozinha quando entra na tela (exceto com `prefers-reduced-motion`).

Armadilhas:
- O traço segue o tema pelas classes `.ink`, `.inkf`, `.thin`. Uma classe com `fill: none` **vence** o atributo `fill` do SVG — elemento preenchido não pode usar `.ink`; use `.inkf`.
- `fill="var(--...)"` como atributo não funciona; use uma classe (ex.: `.paperfill`).
- Cores de material (água, cobre, chama, metal) são fixas e funcionam nos dois temas. Cor de traço e de papel vem de token.
- Ajuste o `viewBox` ao conteúdo, com folga — espaço morto em volta encolhe a cena na tela.
- `id` dentro do SVG precisa ser único na página (ex.: gradiente). Para o resto, use `data-el`.

## Identidade visual

O mascote (cientista de jaleco, óculos de proteção na cabeça) é do professor. Ficam em `public/mascote/`: `mascote.png` (corpo inteiro, fundo transparente) e `mascote-rosto.png` (recorte do rosto para as notas). Ele fica de pé sobre a linha de baixo da capa e fala sempre por balão; a imagem é decorativa (`alt=""`) e o texto do balão é o conteúdo. Ao trocar a imagem por uma versão maior, manter o fundo transparente e conferir o rabicho do balão apontando para a cabeça.

Tokens em `src/styles/caderno.css`: papel creme `#fffdf4` com pauta `#dfeaf5`, tinta `#16324f`, caneta `#1f6feb`, marca-texto `#ffe94a`. No tema escuro ("caderno à noite") só os tokens mudam. Fontes servidas pelo próprio site (Oswald nos títulos, Source Sans 3 no corpo, Caveat nas notas) — nenhuma requisição a terceiros além do YouTube e do Spotify, e só quando o aluno aperta o play.

## Conferir e publicar

```bash
npm ci            # primeira vez
npm run build     # precisa terminar sem erro
npm run preview   # serve em http://localhost:4321/quimica/
```

Antes de cada commit: abrir cada página alterada em largura de celular (390 px) e de computador, nos dois temas; confirmar que nada estoura a largura, que as cenas animam e que os quizzes corrigem. Um push em `main` dispara `.github/workflows/deploy.yml`, que gera e publica no Pages.

## Google Forms avaliativo

O site publica cada banco em `/quimica/questoes/<serie>/aula-NN.json`. O script `ferramentas/gerar-forms.gs` lê esse JSON (a cópia oferecida na página `/teste/` já traz o endereço certo em `SITE`) e cria o formulário em modo teste, com gabarito, pontuação e feedback. Ele roda na conta `@educador` do professor, em script.google.com — nunca daqui. Para outra aula, troca-se a constante `AULA` (formato `'1-serie/aula-02'`).

## Estado

- Fase 0 (testes num Chromebook de aluno): página em `/quimica/teste/`.
- Físico-Química (ensino superior): Tema 1 publicado, Aulas 1 (primeira lei) e 2 (termoquímica); Tema 2 (segunda lei) com a Aula 3 (segunda lei e entropia) publicada e as Aulas 4 e 5 em breve.
- Site organizado por série e trimestre, com o currículo inteiro das três séries mapeado em temas.
- A chamada "Agora vamos gamificar o conteúdo" (`src/components/Alquimista.astro`, com o símbolo do Alquimista redesenhado em SVG a partir da imagem do professor) aparece no fim da página inicial e no fim da área de Físico-Química. Leva (em outra aba) à plataforma de gamificação Alquimista, feita pelo professor em https://alquimista-blue.vercel.app/ (fora deste repositório). O site só aponta para ela: nenhum dado de aluno passa por aqui. Se a plataforma pedir login ou guardar dados de aluno, a regra 1 vale lá (conta institucional da SEDU), não aqui.
- 1ª série, 1º trimestre completo: Aulas 1 a 7 (Propriedades dos materiais e substâncias), 8 a 12 (Estrutura da matéria e modelos atômicos) e 13 a 18 (Tabela periódica) publicadas.
- 1ª série, 2º trimestre completo: Aulas 19 a 23 (Ligações químicas) e 24 a 28 (Transformações químicas) publicadas.
- 1ª série, 3º trimestre completo: Aulas 29 a 34 (Funções inorgânicas) e 35 a 39 (Cálculo estequiométrico) publicadas. A 1ª série está inteira. A Aula 39 aponta, na "próxima aula", para a Aula 1 da 2ª série.
- 2ª série, 1º trimestre completo (a numeração recomeça em cada série): Aulas 1 a 3 (Cálculo estequiométrico: retomada do mol e hidratos, equações e rendimento, siderurgia com pureza e reações em sequência) e 4 a 8 (Soluções: soluto e solvente, g/L e densidade, mol/L, título/ppm/ppb, preparo, incerteza e diluição).
- 2ª série, 2º trimestre completo: Aulas 9 a 14 (Termoquímica: endo e exotérmicos, entalpia e diagramas, energia de ligação, entalpia de formação, lei de Hess, combustão e combustíveis) e 15 a 18 (Cinética química: velocidade média e gráficos, teoria das colisões, temperatura e concentração, superfície de contato e catalisadores).
- 2ª série, 3º trimestre completo: Aulas 19 a 23 (Eletroquímica: oxidação e redução, pilha de Daniell, potencial e FEM com metal de sacrifício, pilhas e baterias com descarte e logística reversa, eletrólise com Faraday) e 24 a 27 (Equilíbrio químico: reações reversíveis e equilíbrio dinâmico, Kc e Q, princípio de Le Châtelier, equilíbrio da água e pH). A 2ª série está inteira. A Aula 27 aponta para Radioatividade (3ª série), ainda sem aulas planejadas.
- 3ª série, 1º trimestre completo: Aulas 1 a 7 (Radioatividade: alfa, beta e gama; leis de Soddy e Fajans e séries; meia-vida; datação por C-14; fissão e usinas; fusão e bombas; usos, riscos e acidentes). Gancho capixaba na Aula 1: a areia monazítica de Guarapari. A Aula 7 aponta para Estrutura dos compostos orgânicos (2º trimestre), ainda sem aulas planejadas. Questões: Fuvest 2023 q57, q71 e q72 com número conferido na prova V oficial e gabarito da base BLUEX (a lógica fecha); Fuvest 2018 q8 com número da prova V segundo o site Indagação; ENEM 2020 PPL q120 conferida em duas fontes (Plataforma Assaad, caderno azul, e material Me Salva); as Unicamp 2019 q51 e 2020 q55 estão com a numeração da base BLUEX, não conferida na prova oficial. A ENEM 2022 q97 (enriquecimento do urânio) já estava na Aula 10 da 1ª série e não foi repetida.
- 3ª série, 2º trimestre completo: Aulas 8 a 10 (Estrutura dos compostos orgânicos: o átomo de carbono, fórmulas, classificação das cadeias) e 11 a 16 (Hidrocarbonetos: alcanos e a regra dos nomes, alcenos e alcinos, ramificações e ciclos, aromáticos, petróleo e combustíveis, combustíveis e ambiente). Ganchos capixabas: o mamão do norte do ES (eteno, Aula 12), o petróleo e o gás do Parque das Baleias (Aula 15) e o GNV da Grande Vitória (Aula 11). A Aula 16 aponta para Funções orgânicas (3º trimestre), ainda sem aulas planejadas. Questões: ENEM 2018 q132 (abelhas), 2023 q133 (detergente, figura descrita), 2023 q118 (quadro transcrito), 2015 q77 (Kolbe, esquema transcrito; avaliativa), 2018 q124 (craqueamento), 2020 q97 (pré-sal) e 2010 q59 (ilhas de calor; avaliativa), conferidas na base do caderno azul e numa segunda base com outra numeração; o enunciado da 2015 q77 também no Descomplica e no Projeto Agatha. Fuvest 2022 q77 (naftaleno no solo; avaliativa) conferida na prova V oficial. As Aulas 8, 11, 12 e 14 fecham com desafios escritos por nós. A Aula 11 não tem cena animada: o montador `<Hidrocarboneto>` faz esse papel.
- 3ª série, 3º trimestre completo: Aulas 17 a 23 (Funções orgânicas: grupos funcionais; álcoois, enóis e fenóis; aldeídos e cetonas; ácidos carboxílicos; ésteres e éteres; aminas e amidas; várias funções numa molécula). A 3ª série está inteira; a Aula 23 não tem "próxima aula". Questões ENEM: 2014 q80 (fenol e acetona; enunciado resumido e equação descrita, conferir na prova oficial), 2023 q102 (hexan-3-ona), 2014 q58 (sabão), 2012 q58 (própolis, figura descrita), 2016 q76 (SN, avaliativa), 2012 q69 (aminas e limão, tabela transcrita) e 2026 q133 (vanilina, figura descrita), todas pelas bases do caderno azul (Plataforma Assaad, Descomplica e Projeto Agatha). As Aulas 17 e 21 (desafio do biodiesel) e 23 (capsaicina) fecham com desafios escritos por nós.
- 3º trimestre da 2ª série: as Aulas 22, 24 e 25 fecham com desafios escritos por nós (não havia questão de vestibular conferida sobre descarte, equilíbrio dinâmico e Kc que não dependesse de figura). A Unicamp 2018 da galvanoplastia (Aula 23, avaliativa) está com o número 60 da base BLUEX, que não pôde ser conferido na prova oficial. A Fuvest 2024 q21 (pH negativo) traz o diálogo da figura transcrito; a ENEM 2017 q95 entrou sem a figura da célula e a ENEM 2022 q113, sem a equação; o `fonte` registra cada caso. As Fuvest 2018 (q18, q46), 2019 (q38), 2023 (q80) e 2024 (q21) tiveram número e gabarito conferidos na prova V e no gabarito oficiais.
- A Aula 12 (entalpia de formação) e a Aula 15 (velocidade média) fecham com desafios escritos por nós. A questão ENEM 2019 PPL da Aula 11 (energia de ligação) teve enunciado, alternativas e gabarito conferidos em duas fontes, mas o número 131 do caderno azul só apareceu numa delas.
- Fuvest 2023, questão de Feynman (Aula 16): é a 56 da prova V; a base BLUEX lista como 71. A ENEM 2022 q107 (Aula 18, avaliativa) entrou sem o esquema da figura, que não pôde ser conferido; o `fonte` registra isso.
- A Aula 7 da 2ª série cita a gasolina com 32% de etanol (E32), medida temporária em vigor desde 1º/8/2026 por 180 dias, prorrogáveis. Quando o governo mudar o percentual, atualizar a aula e a cena `<TesteProveta />`, que mostra 16 mL em 50 = 32%.
- A questão do larvicida (ENEM 2019 PPL, Aula 8 da 2ª série) teve enunciado, alternativas e gabarito conferidos em fontes independentes, mas o número 123 do caderno azul só apareceu numa delas. Conferir na prova oficial quando der.
- A Aula 34 (Inorgânicos do dia a dia) não tem cena animada: é uma aula de leitura de rótulos, riscos e descarte, com tabelas e cartões.
- Numeração da Fuvest: a mesma questão muda de número conforme a prova (V, K, Q, X, Z), e a base BLUEX não usa sempre a prova V. Antes de citar, confira o número na prova oficial ou no gabarito comentado e registre a letra da prova no `fonte`.
- As Aulas 19 (SF₆, octeto expandido) e 21 (acetileno, ligação tripla) fecham com desafios escritos por nós: as questões conferidas sobre octeto já tinham sido usadas (ENEM 2019 q108, XeF₂, está na Aula 12).
- Questões de vestibular já usadas (não repetir sem querer): `grep -rh '"fonte"' src/data/questoes/ | sort`.
- A Aula 5 (eutéticas e azeotrópicas) fecha com um desafio escrito por nós: não se achou questão de vestibular sobre o tema conferida em duas fontes.
