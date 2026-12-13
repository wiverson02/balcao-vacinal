import {useState} from "react";import cal from "../data/calendario.json";import {Lista} from "../components/Card";
import {txtIdade,TP,TS,faixa,grupo,idadeMeses} from "../lib";
export default function Inicio(){
  const [a,setA]=useState(""),[e,setE]=useState(""),[gest,setGest]=useState(false),[sus,setSus]=useState(false);
  const m=idadeMeses(a,e,"");let res=null;
  if(m!==null){
    if(m<0||m>1440)res=<div id="idade-error" className="warn error" role="alert">Confira a idade ou a data informada.</div>;
    else{const d=sus?cal.sus:cal.privada,k=faixa(m,sus?TS:TP),g=grupo(m,gest),itens=g==="Criança"?d.crianca[k][1]:d.grupos[g];
      res=<><div className="chips"><button className={sus?"":"on"} onClick={()=>setSus(false)}>Particular</button><button className={sus?"on":""} onClick={()=>setSus(true)}>SUS</button></div>
        <div className="res">{txtIdade(m)} · {g}{g==="Criança"&&` · faixa ${d.crianca[k][0]}`}</div>
        <div className="warn">Estas são as doses da faixa atual. Confira na caderneta o que ficou atrasado.</div><Lista itens={itens} privado={!sus}/></>;}
  }
  return(<><div className="box hero"><h1>Qual a idade do paciente?</h1><p>Informe a idade em anos e meses para ver as vacinas da faixa.</p>
    <div className="ln"><label>Anos<input type="number" min="0" inputMode="numeric" value={a} aria-invalid={m!==null&&(m<0||m>1440)} aria-describedby={m!==null&&(m<0||m>1440)?"idade-error":undefined} onChange={x=>setA(x.target.value)}/></label>
    <label>Meses<input type="number" min="0" inputMode="numeric" value={e} aria-invalid={m!==null&&(m<0||m>1440)} aria-describedby={m!==null&&(m<0||m>1440)?"idade-error":undefined} onChange={x=>setE(x.target.value)}/></label></div>
    <label className="gst"><input type="checkbox" checked={gest} onChange={x=>setGest(x.target.checked)}/> Paciente gestante</label></div>
    {res}</>);
}
