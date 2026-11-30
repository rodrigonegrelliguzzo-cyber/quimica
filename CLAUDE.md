# Caderno de Química — instruções para o Claude

Site de aulas de Química do Ensino Médio do Prof. Dr. Rodrigo Guzzo, professor da rede estadual do Espírito Santo. Cada aula é um roteiro em MDX com animações em SVG, exercícios que corrigem na hora e questões de vestibular. Publicado no GitHub Pages em `https://rodrigonegrelliguzzo-cyber.github.io/quimica/`. Nome de repositório no GitHub não aceita acento ("química" vira `qu-mica`). O caminho segue o nome do repositório: se ele for renomeado, `astro.config.mjs` acompanha sozinho no deploy.

O plano completo do projeto (arquitetura, fases, riscos) está no documento "Plano da Sala de Aula Virtual", no projeto "Professor de Química" do Claude.

## Regras que não se quebram

1. **Nenhum dado de aluno entra neste repositório.** Ele é público. Nome, e-mail, matrícula, nota, resposta, foto — nada. Dado de aluno vive só no Google institucional da SEDU (Sala de Aula e Forms), sob a conta `@educador.edu.es.gov.br` do professor. O site não tem login, não tem formulário que envie dados, não tem banco de dados.
2. **Questão de vestibular nunca é inventada.** Antes de usar uma questão como ENEM ou vestibular: achar na web, confirmar enunciado, alternativas e gabarito em pelo menos duas fontes independentes, conferir se a lógica fecha, e registrar prova, ano, edição (regular ou PPL), caderno e número no campo `fonte`. Questão escrita por nós não leva `fonte`.
3. **Sem propriedade intelectual de terceiros.** Nada de personagens de desenho, memes, logos, páginas escaneadas de livros. As animações são desenhadas aqui. O livro de referência (*O Grande Livro de Química do Manual do Mundo*) inspira os princípios didáticos, não o layout nem as ilustrações.
4. **Código de habilidade só depois de conferido** nas Orientações Curriculares de Química da SEDU-ES. Nunca citar de memória.
5. **Revisar antes de publicar.** Todo push para `main` vai ao ar. Rode o build e a conferência (abaixo) antes de cada commit.

## Estrutura

```
src/
  content/aulas/<serie>/unidade-<n>/aula-NN.mdx   uma aula = um arquivo
  cenas/                                          animações SVG (um componente por cena)
  components/                                     Caixa, Nota, Mohs, Cena, Quiz, Verificacao, Video
  data/questoes/aula-NN.json                      banco de questões da aula
  data/curso.ts                                   mapa do curso (aulas planejadas)
  scripts/cenas.ts                                motor das animações (render de cada cena)
  styles/caderno.css                              identidade visual (tokens, caixas, cenas)
  pages/                                          mapa do curso, rota das aulas, teste da Fase 0, JSON das questões
ferramentas/gerar-forms.gs                        Apps Script que cria o Google Forms avaliativo
```

## Como uma aula é feita

1. **Currículo.** Ler a página inteira da habilidade nas Orientações Curriculares: objetos de conhecimento, expectativas de aprendizagem, temas integradores, práticas dos Cadernos Metodológicos. Listar o que a aula precisa cobrir.
2. **Roteiro.** Criar `src/content/aulas/<serie>/unidade-<n>/aula-NN.mdx` com o frontmatter completo (o schema está em `src/content.config.ts`). Uma habilidade costuma render de 4 a 8 aulas de 50 minutos — não espremer.
3. **Mapa.** Conferir se a aula está em `src/data/curso.ts`. A aula aparece como "Disponível" no mapa quando o `.mdx` existe com a mesma série, unidade e número.
4. **Questões.** Criar `src/data/questoes/aula-NN.json`. Marcar `uso`: `pratica` aparece no site, `avaliativa` vai para o Google Forms. As avaliativas devem incluir questões que **não** aparecem resolvidas no site.
5. **Cenas.** Reaproveitar as existentes ou criar novas (ver abaixo).
6. **Conferir e publicar.**

### Estrutura de uma aula de 50 minutos

capa (gancho no frontmatter) → o que você vai conseguir fazer → gancho provocativo → conceitos em blocos de 8–10 min, com uma caixa de prática entre eles → mapa/resumo → voltando ao começo (responde o gancho) → verifique seus conhecimentos → questão de vestibular → próxima aula (no frontmatter).

O gancho de abertura sempre é respondido no fechamento. Usar exemplos capixabas quando couber: rochas ornamentais, granito, café, moqueca. O ES é o maior produtor de rochas ornamentais do Brasil.

Regra de escrita: um conceito por bloco, frases curtas, termo técnico em **negrito** na primeira vez. O humor vem do texto e das analogias.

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
| `<Quiz aula="aula-01" id="..." rotulo="...">` | múltipla escolha que corrige na hora |
| `<Verificacao aula="aula-01" />` | lista as questões abertas de prática, com resposta escondida |
| `<Video id="link ou id do YouTube" titulo="..." />` | vídeo não listado, via youtube-nocookie, só carrega ao clicar |
| `<Mohs />` | escala de dureza |
| `<Curiosidade id="..." titulo="...">` | cartão que abre por cima da aula (fecha no botão, no Esc ou clicando fora); o conteúdo é MDX livre |
| `<VerCuriosidade id="...">palavra</VerCuriosidade>` | abre a curiosidade de mesmo `id`; funciona no texto e dentro de tabela, com lampadinha |
| `<Elemento z={74} simbolo="W" nome="Tungstênio">` | quadradinho da tabela periódica com uma lista de dados ao lado |
| `<Densidade />`, `<Tenacidade />`, `<LaminaFio />`, `<Solubilidade />`, `<Condutividade />`, `<Lampada />` | cenas animadas (`Lampada`: filamento de ferro × tungstênio) |

Curiosidade é para aprofundar, não para conteúdo que cai na prova: a aula tem que funcionar sem abrir o cartão. Cada uma tem dois gatilhos — um onde o termo aparece (ex.: a linha da tabela) e um explícito numa caixa ("Abra a curiosidade…"). Resposta escondida dentro dela usa `<details><summary>Ver resposta</summary>…</details>`.

**Marca-texto nas palavras-chave:** `<mark>**Termo**</mark>` grifa em amarelo; `<mark class="verde|rosa|azul|laranja|roxo">` troca a cor. Amarelo vai no termo que está sendo definido. Dois conceitos que se opõem ganham duas cores (na Aula 1: dureza rosa × tenacidade azul, maleabilidade verde × ductilidade laranja) e mantêm essas cores sempre que voltarem. Não grifar frase inteira nem mais de um ou dois termos por caixa. Uma linha que **começa** com `<mark>` dentro de uma caixa vira bloco e o grifo ocupa a largura toda — comece a linha com texto.

**Títulos de seção** (`##` da aula) saem em lettering: letra de caneta com contorno de marca-texto, cor girando entre verde, roxo, azul e rosa. É automático, pelo CSS; não precisa marcar nada no MDX.

Em MDX, separe linhas dentro de uma caixa com linha em branco — uma quebra simples vira espaço. Tabelas largas vão dentro de `<div class="tw">` com linha em branco antes e depois.

## Cenas animadas

Cada cena tem duas partes:

1. **O desenho**, em `src/cenas/Nome.astro`, dentro de `<Cena nome="..." viewBox="..." rotulo="..." legenda="...">`. Todo elemento que se move leva `data-el="chave"`.
2. **O movimento**, em `src/scripts/cenas.ts`: uma função `nome(p, el)` no objeto `CENAS`, com `p` indo de 0 a 1. Ela posiciona os elementos por quadro, sem animação CSS.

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

Tokens em `src/styles/caderno.css`: papel creme `#fffdf4` com pauta `#dfeaf5`, tinta `#16324f`, caneta `#1f6feb`, marca-texto `#ffe94a`. No tema escuro ("caderno à noite") só os tokens mudam. Fontes servidas pelo próprio site (Oswald nos títulos, Source Sans 3 no corpo, Caveat nas notas) — nenhuma requisição a terceiros além do YouTube, e só quando o aluno aperta o play.

## Conferir e publicar

```bash
npm ci            # primeira vez
npm run build     # precisa terminar sem erro
npm run preview   # serve em http://localhost:4321/quimica/
```

Antes de cada commit: abrir cada página alterada em largura de celular (390 px) e de computador, nos dois temas; confirmar que nada estoura a largura, que as cenas animam e que os quizzes corrigem. Um push em `main` dispara `.github/workflows/deploy.yml`, que gera e publica no Pages.

## Google Forms avaliativo

O site publica cada banco em `/quimica/questoes/aula-NN.json`. O script `ferramentas/gerar-forms.gs` lê esse JSON (a cópia oferecida na página `/teste/` já traz o endereço certo em `SITE`) e cria o formulário em modo teste, com gabarito, pontuação e feedback. Ele roda na conta `@educador` do professor, em script.google.com — nunca daqui. Para outra aula, troca-se a constante `AULA`.

## Estado

- Fase 0 (testes num Chromebook de aluno): página em `/quimica/teste/`.
- Aula 1 da Unidade 1 da 1ª série publicada. Aulas 2 a 7 planejadas em `src/data/curso.ts`.
