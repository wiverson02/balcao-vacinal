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

// Gardasil 9: o esquema do app segue a SBIm, que vai além do licenciamento em bula.
export function avisoDeLicenciamento(nome,{privado=false,grupo="padrao"}={}){
  if(nome!=="HPV"||!privado||grupo==="Gestante")return null;
  return {
    tipo:"nota",
    titulo:"Gardasil 9®: esquema SBIm além da bula",
    conteudo:"O esquema do app segue a SBIm, além da bula. A bula licencia a vacina de 9 a 45 anos e o esquema de 2 doses só de 9 a 14 anos (2ª dose entre 5 e 13 meses; se aplicada antes de 5 meses, a 3ª dose é obrigatória). Acima de 45 anos: fora do licenciamento, decisão compartilhada.",
  };
}

export function contextoPNI(nome,{privado=false,grupo="padrao"}={}){
  if(!privado||grupo==="Gestante"&&nome==="HPV")return null;
  const notas={
    "Meningocócica ACWY":"PNI: ACWY para adolescentes de 11 a 14 anos.",
    Dengue:"PNI: Qdenga® de 10 a 14 anos, 2 doses (0-3 meses).",
    "Pneumocócica conjugada":"PNI: VPC20 a partir de 85 anos conforme histórico; de 60 a 84 anos, estratégia especial para acamados ou institucionalizados e pessoas com condições clínicas elegíveis na RIE.",
    HPV:"PNI: dose única aos 9-14 anos; grupos prioritários incluem usuários de PrEP a partir de 15 anos, pessoas em situação de violência sexual, papilomatose respiratória recorrente a partir dos 2 anos e mulheres tratadas por excisão de lesões cervicais de alto grau, sem limite de idade para este último grupo. Consulte os critérios vigentes.",
    dTpa:"PNI: também indicada para profissionais de saúde e puérperas, conforme critérios do programa.",
  };
  return notas[nome]?{tipo:"nota",titulo:"Contexto PNI",conteudo:notas[nome]}:null;
}

export const avisosDoCard=(nome,opcoes)=>[avisoDeContraindicacao(nome,opcoes),avisoDeLicenciamento(nome,opcoes),contextoPNI(nome,opcoes)].filter(Boolean);
