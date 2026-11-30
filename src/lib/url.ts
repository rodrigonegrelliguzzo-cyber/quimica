// Monta links respeitando o `base` do site (ex.: /qu-mica).
const base = import.meta.env.BASE_URL.replace(/\/$/, '');
export const url = (caminho = '') => `${base}/${caminho.replace(/^\//, '')}`;
