# Gera src/data/elementos.json, os dados da <TabelaPeriodica>.
# Fonte das propriedades: periodic_table.json da biblioteca pymatgen (Materials Project), que vem
# dentro do pacote pymatgen-core. Para obter o arquivo:
#   pip download pymatgen-core --no-deps --only-binary=:all: -d whl
#   python3 -c "import zipfile,glob,gzip; z=zipfile.ZipFile(glob.glob('whl/pymatgen_core*.whl')[0]); open('periodic_table.json','wb').write(gzip.decompress(z.read('pymatgen/core/periodic_table.json.gz')))"
# Uso (da raiz do repositório): python3 ferramentas/gerar-elementos.py periodic_table.json
# Nomes em português conforme a tabela da SBQ; classificação sem semimetais (SBQ, desde 2001).
import sys
import json, re
from decimal import Decimal, ROUND_HALF_UP
d = json.load(open(sys.argv[1] if len(sys.argv) > 1 else 'periodic_table.json'))
nomes = """H hidrogênio|He hélio|Li lítio|Be berílio|B boro|C carbono|N nitrogênio|O oxigênio|F flúor|Ne neônio|
Na sódio|Mg magnésio|Al alumínio|Si silício|P fósforo|S enxofre|Cl cloro|Ar argônio|K potássio|Ca cálcio|
Sc escândio|Ti titânio|V vanádio|Cr crômio|Mn manganês|Fe ferro|Co cobalto|Ni níquel|Cu cobre|Zn zinco|
Ga gálio|Ge germânio|As arsênio|Se selênio|Br bromo|Kr kriptônio|Rb rubídio|Sr estrôncio|Y ítrio|Zr zircônio|
Nb nióbio|Mo molibdênio|Tc tecnécio|Ru rutênio|Rh ródio|Pd paládio|Ag prata|Cd cádmio|In índio|Sn estanho|
Sb antimônio|Te telúrio|I iodo|Xe xenônio|Cs césio|Ba bário|La lantânio|Ce cério|Pr praseodímio|Nd neodímio|
Pm promécio|Sm samário|Eu európio|Gd gadolínio|Tb térbio|Dy disprósio|Ho hólmio|Er érbio|Tm túlio|Yb itérbio|
Lu lutécio|Hf háfnio|Ta tântalo|W tungstênio|Re rênio|Os ósmio|Ir irídio|Pt platina|Au ouro|Hg mercúrio|
Tl tálio|Pb chumbo|Bi bismuto|Po polônio|At astato|Rn radônio|Fr frâncio|Ra rádio|Ac actínio|Th tório|
Pa protactínio|U urânio|Np neptúnio|Pu plutônio|Am amerício|Cm cúrio|Bk berkélio|Cf califórnio|Es einstênio|Fm férmio|
Md mendelévio|No nobélio|Lr laurêncio|Rf rutherfórdio|Db dúbnio|Sg seabórgio|Bh bóhrio|Hs hássio|Mt meitnério|Ds darmstádtio|
Rg roentgênio|Cn copernício|Nh nihônio|Fl fleróvio|Mc moscóvio|Lv livermório|Ts tennesso|Og oganessônio"""
pares = [x.strip().split(' ', 1) for x in nomes.replace('\n', '').split('|')]
assert len(pares) == 118, len(pares)
simbolos = {x.strip().split(' ', 1)[0] for x in nomes.replace('\n', '').split('|')}
por_z = {}
for s, e in d.items():
    if s in simbolos and isinstance(e, dict) and e.get('Atomic no'):
        por_z[e['Atomic no']] = (s, e)

LIMITES = [2, 10, 18, 36, 54, 86, 118]
def periodo(z):
    return next(i + 1 for i, l in enumerate(LIMITES) if z <= l)

def grupo(z):
    p = periodo(z)
    ini = [0, 2, 10, 18, 36, 54, 86][p - 1]
    k = z - ini  # posição no período
    if p == 1: return 1 if z == 1 else 18
    if p in (2, 3): return k if k <= 2 else k + 10
    if p in (4, 5): return k
    # períodos 6 e 7: k 1-2 grupos 1-2; 3..17 série f (La..Lu / Ac..Lr); depois grupos 4..18
    if k <= 2: return k
    if k <= 17: return None
    return k - 14

def bloco(z):
    g = grupo(z)
    if g is None: return 'f'
    if z == 2: return 's'
    if g <= 2: return 's'
    if g <= 12: return 'd'
    return 'p'

AMETAIS = {'B','C','N','O','F','Si','P','S','Cl','As','Se','Br','Te','I','At'}
NOBRES = {'He','Ne','Ar','Kr','Xe','Rn'}
def classe(z, s):
    if z >= 104: return 'sintetico'
    if s == 'H': return 'hidrogenio'
    if s in NOBRES: return 'nobre'
    if s in AMETAIS: return 'ametal'
    return 'metal'

FAM = {1: 'Metais alcalinos', 2: 'Metais alcalinoterrosos', 13: 'Família do boro', 14: 'Família do carbono',
       15: 'Família do nitrogênio', 16: 'Calcogênios', 17: 'Halogênios', 18: 'Gases nobres'}
def familia(z, s):
    g = grupo(z)
    if s == 'H': return 'Hidrogênio (fica no grupo 1, mas não é metal alcalino)'
    if g is None: return 'Lantanídeos (transição interna)' if z <= 71 else 'Actinídeos (transição interna)'
    if 3 <= g <= 12: return 'Metais de transição'
    return FAM[g]

ORDEM = ['1s','2s','2p','3s','3p','4s','3d','4p','5s','4d','5p','6s','4f','5d','6p','7s','5f','6d','7p']
NUC = {'He': '1s2', 'Ne': '1s2.2s2.2p6', 'Ar': '1s2.2s2.2p6.3s2.3p6'}
def expande(cfg):
    m = re.match(r'\[(\w+)\]\.?(.*)', cfg)
    if not m: return cfg.split('.')
    base = m.group(1)
    base_cfg = por_z_sym[base]['Electronic structure']['0'] if isinstance(por_z_sym[base]['Electronic structure'], dict) else por_z_sym[base]['Electronic structure']
    return expande(base_cfg) + [x for x in m.group(2).split('.') if x]
por_z_sym = {s: e for s, e in d.items() if isinstance(e, dict)}

ESTAVEIS = set(range(1, 84)) - {43, 61}
SUP = str.maketrans('0123456789', '⁰¹²³⁴⁵⁶⁷⁸⁹')
saida = []
for z in range(1, 119):
    s, e = por_z[z]
    assert s == pares[z - 1][0], (z, s, pares[z - 1])
    es = e.get('Electronic structure')
    cfg = es.get('0') if isinstance(es, dict) else es
    sub = expande(cfg) if cfg else []
    sub = [x for x in sub if x]
    cont = {}
    for x in sub:
        mm = re.match(r'(\d[spdf])(\d+)', x)
        if mm: cont[mm.group(1)] = cont.get(mm.group(1), 0) + int(mm.group(2))
    ordenado = [k for k in ORDEM if k in cont]
    config = ' '.join(f'{k}{str(cont[k]).translate(SUP)}' for k in ordenado)
    camadas = [0] * 7
    for k, n in cont.items(): camadas[int(k[0]) - 1] += n
    while camadas and camadas[-1] == 0: camadas.pop()
    assert not cont or sum(camadas) == z, (s, cont)
    ie = e.get('Ionization energies') or []
    x = e.get('X')
    rc = e.get('Atomic radius calculated')
    massa = e.get('Atomic mass')
    saida.append({
        'z': z, 's': s, 'nome': pares[z - 1][1], 'periodo': periodo(z), 'grupo': grupo(z), 'bloco': bloco(z),
        'classe': classe(z, s), 'familia': familia(z, s),
        'massa': float(Decimal(str(massa)).quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)) if (massa and z in ESTAVEIS) or z in (90, 91, 92) else None,
        'config': config if z <= 103 else None, 'camadas': camadas if z <= 103 else None,
        'en': round(float(x), 2) if isinstance(x, (int, float)) and x == x else None,
        'ei': round(float(ie[0]) * 96.485) if ie and ie[0] and z <= 103 else None,
        'raio': round(float(rc) * 100) if isinstance(rc, (int, float)) else None,
    })
json.dump(saida, open('src/data/elementos.json', 'w'), ensure_ascii=False, indent=0)
print(len(saida))
for z in (1, 2, 11, 19, 26, 29, 24, 57, 71, 89, 92, 103, 104, 118):
    print(saida[z - 1])
