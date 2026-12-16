import {useState} from "react";import cal from "../data/calendario.json";import Card,{Lista} from "../components/Card";
import {rotularCard} from "../lib/rotulosCard";
import AvisoPacientesEspeciais from "../components/AvisoPacientesEspeciais";
import ResgateHPV from "../components/ResgateHPV";
const GR_PRIVADA=["Criança","Prematuro","Adolescente","Adulto","Idoso","Gestante"],GR_SUS=["Criança","Adolescente","Jovem","Adulto","Idoso","Gestante"];
const PNEUMO_GUIA={marcas:"Prevenar 20® (Pfizer)",diferencial_sus:"Pneumo 20 (20 tipos)",beneficio:"Protege contra 20 tipos de pneumococo, causadores de pneumonia, meningite e infecção no sangue. Quem já recebeu Pneumo 10 pode se beneficiar de doses adicionais de Pneumo 20."};
export default function Calendario({modo}){
  const s=modo==="sus",d=s?cal.sus:cal.privada,GR=s?GR_SUS:GR_PRIVADA,[g,setG]=useState("Criança"),[a,setA]=useState(0),F=d.crianca,R=!s&&g!=="Criança"&&d.resgateGrupos[g];
  const itens=F[a][1];
  const itensCrianca=<div className="grid">{itens.map((v,i)=>{const pneumo=!s&&v[0]==="Pneumocócica conjugada",campos=v[4],dose=pneumo&&F[a][0]==="2 meses"?[...v.slice(0,2),"1ª dose. Esquema 3+1: 2, 4 e 6 meses + reforço entre 12 e 15 meses.",v[3],campos]:v,ajustesPneumo=pneumo?{...PNEUMO_GUIA,marcas:campos?.marcas??PNEUMO_GUIA.marcas,diferencial_sus:campos?.diferencial_sus??PNEUMO_GUIA.diferencial_sus,beneficio:campos?.beneficio??PNEUMO_GUIA.beneficio}:{};return <Card key={i} v={!s?rotularCard(v[0],dose):dose} produtoKey={v[0]} privado={!s} grupo={g} diferencialNoCorpo={!s} {...ajustesPneumo}/>})}</div>;
  return(<><h2>{s?"Vacinas do SUS":"Vacinas no particular"}</h2>
    <div className="chips">{GR.map(x=><button key={x} className={x===g?"on":""} onClick={()=>setG(x)}>{x}</button>)}</div>
    <AvisoPacientesEspeciais grupo={g}/>
    {s&&g==="Adolescente"&&<ResgateHPV/>}
    {g==="Criança"?<><div className="tabs">{F.map((f,i)=><button key={f[0]} className={i===a?"on":""} onClick={()=>setA(i)}>{f[0]}</button>)}</div><h2>{F[a][0]}</h2>{itensCrianca}</>:g==="Prematuro"?<div className="box"><b>Prematuro — SBIm 2026/27</b>{d.prematuro.map(([titulo,texto])=><p key={titulo}><b>{titulo}:</b> {texto}</p>)}</div>:<Lista itens={!s&&g==="Adolescente"?d.grupos[g].filter(v=>v[0]!=="VSR"):d.grupos[g]} privado={!s} grupo={g} rotular={!s} diferencialNoCorpo={!s} semMarcas={!s&&g==="Idoso"?["Influenza"]:[]}/>}
    {R&&g==="Gestante"?<><h3>Orientações especiais e esquemas de resgate</h3><div className="grid">{R.map(([titulo,texto])=><Card key={titulo} v={[titulo,"",texto]} semAvisos/>)}</div></>:R&&<div className="box"><b>Atraso e esquemas incompletos (SBIm {g.toLowerCase()} 2026/27)</b>{R.map((x,i)=><p key={i}><b>{x[0]}:</b> {x[1]}</p>)}</div>}
    {s&&<a className="lk" href="https://www.gov.br/saude/pt-br/vacinacao/calendario" target="_blank" rel="noopener noreferrer"><b>Calendário Nacional de Vacinação</b><span>Ministério da Saúde</span></a>}</>);
}
