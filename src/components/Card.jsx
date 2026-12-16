import "./Card.css";
import {useRef,useState} from "react";
import produtos from "../data/produtos.json";
import {rotularCard} from "../lib/rotulosCard";
import {resolverBeneficio} from "../lib";
import {avisosDoCard} from "../lib/avisosCard";
import FichaPiloto from "./FichaPiloto";
import {fichaPorCard} from "../data/fichas_piloto";
import {recomendacoesParaCard} from "../lib/condicoesSaude";
const TIPOS_EXTRA=new Set(["alerta","nota","esquema","contraindicacao","triagem","coadministracao"]);
function ConteudoGuia({dados}){
  if(!dados)return null;
  const campos = [
    ["Rede", dados.rede === "pni" ? "PNI" : dados.rede === "privada" ? "Rede privada" : dados.rede === "ambas" ? "PNI e rede privada" : dados.rede],
    ["Faixa etária", dados.faixa_etaria],
    ["Esquema de doses", dados.esquema_doses],
    ["Indicações", dados.indicacoes],
    ["Diferenciais clínicos", dados.diferenciais_clinicos],
  ];
  return <>{campos
    .filter(([, valor]) => Array.isArray(valor) ? valor.length > 0 : Boolean(valor))
    .map(([titulo, valor]) => (
      <p className="guia-detalhe" key={titulo}>
        <b>{titulo}:</b> {Array.isArray(valor) ? valor.join("; ") : valor}
      </p>
    ))}</>;
}
export default function Card({v,privado,produtoKey,marcas,diferencial_sus,beneficio,extras,dadosGuia,grupo="padrao",diferencialNoCorpo=false,semAvisos=false,fichaGuia=false,idadeTexto="",marcaInicial="",recomendacoesCondicao=[]}){
  const k=produtoKey||v[0],c=privado&&produtos.CN[k];
  const [drawerAberta,setDrawerAberta]=useState(false);
  const botaoFicha=useRef(null);
  const camposCard=v[4]??{};
  const contraindicadaGestacao=grupo==="Gestante"&&/^Contraindicada na gestação\b/i.test(v[2]);
  const gripeIdoso=privado&&grupo==="Idoso"&&k==="Influenza";
  const textoMarcas=marcas??camposCard.marcas??dadosGuia?.nome_comercial??c?.marcas;
  const textoDiferencial=gripeIdoso?"":diferencial_sus??camposCard.diferencial_sus??dadosGuia?.diferenciais_clinicos?.join("; ")??c?.diferencial_sus;
  const textoBeneficio=gripeIdoso?"":resolverBeneficio(grupo,beneficio,camposCard.beneficio,dadosGuia?.beneficio,c?.beneficio);
  const blocos=[...(extras??dadosGuia?.extras??v[3]??[]),...(semAvisos?[]:avisosDoCard(k,{privado:Boolean(privado),grupo}))];
  const ficha=fichaPorCard(k);
  const fecharDrawer=()=>{setDrawerAberta(false);requestAnimationFrame(()=>botaoFicha.current?.focus())};
  const abrirDrawer=()=>setDrawerAberta(true);
  return(<article className={`c${contraindicadaGestacao?" contraindicada-gestacao":""}`}><div className="card-heading"><b>{v[0]}</b>{contraindicadaGestacao&&<span className="selo-gestacao">Não aplicar na gestação</span>}{textoDiferencial&&!diferencialNoCorpo&&<span className="diferencial">{textoDiferencial}</span>}<small>{v[1]}</small></div>
    {textoDiferencial&&diferencialNoCorpo&&<div className="guia-detalhe card-diferencial">{textoDiferencial}</div>}
    {recomendacoesCondicao.map((recomendacao)=>(
      <div className={`condicao-card condicao-${recomendacao.tipo}`} key={`${recomendacao.condicao}-${recomendacao.card}`}>
        <b>{recomendacao.selo}</b>
        <span>{recomendacao.linha}</span>
      </div>
    ))}
    <p>{v[2]}</p>
    {textoMarcas&&<p className="cm"><span className="pill">Nomes comerciais</span>{textoMarcas}</p>}
    {textoBeneficio&&<p className="beneficio"><b>💡 Por que recomendar:</b> {textoBeneficio}</p>}
    <ConteudoGuia dados={dadosGuia}/>
    {blocos.filter(x=>x&&TIPOS_EXTRA.has(x.tipo)&&x.titulo&&x.conteudo).map((x,i)=>(x.tipo==="triagem"||x.tipo==="coadministracao"
      ?<details className={`extra extra-${x.tipo}`} key={`${x.tipo}-${i}`}><summary>{x.titulo}</summary><p>{x.conteudo}</p></details>
      :<div className={`extra extra-${x.tipo}`} key={`${x.tipo}-${i}`}><b>{x.titulo}</b><p>{x.conteudo}</p></div>))}
    {ficha && fichaGuia && <FichaPiloto card={k} marcaInicial={marcaInicial}/>}
    {ficha && !fichaGuia && <button ref={botaoFicha} type="button" className="botao-ficha" onClick={abrirDrawer}>Bula resumida</button>}
    {drawerAberta && ficha && <div className="ficha-overlay" role="presentation" onClick={(evento)=>{if(evento.target===evento.currentTarget)fecharDrawer()}}><section role="dialog" aria-modal="true" aria-label={`Bula resumida de ${v[0]}`}><FichaPiloto card={k} marcaInicial={marcaInicial} drawer idadeTexto={idadeTexto} onClose={fecharDrawer}/></section></div>}
  </article>);
}
export const Lista=({itens,privado,grupo="padrao",rotular=false,diferencialNoCorpo=false,semMarcas=[],idadeTexto="",idadeMeses,condicoesAtivas=[]})=>{
  const cards=itens.map((v,i)=>({
    v,
    i,
    recomendacoes:recomendacoesParaCard(v[0],{condicoesAtivas,grupo,idadeMeses,privado}),
  }));
  cards.sort((a,b)=>{
    const aRecomendada=a.recomendacoes.some((item)=>item.tipo==="recomendada")?1:0;
    const bRecomendada=b.recomendacoes.some((item)=>item.tipo==="recomendada")?1:0;
    return bRecomendada-aRecomendada||a.i-b.i;
  });
  return <div className="grid">{cards.map(({v,i,recomendacoes})=>(
    <Card key={i} v={rotular?rotularCard(v[0],v):v} produtoKey={v[0]} privado={privado} grupo={grupo} diferencialNoCorpo={diferencialNoCorpo} marcas={semMarcas.includes(v[0])?"":undefined} idadeTexto={idadeTexto} recomendacoesCondicao={recomendacoes}/>
  ))}</div>;
};
