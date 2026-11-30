// Publica o banco de questões de cada aula como JSON, em /<repositorio>/questoes/<serie>/aula-NN.json.
// O script do Google Forms (ferramentas/gerar-forms.gs) lê daqui.
import type { APIRoute, GetStaticPaths } from 'astro';
import { bancos, textoPuro, type Banco } from '../../../lib/questoes';

export const getStaticPaths: GetStaticPaths = () =>
  bancos().map((b) => {
    const [serie, aula] = b.aula.split('/');
    return { params: { serie, aula }, props: { banco: b } };
  });

export const GET: APIRoute = ({ props }) => {
  const b = props.banco as Banco;
  const saida = {
    ...b,
    questoes: b.questoes.map((q) => ({ ...q, enunciadoTexto: textoPuro(q.enunciado) })),
  };
  return new Response(JSON.stringify(saida, null, 2), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
