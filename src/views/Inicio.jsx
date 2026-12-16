import {useEffect,useState} from "react";import cal from "../data/calendario.json";import {Lista} from "../components/Card";
import {txtIdade,TP,TS,faixa,grupo,idadeMeses} from "../lib";
import ResgateHPV from "../components/ResgateHPV";
import {recomendacoesParaCard} from "../lib/condicoesSaude";
import dadosCondicoesSaude from "../data/condicoes_saude.json";
const NIRSEVIMABE=cal.privada.crianca[0][1].filter(v=>v[0]==="Nirsevimabe (VSR)");
const CONDICOES_SAUDE=dadosCondicoesSaude.condicoes;
export default function Inicio(){
  const estadoInicial=()=>{try{return JSON.parse(sessionStorage.getItem("balcao-atendimento")||"{}")}catch{return {}}};
  const salvo=estadoInicial();
  const [a,setA]=useState(salvo.a??""),[e,setE]=useState(salvo.e??""),[gest,setGest]=useState(Boolean(salvo.gest)),[sus,setSus]=useState(Boolean(salvo.sus));
  const [mostrarCondicoes,setMostrarCondicoes]=useState(false),[condicoesAtivas,setCondicoesAtivas]=useState([]);
  useEffect(()=>{sessionStorage.setItem("balcao-atendimento",JSON.stringify({a,e,gest,sus}))},[a,e,gest,sus]);
  const m=idadeMeses(a,e,"");let res=null;
  if(m!==null){
    if(m<0||m>1440)res=<div id="idade-error" className="warn error" role="alert">Confira a idade ou a data informada.</div>;
    else{const d=sus?cal.sus:cal.privada,k=faixa(m,sus?TS:TP),g=sus&&!gest&&m>=240&&m<300?"Jovem":grupo(m,gest),base=g==="Criança"?d.crianca[k][1]:d.grupos[g],nirsevimabe=g==="Criança"&&k===0&&!base.some(v=>v[0]==="Nirsevimabe (VSR)")?NIRSEVIMABE:[],baseComNirsevimabe=[...base,...nirsevimabe],basePorIdade=!sus&&g==="Idoso"&&m>=732?baseComNirsevimabe.filter(v=>v[0]!=="Dengue"):baseComNirsevimabe,itensPorIdade=!sus&&g==="Adolescente"&&m<216?basePorIdade.filter(v=>v[0]!=="VSR"):basePorIdade,itens=sus&&g==="Criança"&&m>=72?itensPorIdade.filter(v=>!/^Influenza/.test(v[0])):itensPorIdade,resgate=!sus&&g==="Criança"?Object.entries(cal.privada.resgateCrianca).filter(([n])=>(n!=="Nirsevimabe (VSR)"||k===0)&&d.crianca.slice(0,k+1).some(f=>f[1].some(v=>v[0]===n))):[],resumo=[txtIdade(m),g,g==="Criança"?`faixa ${d.crianca[k][0]}`:null].filter(Boolean).join(" · ");
      const recomendaPneumoAdolescente=!sus&&g==="Adolescente"&&!itens.some((v)=>v[0]==="Pneumocócica conjugada")&&recomendacoesParaCard("Pneumocócica conjugada",{condicoesAtivas,grupo:g,idadeMeses:m,privado:true}).length>0;
      const itensExibidos=recomendaPneumoAdolescente?[...itens,["Pneumocócica conjugada","Doenças pneumocócicas","VPC20 recomendada para essa condição."]]:itens;
      res=<><div className="chips"><button className={sus?"":"on"} onClick={()=>setSus(false)}>Particular</button><button className={sus?"on":""} onClick={()=>{setSus(true);setCondicoesAtivas([]);setMostrarCondicoes(false)}}>SUS</button></div>
        <div className="res">{resumo}</div>
        <div className="warn">Estas são as doses da faixa atual. Confira na caderneta o que ficou atrasado.</div>{sus&&<ResgateHPV idadeMeses={m}/>}<Lista itens={itensExibidos} privado={!sus} grupo={g} rotular={!sus} diferencialNoCorpo={!sus} semMarcas={!sus&&g==="Idoso"?["Influenza"]:[]} idadeTexto={txtIdade(m)} idadeMeses={m} condicoesAtivas={sus?[]:condicoesAtivas}/>{resgate.length>0&&<div className="box"><b>Atraso e esquemas de resgate (SBIm criança 2026/27)</b>{resgate.map(([n,t])=><p key={n}><b>{n}:</b> {t}</p>)}</div>}</>;}
  }
  return(<><div className="box hero"><h1>Qual a idade do paciente?</h1><p>Informe a idade em anos e meses para ver as vacinas da faixa.</p>
    <div className="ln"><label>Anos<input type="number" min="0" inputMode="numeric" value={a} aria-invalid={m!==null&&(m<0||m>1440)} aria-describedby={m!==null&&(m<0||m>1440)?"idade-error":undefined} onChange={x=>setA(x.target.value)}/></label>
    <label>Meses<input type="number" min="0" inputMode="numeric" value={e} aria-invalid={m!==null&&(m<0||m>1440)} aria-describedby={m!==null&&(m<0||m>1440)?"idade-error":undefined} onChange={x=>setE(x.target.value)}/></label></div>
    <label className="gst"><input type="checkbox" checked={gest} onChange={x=>setGest(x.target.checked)}/> Paciente gestante</label>
    {!sus&&<><button type="button" className="condicoes-toggle" aria-expanded={mostrarCondicoes} aria-controls="seletor-condicoes-saude" onClick={()=>setMostrarCondicoes((aberto)=>!aberto)}>Tem alguma condição de saúde?</button>
    <div className="condicoes-seletor" id="seletor-condicoes-saude" role="group" aria-label="Condições de saúde" hidden={!mostrarCondicoes}>
      {CONDICOES_SAUDE.map((condicao)=><button key={condicao.id} type="button" aria-pressed={condicoesAtivas.includes(condicao.id)} onClick={()=>setCondicoesAtivas((ativas)=>ativas.includes(condicao.id)?ativas.filter((id)=>id!==condicao.id):[...ativas,condicao.id])}>{condicao.rotulo}</button>)}
    </div></>}</div>
    {res}</>);
}
