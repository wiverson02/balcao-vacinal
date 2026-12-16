import {useEffect,useState} from "react";
import Card from "./Card";

export default function ResgateHPV({idadeMeses}){
  const [expirado,setExpirado]=useState(()=>Date.now()>=new Date(2027,0,1).getTime());
  useEffect(()=>{
    let timer;
    const agendar=()=>{
      const restante=new Date(2027,0,1).getTime()-Date.now();
      if(restante<=0){setExpirado(true);return}
      timer=setTimeout(agendar,Math.min(restante,2147483647));
    };
    agendar();
    return ()=>clearTimeout(timer);
  },[]);
  if(expirado||(idadeMeses!==undefined&&(idadeMeses<180||idadeMeses>=240)))return null;
  return <Card v={["Resgate HPV no SUS","Adolescentes e jovens de 15 a 19 anos","Estratégia temporária para quem ainda não possui registro de vacinação contra HPV. Válida até 31/12/2026."]}/>;
}
