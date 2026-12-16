import calendario from "../data/calendario.json";
import produtos from "../data/produtos.json";
import guiaVacinas from "../data/guia_vacinas.json";

export const produtosCatalogo = produtos;

export const TEXTOS_GUIA = {
  Hexavalente: ["DTPa-VIP-Hib-HB", "Difteria, tétano, coqueluche, poliomielite, Haemophilus influenzae b e hepatite B", "Indicada para: Criança."],
  "dTpa-VIP": ["dTpa-VIP", "Difteria, tétano, coqueluche e poliomielite", "Indicada para: Criança (reforço) e também adolescentes e adultos, conforme bula."],
  "Tetraviral (SCRV)": ["Tetraviral (SCRV)", "Sarampo, caxumba, rubéola e varicela", "Indicada para: Criança: 1ª dose aos 12 meses (opcional, no lugar de SCR + varicela separadas) e 2ª dose a partir dos 15 meses (preferencial)."],
  "Pneumocócica conjugada": ["Pneumocócica conjugada", "Doenças pneumocócicas", "Indicada para: crianças conforme o calendário; adultos a partir dos 50 anos (rotina) e adultos menores de 50 com comorbidade de risco; gestantes com risco de doença pneumocócica invasiva."],
  Dengue: ["Dengue", "Dengue (4 sorotipos)", "Qdenga®: 2 doses (0-3 meses), licenciada dos 4 aos 60 anos. Contraindicada para imunodeprimidos, gestantes e lactantes."],
  "Tríplice viral": ["Tríplice viral", "Sarampo, caxumba e rubéola", "Para suscetíveis acima de 1 ano: 2 doses, com intervalo mínimo de 1 mês, conforme histórico. A partir dos 60 anos, não é de rotina; pode ser considerada em situações de risco, a critério médico. Contraindicada durante a gestação e em imunodeprimidos."],
  "Nirsevimabe (VSR)": calendario.privada.crianca[0][1].find((item)=>item[0]==="Nirsevimabe (VSR)"),
  VSR: ["VSR", "Vírus sincicial respiratório", "Indicada para: adultos a partir dos 18 anos com fatores de risco e idosos (a partir dos 60 anos com risco de forma grave; rotina a partir dos 70 anos). Não é indicada abaixo de 18 anos."],
};
export const TERMOS_GUIA = { "Tríplice viral": ["SCR"] };
export const MARCAS_GUIA = { "Pneumocócica conjugada": "Prevenar 20® (Pfizer) e Vaxneuvance® (MSD)" };
export const DIFERENCIAIS_GUIA = { "Pneumocócica conjugada": "Cobre 15 ou 20 tipos" };
export const BENEFICIOS_GUIA = {
  "Pneumocócica conjugada": "Protege contra doenças causadas por pneumococo, como pneumonia e meningite.",
};

function criarIndice() {
  const mapa = {};
  const guias = Object.fromEntries(guiaVacinas.map((vacina) => [vacina.nome, vacina]));
  const adicionar = (vacina, grupo) => {
    if (vacina[0] === "DTPa + VIP") return;
    const item = mapa[vacina[0]] ??= { p: vacina[1], d: new Set(), g: new Set() };
    item.d.add(vacina[1]);
    if(!(grupo==="Gestante"&&/^(Normalmente contraindicada|Contraindicada)/.test(vacina[2])))item.g.add(grupo);
  };

  calendario.privada.crianca.forEach((bloco) => bloco[1].forEach((vacina) => adicionar(vacina, "Criança")));
  Object.entries(calendario.privada.grupos).forEach(([grupo, itens]) => itens.forEach((vacina) => adicionar(vacina, grupo)));
  produtos.EX.forEach((vacina) => adicionar(vacina, "Viajantes"));
  for (const vacina of guiaVacinas) {
    mapa[vacina.nome] ??= { p: vacina.indicacoes.join("; ") || vacina.nome, d: new Set(), g: new Set() };
  }

  return { mapa, guias };
}

export const indiceGuiaPublico = criarIndice();

// Blocos adicionais do calendário (como a fonte do VSR) também aparecem no card do Guia.
const extrasDoCalendario = (nome) =>
  Object.values(calendario.privada.grupos).flat().find((vacina) => vacina[0] === nome && vacina[3]?.length)?.[3];

export function criarModeloCardGuia(nome, vacina = indiceGuiaPublico.guias[nome]) {
  const item = indiceGuiaPublico.mapa[nome] ?? { p: vacina?.indicacoes?.join("; ") || nome, d: new Set(), g: new Set() };
  const produto = produtos.CN[nome];
  const publicos = [...item.g].filter((grupo) =>
    grupo !== "Gestante" || !["Herpes-zóster recombinante", "Meningocócica B"].includes(nome)
  );
  const texto = vacina
    ? [
      nome,
      vacina.indicacoes.join("; ") || TEXTOS_GUIA[nome]?.[1] || item.p,
      vacina.esquema_doses.length
        ? `Esquema: ${vacina.esquema_doses.join("; ")}`
        : TEXTOS_GUIA[nome]?.[2] || (publicos.length ? `Indicada para: ${publicos.join(", ")}.` : "Confira as indicações detalhadas."),
    ]
    : TEXTOS_GUIA[nome] || [nome, item.p, publicos.length ? `Indicada para: ${publicos.join(", ")}.` : "Confira as indicações detalhadas."];

  return {
    v: texto,
    privado: true,
    grupo: "padrao",
    produtoKey: nome,
    dadosGuia: vacina,
    extras: vacina?.extras?.length ? undefined : extrasDoCalendario(nome),
    marcas: vacina?.nome_comercial || MARCAS_GUIA[nome] || produto?.marcas,
    diferencial_sus: vacina?.diferenciais_clinicos?.join("; ") || DIFERENCIAIS_GUIA[nome] || produto?.diferencial_sus,
    beneficio: vacina?.beneficio || BENEFICIOS_GUIA[nome] || produto?.beneficio,
  };
}
