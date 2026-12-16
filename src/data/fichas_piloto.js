/**
 * Estrutura versionada das fichas piloto da Rodada G.
 * `origem` registra a fonte auditavel de cada bloco exibido.
 * @typedef {{produto:string,fabricante:string,idade_licenciada:string,via:string,esquema:Array<string>,contraindicacoes:Array<string>,triagem:Array<string>,coadministracao:Array<string>,reacoes_conduta:Array<string>,conservacao_preparo:Array<string>,excipientes_triagem:Array<string>,sbim:Array<string>,fonte:{tipo:string,data_aprovacao:string,arquivo:string,url_origem:string,data_revisao:string,pdf_pendente?:boolean},origem:Object<string,string>,pdf_pendente?:boolean}} MarcaFicha
 */

const origemBula = "Bula do profissional de saúde";
const revisao = "2026-12-16";

export const FICHAS_PILOTO = {
  "Meningocócica ACWY": {
    card: "Meningocócica ACWY",
    selo: "⚠ muda por marca",
    comparativo:
      "A marca muda o esquema. Começando aos 7–11 meses: Nimenrix® 1 dose + reforço aos 12 meses; Menveo® 2 doses. Aos 12–23 meses: Nimenrix® dose única; Menveo® 2 doses. A partir de 2 anos: dose única nas duas.",
    marcas: [
      {
        produto: "Menveo®",
        fabricante: "GSK",
        idade_licenciada: "A partir de 2 meses; sem teto declarado (sem estudos acima de 65 anos).",
        via: "Somente IM. Coxa anterolateral no lactente; deltoide após o lactente. Nunca IV, SC ou intradérmica.",
        esquema: [
          "2–6 meses: 4 doses (3 doses com intervalo ≥2 meses + 4ª aos 12–16 meses) ou 3 doses (2 doses + 3ª no 2º ano).",
          "2–6 meses com risco de sorogrupo A ou condição de risco: 4 doses.",
          "7–23 meses não vacinado: 2 doses com intervalo ≥2 meses, com a 2ª no 2º ano.",
          "A partir de 2 anos: dose única.",
        ],
        contraindicacoes: ["Hipersensibilidade à substância ativa ou a qualquer excipiente, incluindo toxoide diftérico (CRM197).", "Reação com risco de vida após vacina com componentes semelhantes."],
        triagem: ["Doença febril aguda adia; infecção não grave não contraindica.", "Trombocitopenia/anticoagulante: não avaliada nesta bula — avaliar risco-benefício antes da IM.", "Alergia a toxoide diftérico/CRM197.", "Deficiência de complemento, asplenia ou inibidor do complemento terminal (ex.: eculizumabe): o risco aumentado persiste mesmo após vacinar — avaliação médica.", "Declínio de títulos anti-A: considerar reforço se houver risco de sorogrupo A e dose há ~1 ano."],
        coadministracao: ["Menveo® 1 mês depois de dTpa reduziu resposta ao W-135; relevância clínica desconhecida."],
        reacoes_conduta: ["Em crianças de 2–23 meses: sensibilidade no local, irritabilidade e cansaço entre as mais comuns; maior taxa após a 1ª dose."],
        conservacao_preparo: ["Apresentação em estoque: conferir se é solução injetável pronta 0,5 mL (aspirar 0,5 mL e trocar agulha).", "Existe apresentação pó liofilizado + diluente."],
        excipientes_triagem: ["Excipientes da solução: cloreto de sódio, fosfatos e água para injetáveis.", "Látex: a bula silencia — CONFERIR NA BULA."],
        sbim: ["Rotina 3-5-12 meses + reforço 5–6 anos e adolescente (SBIm)."],
        fonte: { tipo: origemBula, data_aprovacao: "CONFERIR NA BULA", arquivo: "/bulas/menveo-gsk.pdf", url_origem: "https://br.gsk.com/media/7948/menveo-solu%C3%A7%C3%A3o-injet%C3%A1vel.pdf", data_revisao: revisao },
        origem: { idade_licenciada: "bula", via: "bula", esquema: "bula", contraindicacoes: "bula", triagem: "bula", coadministracao: "bula", reacoes_conduta: "bula", conservacao_preparo: "bula", excipientes_triagem: "bula", sbim: "SBIm" },
      },
      {
        produto: "Nimenrix®",
        fabricante: "Pfizer",
        idade_licenciada: "A partir de 6 semanas; sem teto declarado.",
        via: "Somente IM. Coxa anterolateral no lactente; coxa ou deltoide a partir de 1 ano. Não IV, intradérmica ou SC.",
        esquema: ["6 semanas–<6 meses: 2 doses com intervalo de 2 meses + reforço aos 12 meses.", "6–<12 meses: 1 dose + reforço aos 12 meses, com ≥2 meses após a primária.", "A partir de 12 meses: dose única; reforço não rotineiro."],
        contraindicacoes: ["Hipersensibilidade à substância ativa ou a qualquer excipiente."],
        triagem: ["Doença febril aguda adia.", "Cautela na IM em trombocitopenia/transtorno de coagulação.", "Carreador: toxoide tetânico.", "Deficiência de complemento, asplenia ou inibidor do complemento terminal (ex.: eculizumabe): resposta pode ser inadequada — avaliação médica."],
        coadministracao: ["Sem nota de redução pós-dTpa nesta bula. Ausência da nota não prova ausência de efeito."],
        reacoes_conduta: ["CONFERIR NA BULA"],
        conservacao_preparo: ["Pó liofilizado + seringa de diluente, dose 0,5 mL.", "Reconstituir e usar imediatamente; estabilidade demonstrada por até 8 h a 30 °C, mas uso tardio não recomendado.", "Geladeira 2–8 °C; não congelar; proteger da luz.", "Frasco fechado estável por 72 h entre 0–2 °C ou 8–25 °C."],
        excipientes_triagem: ["Sacarose e trometamol.", "Látex: a bula silencia — CONFERIR NA BULA."],
        sbim: ["Rotina 3-5-12 meses + reforço 5–6 anos e adolescente (SBIm)."],
        fonte: { tipo: origemBula, data_aprovacao: "05/05/2025", arquivo: "/bulas/nimenrix-pfizer.pdf", url_origem: "https://www.pfizer.com.br/files/Nimenrix_Profissional_de_Saude_37.pdf", data_revisao: revisao },
        origem: { idade_licenciada: "bula", via: "bula", esquema: "bula", contraindicacoes: "bula", triagem: "bula", coadministracao: "bula", reacoes_conduta: "bula", conservacao_preparo: "bula", excipientes_triagem: "bula", sbim: "SBIm" },
      },
    ],
  },
  "VSR (materna)": {
    card: "VSR (gestante)",
    marcas: [{
      produto: "Abrysvo®",
      fabricante: "Pfizer",
      idade_licenciada: "Gestante no 2º ou 3º trimestre, 24–36 semanas.",
      via: "IM em deltoide; dose única de 0,5 mL. Nunca IV ou intradérmica.",
      esquema: ["Dose única na gestação."],
      contraindicacoes: ["Hipersensibilidade às substâncias ativas ou a qualquer componente."],
      triagem: ["Doença febril aguda adia; resfriado menor não adia.", "Cautela na IM em trombocitopenia/transtorno de coagulação.", "Perguntar sobre Guillain-Barré prévio.", "Imunocomprometida pode ter resposta reduzida.", "Lactação: uso criterioso — não se sabe se é excretada no leite; sem efeito adverso demonstrado em lactentes de mães vacinadas."],
      coadministracao: ["Intervalo mínimo de 2 semanas da dTpa. Não agendar no mesmo dia sem conferir a SBIm.", "Locais de injeção diferentes quando coadministrar.", "Coadministração além da bula: CONFERIR NA SBIm."],
      reacoes_conduta: ["Observar por pelo menos 15 minutos após a vacinação.", "Manter tratamento para anafilaxia prontamente disponível.", "Prevenir lesão por síncope.", "Lista de reações comuns: CONFERIR NA BULA."],
      conservacao_preparo: ["Geladeira 2–8 °C; não congelar; descartar se congelada; proteger da luz.", "Após reconstituir, aplicar imediatamente ou até 4 h refrigerado (2–8 °C) ou em temperatura ambiente (15–30 °C); depois descartar."],
      excipientes_triagem: ["Polissorbato 80 e trometamol."],
      sbim: ["A partir de 28 semanas, sem limite superior de idade gestacional, a cada gestação (SBIm). Bula não estabelece revacinação em gestações subsequentes.", "Alternativa registrada (SBIm): nirsevimabe no bebê."],
      fonte: { tipo: origemBula, data_aprovacao: "24/06/2026", arquivo: "/bulas/abrysvo-pfizer.pdf", url_origem: "https://www.pfizer.com.br/files/Abrysvo_Profissional_de_Saude_CDS18_v1a.pdf", data_revisao: revisao },
      origem: { idade_licenciada: "bula", via: "bula", esquema: "bula", contraindicacoes: "bula", triagem: "bula", coadministracao: "bula", reacoes_conduta: "bula", conservacao_preparo: "bula", excipientes_triagem: "bula", sbim: "SBIm" },
    }],
  },
  "Gripe (Influenza)": {
    card: "Gripe (Influenza)",
    selo: "⚠ muda por marca",
    comparativo: "Confira a marca em estoque: via e alergia a ovo mudam por marca. Fluarix Tetra® é só IM; Influvac Tetra® e Vaxigrip Tetra® são IM preferencial ou SC profunda alternativa.",
    marcas: [
      {
        produto: "Influvac Tetra®",
        fabricante: "Abbott",
        idade_licenciada: "A partir de 6 meses; sem teto declarado.",
        via: "IM preferencial ou SC profunda alternativa; nunca IV.",
        esquema: ["A partir dos 6 meses: dose anual de 0,5 mL.", "Primovacinação de 6 meses a 8 anos: 2 doses com intervalo ≥4 semanas."],
        contraindicacoes: ["Hipersensibilidade grave.", "Hipersensibilidade grave a ovo/proteína de galinha.", "Menores de 6 meses."],
        triagem: ["Doença febril aguda grave adia.", "Cautela na IM em trombocitopenia/coagulopatia.", "Perguntar sobre Guillain-Barré prévio e avaliar benefício/risco."],
        coadministracao: ["CONFERIR NA BULA"],
        reacoes_conduta: ["CONFERIR NA BULA.", "Guillain-Barré consta em reações; não estabelecer relação causal."],
        conservacao_preparo: ["Geladeira 2–8 °C; proteger da luz."],
        excipientes_triagem: ["Resíduos: ovo, gentamicina e hidrocortisona.", "Látex: a bula silencia — CONFERIR NA BULA."],
        sbim: ["Idoso de preferência vacina de altas concentrações HD3V; sem ela, usar 3V/4V disponível (SBIm). Marca da HD3V: CONFERIR NA SBIm/BULA."],
        fonte: { tipo: origemBula, data_aprovacao: "25/11/2025", arquivo: "/bulas/influvac-tetra-abbott.pdf", url_origem: "https://www.abbottbrasil.com.br/content/dam/corp/abbott/pt-br/documents/pdfs/nossas-bulas/I/BU-14-INFLUVAC-TETRA-Bula-Profissional-FINAL.pdf", data_revisao: revisao },
        origem: { idade_licenciada: "bula", via: "bula", esquema: "bula", contraindicacoes: "bula", triagem: "bula", coadministracao: "bula", reacoes_conduta: "bula", conservacao_preparo: "bula", excipientes_triagem: "bula", sbim: "SBIm" },
      },
      {
        produto: "Fluarix Tetra®",
        fabricante: "GSK",
        idade_licenciada: "A partir de 6 meses; sem teto declarado.",
        via: "Somente IM, deltoide ou coxa anterolateral. Não SC.",
        esquema: ["A partir dos 6 meses: dose anual de 0,5 mL.", "Primovacinação de 6 meses a 8 anos: 2 doses com intervalo ≥4 semanas."],
        contraindicacoes: ["Hipersensibilidade grave a componente.", "Menores de 6 meses."],
        triagem: ["Doença febril aguda grave adia; resfriado leve não adia.", "Cautela na IM em trombocitopenia/coagulopatia.", "Guillain-Barré até 6 semanas após gripe anterior: pesar benefício/risco.", "Contém ovalbumina residual e a bula não traz conduta para alergia a ovo — não afirmar pode ou não pode; CONFERIR NA SBIm."],
        coadministracao: ["CONFERIR NA BULA"],
        reacoes_conduta: ["CONFERIR NA BULA.", "Guillain-Barré consta em reações; não estabelecer relação causal."],
        conservacao_preparo: ["Geladeira 2–8 °C; proteger da luz."],
        excipientes_triagem: ["Ovalbumina, gentamicina, formaldeído e hidrocortisona residuais.", "Sem látex natural, conforme declara a bula."],
        sbim: ["Idoso de preferência vacina de altas concentrações HD3V; sem ela, usar 3V/4V disponível (SBIm). Marca da HD3V: CONFERIR NA SBIm/BULA."],
        fonte: { tipo: origemBula, data_aprovacao: "CONFERIR NA BULA", arquivo: "/bulas/fluarix-tetra-gsk.pdf", url_origem: "https://br.gsk.com/media/1pqpcbdq/fluarix-tetra.pdf", data_revisao: revisao },
        origem: { idade_licenciada: "bula", via: "bula", esquema: "bula", contraindicacoes: "bula", triagem: "bula", coadministracao: "bula", reacoes_conduta: "bula", conservacao_preparo: "bula", excipientes_triagem: "bula", sbim: "SBIm" },
      },
      {
        produto: "Vaxigrip Tetra®",
        fabricante: "Sanofi",
        idade_licenciada: "A partir de 6 meses; sem teto declarado.",
        via: "IM preferencial ou SC profunda alternativa; nunca IV.",
        esquema: ["A partir dos 6 meses: dose anual de 0,5 mL.", "Primovacinação de 6 meses a 8 anos: 2 doses com intervalo ≥4 semanas."],
        contraindicacoes: ["Hipersensibilidade grave, incluindo reação alérgica grave a ovo/proteína de galinha.", "Menores de 6 meses."],
        triagem: ["Doença febril aguda grave adia.", "Cautela na IM em trombocitopenia/coagulopatia.", "Perguntar sobre Guillain-Barré prévio e avaliar benefício/risco.", "Prevenir queda/lesão por síncope; epinefrina 1:1000 disponível."],
        coadministracao: ["CONFERIR NA BULA"],
        reacoes_conduta: ["CONFERIR NA BULA.", "Guillain-Barré consta em reações; não estabelecer relação causal."],
        conservacao_preparo: ["Geladeira 2–8 °C; proteger da luz."],
        excipientes_triagem: ["Formaldeído, octoxinol-9, neomicina e ovalbumina.", "Látex: a bula silencia — CONFERIR NA BULA."],
        sbim: ["Idoso de preferência vacina de altas concentrações HD3V; sem ela, usar 3V/4V disponível (SBIm). Marca da HD3V: CONFERIR NA SBIm/BULA."],
        fonte: { tipo: origemBula, data_aprovacao: "27/11/2025", arquivo: "/bulas/vaxigrip-tetra-sanofi.pdf", url_origem: "https://sm.far.br/assets/pdfs/bula_183260341_0211486264_1_p.pdf", data_revisao: revisao },
        origem: { idade_licenciada: "bula", via: "bula", esquema: "bula", contraindicacoes: "bula", triagem: "bula", coadministracao: "bula", reacoes_conduta: "bula", conservacao_preparo: "bula", excipientes_triagem: "bula", sbim: "SBIm" },
      },
    ],
  },
};

export function fichaPorCard(card) {
  if (card === "Influenza") return FICHAS_PILOTO["Gripe (Influenza)"];
  return FICHAS_PILOTO[card] || null;
}
