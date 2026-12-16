const ROTULOS_CARD = {
  BCG: ["BCG", "Tuberculose grave"],
  "Hepatite B": ["Hepatite B", "Hepatite B"],
  "Nirsevimabe (VSR)": ["Anticorpo VSR (nirsevimabe)", "Bronquiolite no bebê"],
  Hexavalente: ["Hexavalente (6 em 1)", "6 doenças da infância"],
  "DTPa-VIP-Hib-HB": ["Hexavalente (6 em 1)", "6 doenças da infância"],
  "Pneumocócica conjugada": ["Pneumocócica 20", "Pneumonia, otite e sinusite"],
  "Rotavírus": ["Rotavírus", "Gastroenterite (Diarreia e vômitos intensos)"],
  "Rotavírus (VORH)": ["Rotavírus", "Gastroenterite (Diarreia e vômitos intensos)"],
  "Meningocócica B": ["Meningocócica B", "Meningite tipo B"],
  "Meningocócica ACWY": ["Meningocócica ACWY", "Meningite tipos A, C, W e Y"],
  Influenza: ["Gripe (Influenza)", "Gripe"],
  "Covid-19": ["Covid-19", "Covid-19"],
  "Febre amarela": ["Febre amarela", "Febre amarela"],
  "Tríplice viral": ["Tríplice viral", "Sarampo, caxumba e rubéola"],
  Varicela: ["Varicela", "Catapora"],
  "Tetraviral (SCRV)": ["Tetraviral", "Sarampo, caxumba, rubéola e catapora"],
  "Hepatite A": ["Hepatite A", "Hepatite A"],
  "DTPa + VIP": ["DTPa + VIP", "Difteria, tétano, coqueluche e poliomielite"],
  "dTpa-VIP": ["dTpa-VIP (reforço)", "Difteria, tétano, coqueluche e poliomielite"],
  dTpa: ["dTpa (reforço)", "Difteria, tétano e coqueluche"],
  Dengue: ["Dengue", "Dengue"],
  "Dengue (4 sorotipos)": ["Dengue", "Dengue"],
  HPV: ["HPV 9", "HPV (cânceres e verrugas)"],
  HPV9: ["HPV 9", "HPV (cânceres e verrugas)"],
  "Hepatites A e B": ["Hepatites A e B", "Hepatites A e B"],
  "Herpes-zóster": ["Herpes-zóster", "Cobreiro"],
  "Herpes-zóster recombinante": ["Herpes-zóster", "Cobreiro"],
  VSR: ["VSR (adulto e idoso)", "Infecção respiratória por VSR"],
  "VSR (materna)": ["VSR (gestante)", "Bronquiolite no bebê"],
  "VSR (gestante)": ["VSR (gestante)", "Bronquiolite no bebê"],
  "Febre tifoide": ["Febre tifoide", "Febre tifoide (viagem)"],
};

const DESCRICOES_BUSCA = {
  "Covid-19": "Prevenção das formas graves",
  "Nirsevimabe (VSR)": "Anticorpo do bebê",
  VSR: "Adultos e idosos",
  "VSR (materna)": "Gestantes",
};

const normalizarDescricao = (texto) =>
  texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();

export function rotularCard(nome, vacina) {
  const rotulos = ROTULOS_CARD[nome];
  return rotulos ? [rotulos[0], rotulos[1], ...vacina.slice(2)] : vacina;
}

export function descricaoBusca(nome, guia, modelo) {
  if (DESCRICOES_BUSCA[nome]) return DESCRICOES_BUSCA[nome];
  const indicacoes = Array.isArray(guia?.indicacoes) ? guia.indicacoes.join("; ") : "";
  const descricao = indicacoes || modelo.v[1] || rotularCard(nome, modelo.v)[1] || `Proteção contra ${nome}`;
  return normalizarDescricao(descricao) === normalizarDescricao(nome)
    ? `Proteção contra ${nome}`
    : descricao;
}
