import cal from "./data/calendario.json";
// Idade em meses a partir da data de nascimento (AAAA-MM-DD).
export const meses=(d)=>{const n=new Date(),b=new Date(d+"T12:00");let m=(n.getFullYear()-b.getFullYear())*12+n.getMonth()-b.getMonth();const ultimoDia=new Date(n.getFullYear(),n.getMonth()+1,0).getDate();if(n.getDate()<Math.min(b.getDate(),ultimoDia))m--;return m};
export const adicionarMesesCalendario=(data,quantidade)=>{
  const d=new Date(data+"T12:00");
  if(Number.isNaN(d.getTime()))return d;
  const dia=d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth()+quantidade);
  d.setDate(Math.min(dia,new Date(d.getFullYear(),d.getMonth()+1,0).getDate()));
  return d;
};
export const txtIdade=(m)=>m<24?`${m} meses`:m<144?`${Math.floor(m/12)} anos e ${m%12} meses`:`${Math.floor(m/12)} anos`;
// Idade mínima (em meses) de cada faixa da criança. Vem do próprio calendario.json (3º item de cada faixa),
// então não existe mais uma tabela separada para manter em sincronia: rede privada (TP) e SUS (TS).
export const TP=cal.privada.crianca.map(f=>f[2]),TS=cal.sus.crianca.map(f=>f[2]);
export const faixa=(m,T)=>T.reduce((k,t,i)=>m>=t?i:k,0);
export const grupo=(m,gest)=>gest&&m>=132?"Gestante":m>=720?"Idoso":m>=240?"Adulto":m>=132?"Adolescente":"Criança";
export const idadeMeses=(a,e,n)=>n?meses(n):a===""&&e===""?null:(+a||0)*12+(+e||0);

export function resolverBeneficio(publico,...fontes){
  const chave=String(publico??"padrao").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
  for(const fonte of fontes){
    if(typeof fonte==="string")return fonte;
    if(!fonte||typeof fonte!=="object"||Array.isArray(fonte))continue;
    const especifico=fonte[chave];
    if(typeof especifico==="string"&&especifico.trim())return especifico;
    if(typeof fonte.padrao==="string"&&fonte.padrao.trim())return fonte.padrao;
  }
  return undefined;
}
