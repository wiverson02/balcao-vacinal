import {useState} from "react";import R from "../data/intervalos.json";import cal from "../data/calendario.json";import {adicionarMesesCalendario} from "../lib";
export default function Intervalos(){
  const [k,setK]=useState(0),[d,setD]=useState("");let out="";
  const hpv3Doses=R[k][0].startsWith("HPV9 20+");
  if(d){const unidade=R[k][3],quantidade=R[k][1],x=unidade==="meses"?adicionarMesesCalendario(d,quantidade):new Date(d+"T12:00");if(unidade==="dias")x.setDate(x.getDate()+quantidade);out="Próxima dose a partir de "+x.toLocaleDateString("pt-BR",{weekday:"long",day:"2-digit",month:"long",year:"numeric"})}
  return(<><h2>Quando voltar?</h2>
    <div className="box"><p>Escolha a vacina e a data da dose aplicada para ver quando agendar a próxima. Intervalo de rotina é o do esquema habitual; intervalo mínimo/atraso é o menor intervalo aceito ao resgatar doses atrasadas.</p>
      {hpv3Doses&&<p className="muted">No esquema de 3 doses a partir dos 20 anos, informe a data da 1ª dose para calcular a 2ª ou a 3ª: 0, 1–2 e 6 meses.</p>}
      <select value={k} onChange={x=>setK(+x.target.value)}>{R.map((r,i)=><option key={i} value={i}>{r[0]} ({r[2]})</option>)}</select> <input type="date" value={d} onChange={x=>setD(x.target.value)}/><div className="res">{out}</div>
      {R[k][4]&&<div className="warn" role="note"><b>Atenção:</b> {R[k][4]}</div>}</div>
    <div className="box"><b>Coadministração</b><p>Vacinas inativadas podem ser aplicadas no mesmo dia ou com qualquer intervalo entre elas. Duas vacinas de vírus vivos atenuados injetáveis devem ser aplicadas no mesmo dia ou com intervalo mínimo de 30 dias.</p></div>
    <div className="box"><b>Atraso e esquemas de resgate (SBIm criança 2026/27)</b><p className="muted">Planeje a recuperação o quanto antes, respeitando os intervalos mínimos, os limites de idade e as particularidades de cada produto. Consulte a nota técnica SBIm de 11/03/2026, a bula e o manual do PNI; quando a fonte não esclarecer a conduta, confirme antes de aplicá-la.</p>
      {Object.entries(cal.privada.resgateCrianca).map(([n,t])=><p key={n}><b>{n}:</b> {t}</p>)}</div>
    <div className="box"><b>Intervalos de referência</b><table><tbody>{R.map((r,i)=><tr key={i}><td>{r[0]}</td><td>{r[2]}{r[4]&&<small className="muted"><br/>{r[4]}</small>}</td></tr>)}</tbody></table></div></>);
}
