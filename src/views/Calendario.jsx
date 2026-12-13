import {useState} from "react";import cal from "../data/calendario.json";import Card,{Lista} from "../components/Card";
import {rotularCard} from "../lib/rotulosCard";
const GR=["Criança","Adolescente","Adulto","Idoso","Gestante"];
const PNEUMO_GUIA={marcas:"Prevenar 20® (Pfizer)",diferencial_sus:"Pneumo 20 (20 tipos)",beneficio:"Protege contra 20 tipos de pneumococo, causadores de pneumonia, meningite e infecção no sangue. Quem já recebeu Pneumo 10 pode se beneficiar de doses adicionais de Pneumo 20."};
export default function Calendario({modo}){
  const s=modo==="sus",d=s?cal.sus:cal.privada,[g,setG]=useState("Criança"),[a,setA]=useState(0),F=d.crianca,R=!s&&g!=="Criança"&&d.resgateGrupos[g];
  const itens=!s&&g==="Criança"&&F[a][0]==="Ao nascer"?F[a][1].filter(v=>v[0]!=="Nirsevimabe (VSR)"):F[a][1];
  const itensCrianca=(
    <div className="grid">{itens.map((v,i)=>{
      const pneumo=!s&&v[0]==="Pneumocócica conjugada",campos=v[4];
      const dose=pneumo&&F[a][0]==="2 meses"?[...v.slice(0,2),"1ª dose. Esquema 3+1: 2, 4 e 6 meses + reforço entre 12 e 15 meses.",v[3],campos]:v;
      const ajustesPneumo=pneumo?{...PNEUMO_GUIA,marcas:campos?.marcas??PNEUMO_GUIA.marcas,diferencial_sus:campos?.diferencial_sus??PNEUMO_GUIA.diferencial_sus,beneficio:campos?.beneficio??PNEUMO_GUIA.beneficio}:{};
      return <Card key={i} v={!s?rotularCard(v[0],dose):dose} produtoKey={v[0]} privado={!s} diferencialNoCorpo={!s} {...ajustesPneumo}/>;
    })}</div>
  );
  return(<><h2>{s?"Vacinas do SUS":"Vacinas no particular"}</h2>
    <div className="chips">{GR.map(x=><button key={x} className={x===g?"on":""} onClick={()=>setG(x)}>{x}</button>)}</div>
    {g==="Criança"?<><div className="tabs">{F.map((f,i)=><button key={f[0]} className={i===a?"on":""} onClick={()=>setA(i)}>{f[0]}</button>)}</div><h2>{F[a][0]}</h2>{itensCrianca}</>:<Lista itens={d.grupos[g]} privado={!s} rotular={!s} diferencialNoCorpo={!s}/>}
    {R&&<div className="box"><b>Atraso e esquemas incompletos (SBIm {g.toLowerCase()} 2026/27)</b>{R.map((x,i)=><p key={i}><b>{x[0]}:</b> {x[1]}</p>)}</div>}
    {!s&&g==="Gestante"&&<div className="warn">Tríplice viral, varicela, dengue e HPV não devem ser aplicadas na gestação. Tríplice viral, varicela e HPV podem ser feitas no puerpério e na amamentação; a dengue é contraindicada também em lactantes. A febre amarela só entra em situação de risco, com avaliação médica.</div>}
    {s&&<a className="lk" href="https://www.gov.br/saude/pt-br/vacinacao/calendario" target="_blank" rel="noopener noreferrer"><b>Calendário Nacional de Vacinação</b><span>Ministério da Saúde</span></a>}</>);
}
