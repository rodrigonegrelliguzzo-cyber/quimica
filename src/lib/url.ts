// Monta links respeitando o `base` do site (ex.: /quimica).
const base = import.meta.env.BASE_URL.replace(/\/$/, '');
export const url = (caminho = '') => `${base}/${caminho.replace(/^\//, '')}`;
