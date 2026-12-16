// Avisos clínicos que acompanham o card de certas vacinas em qualquer tela (Início, calendários, Guia).
// Ficam no código para acompanhar o card nas diferentes telas.
const IMUNODEPRIMIDOS="Em imunodeprimidos, o uso exige avaliação médica.";
const GESTANTES="Contraindicada em gestantes.";

const VIVAS={
  "Tríplice viral":{espera:"Aguardar 1 mês após a vacina para engravidar (bula M-M-R II®)."},
  "Tríplice viral (SCR)":{},
  Varicela:{espera:"Aguardar 3 meses após a vacina para engravidar (bula Varivax®)."},
  "Tetraviral (SCRV)":{
    espera:"Aguardar para engravidar após a vacina: 1 mês com Priorix Tetra® e 3 meses com ProQuad® (bulas).",
    marcas:"ProQuad® só é licenciada de 1 a 12 anos; em adolescente e adulto, a tetraviral é só Priorix Tetra®.",
  },
  "Febre amarela":{gestantes:"Normalmente contraindicada em gestantes; só com avaliação de risco."},
  Dengue:{completo:"Contraindicada em imunodeprimidos, gestantes e lactantes, sem recorte de idade do bebê (bula Qdenga®)."},
  "Dengue (Butantan)":{},
  HPV:{},
  "HPV quadrivalente":{},
};
// A espera para engravidar e as marcas dependem de bula, que só vale para os produtos da rede privada.
const SO_PRIVADO=["espera","marcas"];

export function avisoDeContraindicacao(nome,{privado=false,grupo="padrao"}={}){
  const regra=VIVAS[nome];
  if(!regra)return null;
  const partes=regra.completo
    ?[regra.completo]
    :[grupo==="Gestante"?null:regra.gestantes??GESTANTES,IMUNODEPRIMIDOS];
  if(privado&&grupo!=="Gestante")SO_PRIVADO.forEach(campo=>{if(regra[campo])partes.push(regra[campo])});
  const conteudo=partes.filter(Boolean).join(" ");
  return conteudo?{tipo:"contraindicacao",titulo:"Contraindicações",conteudo}:null;
}

// Conteúdo arquivado para referência; não incluído na renderização dos cards.
export function avisoDeLicenciamento(nome,{privado=false,grupo="padrao"}={}){
  if(nome!=="HPV"||!privado||grupo==="Gestante")return null;
  return {
    tipo:"nota",
    titulo:"Gardasil 9®: esquema SBIm além da bula",
    conteudo:"O esquema do app segue a SBIm, além da bula. A bula licencia a vacina de 9 a 45 anos e o esquema de 2 doses só de 9 a 14 anos (2ª dose entre 5 e 13 meses; se aplicada antes de 5 meses, a 3ª dose é obrigatória). Acima de 45 anos: fora do licenciamento, decisão compartilhada.",
  };
}

const triagemPorVacina=(nome,{grupo="padrao"}={})=>{
  const perguntas=[];
  if(["Hexavalente","Pneumocócica conjugada","Meningocócica B","Meningocócica ACWY","Influenza","Febre amarela","Tríplice viral","Varicela","Tetraviral (SCRV)","Dengue","HPV","Hepatites A e B","Hepatite A","dTpa","dTpa-VIP","Herpes-zóster recombinante","VSR","VSR (materna)","Nirsevimabe (VSR)","Febre tifoide","BCG","DTPa + VIP","Rotavírus","Covid-19","dT (dupla adulto)"].includes(nome)){
    perguntas.push("Febre ou doença aguda hoje? Febre moderada/grave ou doença aguda: adiar e reagendar (bulas).");
  }
  if(["Hexavalente","Pneumocócica conjugada","Meningocócica B","Meningocócica ACWY","Influenza","HPV","Hepatites A e B","Hepatite A","dTpa","dTpa-VIP","Herpes-zóster recombinante","VSR","VSR (materna)","Nirsevimabe (VSR)","Febre tifoide","DTPa + VIP","dT (dupla adulto)"].includes(nome)){
    perguntas.push(nome==="Meningocócica B"
      ? "Usa anticoagulante ou tem problema de coagulação? Se impedir injeção IM, avaliar se o benefício é claramente maior que o risco."
      : "Usa anticoagulante ou tem problema de coagulação/plaquetas baixas? Aplicar IM com cautela.");
  }
  if(nome==="Influenza"){
    perguntas.push("Alergia grave a ovo? Avaliar a marca: Influvac Tetra® e Vaxigrip Tetra® são contraindicadas nessa reação.");
    perguntas.push("Já teve Guillain-Barré? Avaliar benefício e risco.");
  }
  if(nome==="Febre amarela"){
    perguntas.push("Doença do timo, miastenia grave, timoma ou timectomia? Contraindicada em Stamaril® (bula).");
    perguntas.push("Alergia grave a ovo/proteína de galinha? Stamaril® é contraindicada nessa reação (bula).");
  }
  if(nome==="Tetraviral (SCRV)"){
    perguntas.push("Alergia grave a ovo? Priorix Tetra® e ProQuad® exigem precaução extrema.");
  }
  if(grupo!=="Gestante"&&["Febre amarela","Tríplice viral","Varicela","Tetraviral (SCRV)","Dengue"].includes(nome))
    perguntas.push(nome==="Febre amarela"
      ? "Está grávida? Febre amarela exige avaliação de risco na gestação."
      : "Está grávida? Vacina de vírus vivo atenuado é contraindicada na gestação.");
  if(perguntas.length) return {tipo:"triagem",titulo:"Antes de aplicar, perguntar:",conteudo:perguntas.join(" ")};
  return null;
};

const coadministracaoPorVacina=(nome)=>{
  if(nome==="Febre amarela"){
    return {tipo:"coadministracao",titulo:"Pode aplicar junto?",conteudo:"Em menores de 2 anos, não aplicar no mesmo dia da tríplice viral: intervalo de 30 dias (SBIm)."};
  }
  if(nome==="Tríplice viral"||nome==="Tetraviral (SCRV)"||nome==="Varicela"){
    return {tipo:"coadministracao",titulo:"Pode aplicar junto?",conteudo:"Vivas com sarampo/varicela não aplicadas no mesmo dia: mínimo de 1 mês entre doses; Priorix Tetra® ≥6 semanas, nunca menos de 4 (bulas). Imunoglobulina recente: tríplice viral/tetraviral/varicela adiar ≥3 meses (VZIG 5 meses). Em menores de 2 anos, febre amarela não deve ser aplicada no mesmo dia da tríplice viral; intervalo de 30 dias (SBIm)."};
  }
  if(nome==="Dengue"){
    return {tipo:"coadministracao",titulo:"Pode aplicar junto?",conteudo:"Imunoglobulina recente: esperar ≥6 semanas, de preferência 3 meses (bula). Observar 15 minutos após a dose; 30 minutos se houver alergia grave. Evitar gravidez por 1 mês após a dose."};
  }
  if(nome==="Nirsevimabe (VSR)"||nome==="BCG"){
    if(nome==="Nirsevimabe (VSR)") return {tipo:"coadministracao",titulo:"Pode aplicar junto?",conteudo:"Beyfortus® pode ser aplicado no mesmo dia das vacinas de rotina, em locais diferentes (bula/SBIm). Cirurgia cardíaca com circulação extracorpórea: dose adicional quando estável (bula). Acima de 24 meses, segurança e eficácia não estabelecidas."};
  }
  if(nome==="Herpes-zóster recombinante"){
    return {tipo:"coadministracao",titulo:"Pode aplicar junto?",conteudo:"Coadministração com influenza inativada ou Pneumocócica 23 está prevista na bula; fora dessa lista, não recomendado por falta de dados."};
  }
  if(nome==="VSR"){
    return {tipo:"coadministracao",titulo:"Pode aplicar junto?",conteudo:"18–59 anos: Abrysvo® só com alto risco; Arexvy® a partir de 18 anos (bulas)."};
  }
  if(nome==="VSR (materna)"||nome==="dTpa"){
    return {tipo:"coadministracao",titulo:"Pode aplicar junto?",conteudo:"Respeitar 2 semanas de intervalo entre Abrysvo® e dTpa."};
  }
  if(nome==="dTpa-VIP"){
    return {tipo:"coadministracao",titulo:"Pode aplicar junto?",conteudo:"A partir de 3 anos, só reforço, dose única. Repetição em geral a cada 10 anos (bula)."};
  }
  if(nome==="Febre tifoide"){
    return {tipo:"coadministracao",titulo:"Pode aplicar junto?",conteudo:"A partir de 2 anos, dose única; revacinação em até 3 anos se o risco persistir. Via SC ou IM. Febre aguda adia (bula)."};
  }
  return null;
};

export const avisosDoCard=(nome,opcoes)=>{
  const avisos=[avisoDeContraindicacao(nome,opcoes),triagemPorVacina(nome,opcoes),coadministracaoPorVacina(nome)].filter(Boolean);
  return avisos;
};
