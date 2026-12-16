import {useEffect,useState} from "react";
import meta from "./data/meta.json";
import { Analytics } from "@vercel/analytics/react";
import Inicio from "./views/Inicio";import Calendario from "./views/Calendario";import Guia from "./views/Guia";
import Caderneta from "./views/Caderneta";import Materiais from "./views/Materiais";
const Privada=()=><Calendario modo="privada"/>,Sus=()=><Calendario modo="sus"/>;
const ABAS=[["inicio","Início",Inicio],["privada","Particular",Privada],["sus","SUS",Sus],["guia","Buscar vacina",Guia],["caderneta","O que está atrasado?",Caderneta],["materiais","Materiais",Materiais]];
const lerHash=()=>(typeof location!=="undefined"?location.hash.slice(1):"")||"inicio";
export default function App(){
  const [h,setH]=useState(lerHash);
  useEffect(()=>{const f=()=>{setH(lerHash());window.scrollTo(0,0)};window.addEventListener("hashchange",f);return()=>window.removeEventListener("hashchange",f)},[]);
  const aba=ABAS.find(x=>x[0]===h)||ABAS[0],View=aba[2];
  return(<><header><div className="top"><a href="#inicio"><div className="logo">+</div><b>Balcão Vacinal</b></a></div>
    <nav>{ABAS.map(([id,nome])=><a key={id} href={"#"+id} className={id===aba[0]?"on":""}>{nome}</a>)}</nav></header>
    <main><View/></main>
    <footer>SBIm 2026/27 · PNI 2026 · atualizado em {new Date(meta.atualizadoEm+"T12:00").toLocaleDateString("pt-BR")} · não substitui a avaliação profissional</footer>
    <Analytics/></>);
}
