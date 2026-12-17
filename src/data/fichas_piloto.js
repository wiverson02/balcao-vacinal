/**
 * Estrutura versionada das fichas piloto da Rodada G.
 * `origem` registra a fonte auditavel de cada bloco exibido.
 * @typedef {{produto:string,fabricante:string,idade_licenciada:string,via:string,esquema:Array<string>,contraindicacoes:Array<string>,precaucoes?:Array<string>,triagem:Array<string>,coadministracao:Array<string>,reacoes_conduta:Array<string>,conservacao_preparo:Array<string>,sbim:Array<string>,fonte:{tipo:string,data_aprovacao:string,arquivo:string,url_origem:string,data_revisao:string,pdf_pendente?:boolean},origem:Object<string,string>,pdf_pendente?:boolean}} MarcaFicha
 */

const origemBula = "Bula do profissional de saúde";
const revisao = "2026-12-16";

const marcaResumida = (produto, fabricante, arquivo, dados) => ({
  produto, fabricante, idade_licenciada: "", precaucoes: [], triagem: [], coadministracao: [],
  reacoes_conduta: [], conservacao_preparo: [], sbim: [], origem: {},
  fonte: { tipo: origemBula, arquivo, data_revisao: revisao },
  ...dados,
});

const pneumo = {
  esquema: ["Criança: 3 doses aos 2, 4 e 6 meses e reforço aos 12 meses.", "Adulto a partir dos 50 anos ou com comorbidade de risco: dose única."],
  contraindicacoes: ["Alergia grave a dose anterior, componente ou toxoide diftérico."],
  via: "IM: coxa na criança e deltoide no adulto.",
};

const hexavalente = {
  esquema: ["Doses aos 2, 4 e 6 meses. Reforço aos 15 meses conforme o histórico."],
  contraindicacoes: ["Alergia grave a componente; encefalopatia até 7 dias após vacina com componente pertussis."],
};

const vsrAdulto = {
  esquema: ["Dose única IM no braço; observar 15 minutos."],
};

const pentavalente = {
  esquema: ["DTPa-VIP-Hib: no app, reforço aos 15 meses conforme o histórico, incluindo Hib conforme o histórico.", "Pela bula: esquema primário de 3 doses a partir de 2 meses, com pelo menos 1 mês entre as doses, e reforço no segundo ano de vida."],
  contraindicacoes: ["Alergia grave a componente ou a dose anterior dessas vacinas; encefalopatia de causa desconhecida até 7 dias após vacina com componente pertussis (coqueluche)."],
  via: "IM profunda na parte ântero-lateral da coxa; após preparar, aplicar logo. Conservar de 2 a 8 °C, não congelar.",
  reacoes_conduta: ["Dor, vermelhidão e inchaço no local, febre, irritabilidade e sonolência são comuns nos primeiros dias."],
};

const tetraviral = {
  esquema: ["No app, aos 15 meses, conforme o histórico de tríplice viral e varicela. Vacina viva atenuada."],
  contraindicacoes: ["Imunidade muito baixa (imunodeficiência grave ou tratamento imunossupressor), gestante, alergia grave a neomicina ou a componente.", "Perguntar sobre alergia grave a ovo (anafilaxia): precaução, avaliar antes; imunoglobulina recente: adiar pelo menos 3 meses, ou 5 meses para VZIG.", "Evitar salicilatos, como AAS, por 6 semanas após a dose. Menor de 2 anos: não aplicar no mesmo dia da febre amarela; intervalo de 30 dias (SBIm)."],
  via: "SC ou IM no deltoide ou na parte ântero-lateral da coxa; com problema de coagulação, usar SC. Conservar de 2 a 8 °C, não congelar; após preparar, usar logo.",
  reacoes_conduta: ["Febre e dor ou vermelhidão no local são muito comuns; podem aparecer manchinhas na pele dias depois."],
};

export const FICHAS_PILOTO = {
  "Hepatite A": {
    card: "Hepatite A", resumida: true,
    marcas: [marcaResumida("Vaqta®", "MSD", "/bulas/vaqta-msd.pdf", {
      esquema: ["2 doses, com 6 meses de intervalo; na criança, iniciar aos 12 meses."],
      contraindicacoes: ["Hipersensibilidade a qualquer componente da vacina."],
      precaucoes: ["Na gestação, só se estritamente necessário, após avaliação de risco."],
      via: "",
      origem: { esquema: "Calendário privado e SBIm criança e adolescente 2026/27", contraindicacoes: "Bula Vaqta®", precaucoes: "Bula Vaqta®" },
    })],
  },
  "Hepatites A e B": {
    card: "Hepatites A e B", resumida: true,
    marcas: [marcaResumida("Twinrix®", "GSK", "/bulas/twinrix-gsk.pdf", {
      esquema: ["Adolescente abaixo de 16 anos: 2 doses (0 e 6 meses). A partir de 16 anos: 3 doses (0, 1 e 6 meses).", "A partir de 12 meses, quem não tomou hepatite B no primeiro ano pode usar a formulação adulto em 2 doses (0 e 6 meses)."],
      contraindicacoes: ["Hipersensibilidade a qualquer componente ou a dose anterior."],
      via: "",
      origem: { esquema: "Calendário privado e SBIm criança, adolescente e adulto 2026/27", contraindicacoes: "Bula Twinrix®" },
    })],
  },
  "Rotavírus": {
    card: "Rotavírus", resumida: true,
    marcas: [marcaResumida("RotaTeq®", "MSD", "/bulas/rotateq-msd.pdf", {
      esquema: ["3 doses aos 2, 4 e 6 meses. Pela bula, de 6 a 32 semanas; primeira dose até 12 semanas."],
      contraindicacoes: ["Hipersensibilidade a dose anterior ou componente; intussuscepção prévia; imunodeficiência combinada grave."],
      via: "Via oral.",
      origem: { esquema: "Calendário privado e intervalos: bula RotaTeq®", contraindicacoes: "Bula RotaTeq®", via: "Conteúdo fornecido para o lote 5" },
    })],
  },
  "Tríplice viral": {
    card: "Tríplice viral", resumida: true,
    marcas: [marcaResumida("M-M-R II®", "MSD", "/bulas/mmr-ii-msd.pdf", {
      esquema: ["Criança: 1ª dose aos 12 meses e 2ª aos 15 meses, preferencialmente com a tetraviral.", "Suscetíveis acima de 1 ano: 2 doses, com intervalo mínimo de 1 mês. A partir de 60 anos, não é de rotina; em situação de risco, avaliar com médico."],
      contraindicacoes: ["Vacina viva: não aplicar em gestante ou imunodeprimido."],
      via: "",
      origem: { esquema: "Calendário privado e guia de vacinas", contraindicacoes: "Conteúdo fornecido para o lote 5" },
    })],
  },
  Varicela: {
    card: "Varicela", resumida: true,
    marcas: [marcaResumida("Varivax®", "MSD", "/bulas/varivax-msd.pdf", {
      esquema: ["A partir de 12 meses: 2 doses. Abaixo de 13 anos, intervalo de 3 meses; a partir de 13 anos, de 1 a 2 meses."],
      contraindicacoes: ["Vacina viva: não aplicar em gestante ou imunodeprimido."],
      via: "",
      origem: { esquema: "Calendário privado e SBIm criança, adolescente e adulto 2026/27", contraindicacoes: "Conteúdo fornecido para o lote 5" },
    })],
  },
  "Febre tifoide": {
    card: "Febre tifoide", resumida: true,
    marcas: [marcaResumida("Typhim Vi®", "Sanofi", "/bulas/typhim-vi-sanofi.pdf", {
      esquema: ["Para viagem a área de risco: dose única a partir de 2 anos; revacinação em até 3 anos se o risco persistir."],
      contraindicacoes: ["Hipersensibilidade a qualquer componente ou reação grave a vacina com os mesmos componentes."],
      via: "SC ou IM.",
      origem: { esquema: "Cadastro de produtos e avisos do card: bula", contraindicacoes: "Bula Typhim Vi®", via: "Avisos do card: bula" },
    })],
  },
  "DTPa + VIP": {
    card: "DTPa + VIP", resumida: true, selo: "⚠ muda por marca",
    marcas: [
      marcaResumida("Infanrix Penta®", "GSK", "/bulas/infanrix-penta-gsk.pdf", {
        ...pentavalente,
        esquema: [...pentavalente.esquema, "De 2 meses até 5 anos."],
        fonte: { tipo: origemBula, arquivo: "/bulas/infanrix-penta-gsk.pdf", data_aprovacao: "31/07/2023", data_revisao: revisao },
      }),
      marcaResumida("Pentaxim®", "Sanofi", "/bulas/pentaxim-sanofi.pdf", {
        ...pentavalente,
        esquema: [...pentavalente.esquema, "A partir de 2 meses; contraindicada acima de 7 anos."],
        fonte: { tipo: origemBula, arquivo: "/bulas/pentaxim-sanofi.pdf", data_aprovacao: "16/06/2025", data_revisao: revisao },
      }),
    ],
  },
  dTpa: {
    card: "dTpa", resumida: true,
    marcas: [marcaResumida("Refortrix®", "GSK", "/bulas/refortrix-gsk.pdf", {
      esquema: ["Dose única IM de reforço a partir de 4 anos; repetir sem passar de 10 anos do último reforço de difteria/tétano.", "Gestante: 1 dose a cada gestação a partir de 20 semanas (SBIm), respeitando 2 semanas de intervalo da Abrysvo®.", "Sem histórico completo: completar o esquema com mais 2 doses de vacina com difteria/tétano, de 1 a 6 meses após a primeira (bula)."],
      contraindicacoes: ["Alergia grave a componente ou a dose anterior de difteria, tétano ou coqueluche; encefalopatia de causa desconhecida até 7 dias após vacina com pertussis; trombocitopenia transitória ou complicação neurológica após vacina de difteria/tétano."],
      via: "IM profunda, de preferência no deltoide. Conservar de 2 a 8 °C, não congelar; fora da geladeira, usar logo.",
      reacoes_conduta: ["Dor, vermelhidão e inchaço no local são muito comuns; dor de cabeça, cansaço e mal-estar também."],
      fonte: { tipo: origemBula, arquivo: "/bulas/refortrix-gsk.pdf", data_aprovacao: "31/07/2023", data_revisao: revisao },
    })],
  },
  "dTpa-VIP": {
    card: "dTpa-VIP", resumida: true,
    marcas: [marcaResumida("Refortrix IPV®", "GSK", "/bulas/refortrix-ipv-gsk.pdf", {
      esquema: ["Dose única IM, só como reforço, a partir de 3 anos, depois do esquema primário; no app, o reforço de 4 a 6 anos. Repetir conforme recomendação oficial, geralmente a cada 10 anos.", "Não é vacina primária de criança com menos de 3 anos e não substitui a combinada infantil dos 15 meses."],
      contraindicacoes: ["Alergia grave a componente ou a dose anterior de difteria, tétano, coqueluche ou pólio; encefalopatia de causa desconhecida até 7 dias após vacina com pertussis; complicação neurológica após vacina de difteria/tétano."],
      via: "IM profunda, de preferência no deltoide. Conservar de 2 a 8 °C, não congelar; fora da geladeira, usar logo.",
      reacoes_conduta: ["Dor, vermelhidão e inchaço no local são as reações mais comuns, no primeiro dia."],
      fonte: { tipo: origemBula, arquivo: "/bulas/refortrix-ipv-gsk.pdf", data_aprovacao: "31/07/2023", data_revisao: revisao },
    })],
  },
  "Tetraviral (SCRV)": {
    card: "Tetraviral (SCRV)", resumida: true, selo: "⚠ muda por marca",
    marcas: [
      marcaResumida("Priorix Tetra®", "GSK", "/bulas/priorix-tetra-gsk.pdf", {
        ...tetraviral,
        esquema: [...tetraviral.esquema, "A partir de 12 meses; aos 9 meses só em surto, com segunda dose 3 meses depois. 2 doses com intervalo de pelo menos 6 semanas, nunca menos de 4."],
        contraindicacoes: [...tetraviral.contraindicacoes, "Evitar gravidez por 1 mês após a dose."],
        fonte: { tipo: origemBula, arquivo: "/bulas/priorix-tetra-gsk.pdf", data_aprovacao: "09/03/2026", data_revisao: revisao },
      }),
      marcaResumida("ProQuad®", "MSD", "/bulas/proquad-msd.pdf", {
        ...tetraviral,
        esquema: [...tetraviral.esquema, "De 1 a 12 anos, dose única; segunda dose conforme recomendação oficial, com pelo menos 1 mês de intervalo."],
        contraindicacoes: [...tetraviral.contraindicacoes, "Evitar gravidez por 3 meses após a dose."],
        via: "SC ou IM no deltoide ou na parte ântero-lateral da coxa; com problema de coagulação, usar SC. Conservar de 2 a 8 °C, não congelar; após preparar, usar logo, em até 30 minutos.",
        fonte: { tipo: origemBula, arquivo: "/bulas/proquad-msd.pdf", data_aprovacao: "27/10/2025", data_revisao: revisao },
      }),
    ],
  },
  "Febre amarela": {
    card: "Febre amarela", resumida: true,
    marcas: [marcaResumida("Stamaril®", "Sanofi", "/bulas/stamaril-sanofi.pdf", {
      esquema: ["Dose única SC ou IM a partir de 9 meses; criança aos 9 meses e aos 4 anos (SBIm). Para viagem, aplicar pelo menos 10 dias antes."],
      contraindicacoes: ["Não aplicar em bebê com menos de 6 meses, alergia grave a ovo ou proteína de galinha, imunodeprimido, doença do timo, miastenia ou timectomia.", "Perguntar sobre alergia a látex: a tampa da seringa contém látex. Aos 60 anos ou mais sem dose anterior, gestante e mãe amamentando bebê com menos de 6 meses: só com avaliação médica."],
      via: "SC ou IM; com problema de coagulação, usar SC. Conservar de 2 a 8 °C e usar logo após preparar.",
      fonte: { tipo: origemBula, arquivo: "/bulas/stamaril-sanofi.pdf", data_aprovacao: "03/07/2023", data_revisao: revisao },
    })],
  },
  "Nirsevimabe (VSR)": {
    card: "Nirsevimabe (VSR)", resumida: true,
    marcas: [marcaResumida("Beyfortus®", "Sanofi", "/bulas/beyfortus-sanofi.pdf", {
      esquema: ["Dose única IM ao nascer: menos de 5 kg, 50 mg; 5 kg ou mais, 100 mg. Se não tomou ao nascer, pode aplicar até antes de 1 ano.", "De 1 ano até quase 2 anos, com maior risco: 200 mg."],
      contraindicacoes: ["Alergia grave a componente."],
      via: "IM na coxa; pode aplicar na mesma visita das vacinas de rotina, em local diferente. Conservar de 2 a 8 °C, não congelar; fora da geladeira, no máximo 8 horas e não volta para a geladeira.",
      fonte: { tipo: origemBula, arquivo: "/bulas/beyfortus-sanofi.pdf", data_aprovacao: "22/06/2026", data_revisao: revisao },
    })],
  },
  Hexavalente: {
    card: "Hexavalente", resumida: true, selo: "⚠ muda por marca",
    marcas: [
      marcaResumida("Hexaxim®", "Sanofi", "/bulas/hexaxim-sanofi.pdf", {
        ...hexavalente,
        esquema: [...hexavalente.esquema, "A partir de 6 semanas."],
        contraindicacoes: [...hexavalente.contraindicacoes, "Contém fenilalanina: perguntar sobre fenilcetonúria."],
        via: "IM. Conservar de 2 a 8 °C, não congelar.",
        fonte: { tipo: origemBula, arquivo: "/bulas/hexaxim-sanofi.pdf", data_aprovacao: "30/03/2026", data_revisao: revisao },
      }),
      marcaResumida("Infanrix Hexa®", "GSK", "/bulas/infanrix-hexa-gsk.pdf", {
        ...hexavalente,
        esquema: [...hexavalente.esquema, "A partir de 2 meses."],
        via: "IM. Conservar de 2 a 8 °C, não congelar; após preparar, aplicar logo.",
      }),
    ],
  },
  VSR: {
    card: "VSR", resumida: true, selo: "⚠ muda por marca",
    marcas: [
      marcaResumida("Arexvy®", "GSK", "/bulas/arexvy-gsk.pdf", {
        ...vsrAdulto,
        esquema: [...vsrAdulto.esquema, "A partir de 18 anos."],
        contraindicacoes: ["Hipersensibilidade a qualquer componente."],
        precaucoes: ["Guillain-Barré prévio; gestação ou amamentação: avaliar antes de aplicar."],
        via: "IM no braço. Conservar de 2 a 8 °C; após preparar, usar em até 4 horas.",
        fonte: { tipo: origemBula, arquivo: "/bulas/arexvy-gsk.pdf", data_aprovacao: "10/08/2026", data_revisao: revisao },
      }),
      marcaResumida("Abrysvo®", "Pfizer", "/bulas/abrysvo-pfizer.pdf", {
        ...vsrAdulto,
        esquema: [...vsrAdulto.esquema, "De 18 a 59 anos, só com alto risco; a partir de 60 anos. É a mesma vacina da gestante, em outro card."],
        contraindicacoes: ["Hipersensibilidade a qualquer componente."],
        precaucoes: ["Guillain-Barré prévio; gestação ou amamentação: avaliar antes de aplicar."],
        via: "IM no braço. Conservar de 2 a 8 °C; após preparar, usar em até 4 horas.",
        fonte: { tipo: origemBula, arquivo: "/bulas/abrysvo-pfizer.pdf", data_aprovacao: "24/06/2026", data_revisao: revisao },
      }),
    ],
  },
  HPV: {
    card: "HPV", resumida: true,
    marcas: [marcaResumida("Gardasil 9®", "MSD", "/bulas/gardasil-9-msd.pdf", {
      esquema: ["9 a 14 anos: 2 doses (0 e 6 a 12 meses).", "15 a 19 anos: 2 doses (0-6 meses), pela SBIm.", "A partir de 20 anos: 3 doses (0, 2 e 6 meses). Acima de 45 anos, só com avaliação médica."],
      contraindicacoes: ["Alergia grave a dose anterior ou componente; não aplicar na gestação. Amamentando pode aplicar."],
      via: "IM no deltoide ou na coxa. Observar cerca de 15 minutos sentado ou deitado, pois pode ocorrer desmaio, principalmente em adolescente.",
    })],
  },
  "Herpes-zóster recombinante": {
    card: "Herpes-zóster recombinante", resumida: true,
    marcas: [marcaResumida("Shingrix®", "GSK", "/bulas/shingrix-gsk.pdf", {
      esquema: ["2 doses, com a segunda entre 2 e 6 meses. Rotina a partir dos 50 anos; a partir dos 18 anos com risco aumentado.", "Quem já teve zóster pode tomar após a resolução do episódio. Se atrasou mais de 6 meses, não reinicia o esquema."],
      contraindicacoes: ["Alergia grave a dose anterior ou componente; evitar na gestação. Perguntar se já teve Guillain-Barré antes de aplicar."],
      via: "IM no deltoide, nunca SC.",
      reacoes_conduta: ["Dor no local e mal-estar nos primeiros dias são esperados."],
    })],
  },
  "Pneumocócica conjugada": {
    card: "Pneumocócica conjugada", resumida: true,
    marcas: [
      marcaResumida("Prevenar 20®", "Pfizer", "/bulas/prevenar-20-pfizer.pdf", pneumo),
      marcaResumida("Vaxneuvance®", "MSD", "/bulas/vaxneuvance-msd.pdf", pneumo),
    ],
  },
  "Meningocócica B": {
    card: "Meningocócica B", resumida: true,
    marcas: [marcaResumida("Bexsero®", "GSK", "/bulas/bexsero-gsk.pdf", {
      esquema: ["Criança: doses aos 3 e 5 meses e reforço entre 12 e 15 meses.", "A partir dos 2 anos: 2 doses com intervalo mínimo de 1 mês."],
      contraindicacoes: ["Alergia grave a dose anterior ou componente. Se problema de coagulação impedir injeção IM, avaliar antes: aplicar só se o benefício for claramente maior que o risco."],
      via: "IM profunda: coxa no bebê e deltoide nos maiores; nunca SC.",
      reacoes_conduta: ["Febre é comum em menores de 2 anos, principalmente junto com outras vacinas. Orientar os pais sobre antitérmico conforme orientação profissional."],
    })],
  },
  Dengue: {
    card: "Dengue", resumida: true,
    marcas: [marcaResumida("Qdenga®", "Takeda", "/bulas/qdenga-takeda.pdf", {
      esquema: ["Dos 4 aos 60 anos: 2 doses com intervalo de 3 meses, mesmo sem dengue anterior."],
      contraindicacoes: ["Imunidade baixa ou imunossupressão, gestação e amamentação. Evitar gravidez por pelo menos 1 mês após a dose."],
      via: "Somente SC no deltoide, nunca IM. Observar 15 minutos, ou 30 minutos se já teve alergia grave.",
    })],
  },
  "Meningocócica ACWY": {
    card: "Meningocócica ACWY",
    selo: "⚠ muda por marca",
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
        contraindicacoes: ["Alergia grave a dose anterior, componente ou toxoide diftérico."],
        triagem: ["Doença febril aguda adia; infecção não grave não contraindica.", "Trombocitopenia/anticoagulante: não avaliada nesta bula — avaliar risco-benefício antes da IM.", "Alergia a toxoide diftérico/CRM197.", "Deficiência de complemento, asplenia ou inibidor do complemento terminal (ex.: eculizumabe): o risco aumentado persiste mesmo após vacinar — avaliação médica.", "Declínio de títulos anti-A: considerar reforço se houver risco de sorogrupo A e dose há ~1 ano."],
        coadministracao: ["Menveo® 1 mês depois de dTpa reduziu resposta ao W-135; relevância clínica desconhecida."],
        reacoes_conduta: ["Em crianças de 2–23 meses: sensibilidade no local, irritabilidade e cansaço entre as mais comuns; maior taxa após a 1ª dose."],
        conservacao_preparo: ["Apresentação em estoque: conferir se é solução injetável pronta 0,5 mL (aspirar 0,5 mL e trocar agulha).", "Existe apresentação pó liofilizado + diluente."],
        sbim: ["Rotina 3-5-12 meses + reforço 5–6 anos e adolescente (SBIm)."],
        fonte: { tipo: origemBula, data_aprovacao: "CONFERIR NA BULA", arquivo: "/bulas/menveo-gsk.pdf", url_origem: "https://br.gsk.com/media/7948/menveo-solu%C3%A7%C3%A3o-injet%C3%A1vel.pdf", data_revisao: revisao },
        origem: { idade_licenciada: "bula", via: "bula", esquema: "bula", contraindicacoes: "bula", triagem: "bula", coadministracao: "bula", reacoes_conduta: "bula", conservacao_preparo: "bula", sbim: "SBIm" },
      },
      {
        produto: "Nimenrix®",
        fabricante: "Pfizer",
        idade_licenciada: "A partir de 6 semanas; sem teto declarado.",
        via: "Somente IM. Coxa anterolateral no lactente; coxa ou deltoide a partir de 1 ano. Não IV, intradérmica ou SC.",
        esquema: ["6 semanas–<6 meses: 2 doses com intervalo de 2 meses + reforço aos 12 meses.", "6–<12 meses: 1 dose + reforço aos 12 meses, com ≥2 meses após a primária.", "A partir de 12 meses: dose única; reforço não rotineiro."],
        contraindicacoes: ["Alergia grave a dose anterior ou componente."],
        triagem: ["Doença febril aguda adia.", "Cautela na IM em trombocitopenia/transtorno de coagulação.", "Carreador: toxoide tetânico.", "Deficiência de complemento, asplenia ou inibidor do complemento terminal (ex.: eculizumabe): resposta pode ser inadequada — avaliação médica."],
        coadministracao: ["Um mês após a coadministração com dTpa, foram observados títulos menores para os antígenos da coqueluche; relevância clínica desconhecida."],
        reacoes_conduta: ["CONFERIR NA BULA"],
        conservacao_preparo: ["Pó liofilizado + seringa de diluente, dose 0,5 mL.", "Reconstituir e usar imediatamente; estabilidade demonstrada por até 8 h a 30 °C, mas uso tardio não recomendado.", "Geladeira 2–8 °C; não congelar; proteger da luz.", "Frasco fechado estável por 72 h entre 0–2 °C ou 8–25 °C."],
        sbim: ["Rotina 3-5-12 meses + reforço 5–6 anos e adolescente (SBIm)."],
        fonte: { tipo: origemBula, data_aprovacao: "05/05/2025", arquivo: "/bulas/nimenrix-pfizer.pdf", url_origem: "https://www.pfizer.com.br/files/Nimenrix_Profissional_de_Saude_37.pdf", data_revisao: revisao },
        origem: { idade_licenciada: "bula", via: "bula", esquema: "bula", contraindicacoes: "bula", triagem: "bula", coadministracao: "bula", reacoes_conduta: "bula", conservacao_preparo: "bula", sbim: "SBIm" },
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
      esquema: ["1 dose a partir de 28 semanas, sem limite superior, a cada gestação. Entre 24 e 27 semanas, só a critério médico.", "Respeitar 2 semanas de intervalo entre Abrysvo® e dTpa."],
      contraindicacoes: ["Alergia grave a dose anterior ou componente."],
      triagem: ["Doença febril aguda adia; resfriado menor não adia.", "Cautela na IM em trombocitopenia/transtorno de coagulação.", "Perguntar sobre Guillain-Barré prévio.", "Imunocomprometida pode ter resposta reduzida.", "Lactação: uso criterioso — não se sabe se é excretada no leite; sem efeito adverso demonstrado em lactentes de mães vacinadas."],
      coadministracao: ["Intervalo mínimo de 2 semanas da dTpa. Não agendar no mesmo dia sem conferir a SBIm.", "Locais de injeção diferentes quando coadministrar.", "Coadministração além da bula: CONFERIR NA SBIm."],
      reacoes_conduta: ["Lista de reações comuns: CONFERIR NA BULA."],
      conservacao_preparo: ["Geladeira 2–8 °C; não congelar; descartar se congelada; proteger da luz.", "Após reconstituir, aplicar imediatamente ou até 4 h refrigerado (2–8 °C) ou em temperatura ambiente (15–30 °C); depois descartar."],
      sbim: ["A partir de 28 semanas, sem limite superior de idade gestacional, a cada gestação (SBIm). Bula não estabelece revacinação em gestações subsequentes.", "Alternativa registrada (SBIm): nirsevimabe no bebê."],
      fonte: { tipo: origemBula, data_aprovacao: "24/06/2026", arquivo: "/bulas/abrysvo-pfizer.pdf", url_origem: "https://www.pfizer.com.br/files/Abrysvo_Profissional_de_Saude_CDS18_v1a.pdf", data_revisao: revisao },
      origem: { idade_licenciada: "bula", via: "bula", esquema: "bula", contraindicacoes: "bula", triagem: "bula", coadministracao: "bula", reacoes_conduta: "bula", conservacao_preparo: "bula", sbim: "SBIm" },
    }],
  },
  "Gripe (Influenza)": {
    card: "Gripe (Influenza)",
    selo: "⚠ muda por marca",
    marcas: [
      {
        produto: "Influvac Tetra®",
        fabricante: "Abbott",
        idade_licenciada: "A partir de 6 meses; sem teto declarado.",
        via: "IM preferencial ou SC profunda alternativa; nunca IV.",
        esquema: ["A partir dos 6 meses: dose anual de 0,5 mL.", "Primovacinação de 6 meses a 8 anos: 2 doses com intervalo ≥4 semanas."],
        contraindicacoes: ["Alergia grave a dose anterior, componente ou ovo. Menores de 6 meses."],
        triagem: ["Doença febril aguda grave adia.", "Cautela na IM em trombocitopenia/coagulopatia.", "Perguntar sobre Guillain-Barré prévio e avaliar benefício/risco."],
        coadministracao: ["CONFERIR NA BULA"],
        reacoes_conduta: ["CONFERIR NA BULA."],
        conservacao_preparo: ["Geladeira 2–8 °C; proteger da luz."],
        sbim: ["Idoso de preferência vacina de altas concentrações HD3V; sem ela, usar 3V/4V disponível (SBIm). Marca da HD3V: CONFERIR NA SBIm/BULA."],
        fonte: { tipo: origemBula, data_aprovacao: "25/11/2025", arquivo: "/bulas/influvac-tetra-abbott.pdf", url_origem: "https://www.abbottbrasil.com.br/content/dam/corp/abbott/pt-br/documents/pdfs/nossas-bulas/I/BU-14-INFLUVAC-TETRA-Bula-Profissional-FINAL.pdf", data_revisao: revisao },
        origem: { idade_licenciada: "bula", via: "bula", esquema: "bula", contraindicacoes: "bula", triagem: "bula", coadministracao: "bula", reacoes_conduta: "bula", conservacao_preparo: "bula", sbim: "SBIm" },
      },
      {
        produto: "Fluarix Tetra®",
        fabricante: "GSK",
        idade_licenciada: "A partir de 6 meses; sem teto declarado.",
        via: "Somente IM, deltoide ou coxa anterolateral. Não SC.",
        esquema: ["A partir dos 6 meses: dose anual de 0,5 mL.", "Primovacinação de 6 meses a 8 anos: 2 doses com intervalo ≥4 semanas."],
        contraindicacoes: ["Alergia grave a dose anterior ou componente. Menores de 6 meses."],
        triagem: ["Doença febril aguda grave adia; resfriado leve não adia.", "Cautela na IM em trombocitopenia/coagulopatia.", "Guillain-Barré até 6 semanas após gripe anterior: pesar benefício/risco.", "Contém ovalbumina residual e a bula não traz conduta para alergia a ovo — não afirmar pode ou não pode; CONFERIR NA SBIm."],
        coadministracao: ["CONFERIR NA BULA"],
        reacoes_conduta: ["CONFERIR NA BULA."],
        conservacao_preparo: ["Geladeira 2–8 °C; proteger da luz."],
        sbim: ["Idoso de preferência vacina de altas concentrações HD3V; sem ela, usar 3V/4V disponível (SBIm). Marca da HD3V: CONFERIR NA SBIm/BULA."],
        fonte: { tipo: origemBula, data_aprovacao: "CONFERIR NA BULA", arquivo: "/bulas/fluarix-tetra-gsk.pdf", url_origem: "https://br.gsk.com/media/1pqpcbdq/fluarix-tetra.pdf", data_revisao: revisao },
        origem: { idade_licenciada: "bula", via: "bula", esquema: "bula", contraindicacoes: "bula", triagem: "bula", coadministracao: "bula", reacoes_conduta: "bula", conservacao_preparo: "bula", sbim: "SBIm" },
      },
      {
        produto: "Vaxigrip Tetra®",
        fabricante: "Sanofi",
        idade_licenciada: "A partir de 6 meses; sem teto declarado.",
        via: "IM preferencial ou SC profunda alternativa; nunca IV.",
        esquema: ["A partir dos 6 meses: dose anual de 0,5 mL.", "Primovacinação de 6 meses a 8 anos: 2 doses com intervalo ≥4 semanas."],
        contraindicacoes: ["Alergia grave a dose anterior, componente ou ovo. Menores de 6 meses."],
        triagem: ["Doença febril aguda grave adia.", "Cautela na IM em trombocitopenia/coagulopatia.", "Perguntar sobre Guillain-Barré prévio e avaliar benefício/risco.", "Prevenir queda/lesão por síncope; epinefrina 1:1000 disponível."],
        coadministracao: ["CONFERIR NA BULA"],
        reacoes_conduta: ["CONFERIR NA BULA."],
        conservacao_preparo: ["Geladeira 2–8 °C; proteger da luz."],
        sbim: ["Idoso de preferência vacina de altas concentrações HD3V; sem ela, usar 3V/4V disponível (SBIm). Marca da HD3V: CONFERIR NA SBIm/BULA."],
        fonte: { tipo: origemBula, data_aprovacao: "27/11/2025", arquivo: "/bulas/vaxigrip-tetra-sanofi.pdf", url_origem: "https://sm.far.br/assets/pdfs/bula_183260341_0211486264_1_p.pdf", data_revisao: revisao },
        origem: { idade_licenciada: "bula", via: "bula", esquema: "bula", contraindicacoes: "bula", triagem: "bula", coadministracao: "bula", reacoes_conduta: "bula", conservacao_preparo: "bula", sbim: "SBIm" },
      },
    ],
  },
};

export function fichaPorCard(card) {
  if (card === "Influenza") return FICHAS_PILOTO["Gripe (Influenza)"];
  return FICHAS_PILOTO[card] || null;
}
