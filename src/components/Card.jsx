import "./Card.css";
import produtos from "../data/produtos.json";
import {rotularCard} from "../lib/rotulosCard";
import {resolverBeneficio} from "../lib";
import {avisosDoCard} from "../lib/avisosCard";
const TIPOS_EXTRA=new Set(["alerta","nota","esquema","contraindicacao"]);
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
export default function Card({v,privado,produtoKey,marcas,diferencial_sus,beneficio,extras,dadosGuia,grupo="padrao",diferencialNoCorpo=false,semAvisos=false}){
  const k=produtoKey||v[0],c=privado&&produtos.CN[k];
  const camposCard=v[4]??{};
  const textoMarcas=marcas??camposCard.marcas??dadosGuia?.nome_comercial??c?.marcas;
  const textoDiferencial=diferencial_sus??camposCard.diferencial_sus??dadosGuia?.diferenciais_clinicos?.join("; ")??c?.diferencial_sus;
  const textoBeneficio=resolverBeneficio(grupo,beneficio,camposCard.beneficio,dadosGuia?.beneficio,c?.beneficio);
  const blocos=[...(extras??dadosGuia?.extras??v[3]??[]),...(semAvisos?[]:avisosDoCard(k,{privado:Boolean(privado),grupo}))];
  return(<article className="c"><div className="card-heading"><b>{v[0]}</b>{textoDiferencial&&!diferencialNoCorpo&&<span className="diferencial">{textoDiferencial}</span>}<small>{v[1]}</small></div>
    {textoDiferencial&&diferencialNoCorpo&&<div className="guia-detalhe card-diferencial">{textoDiferencial}</div>}
    <p>{v[2]}</p>
    {textoMarcas&&<p className="cm"><span className="pill">Nomes comerciais</span>{textoMarcas}</p>}
    {textoBeneficio&&<p className="beneficio"><b>💡 Por que recomendar:</b> {textoBeneficio}</p>}
    <ConteudoGuia dados={dadosGuia}/>
    {blocos.filter(x=>x&&TIPOS_EXTRA.has(x.tipo)&&x.titulo&&x.conteudo).map((x,i)=><div className={`extra extra-${x.tipo}`} key={`${x.tipo}-${i}`}><b>{x.titulo}</b><p>{x.conteudo}</p></div>)}
  </article>);
}
export const Lista=({itens,privado,grupo="padrao",rotular=false,diferencialNoCorpo=false,semMarcas=[]})=><div className="grid">{itens.map((v,i)=><Card key={i} v={rotular?rotularCard(v[0],v):v} produtoKey={v[0]} privado={privado} grupo={grupo} diferencialNoCorpo={diferencialNoCorpo} marcas={semMarcas.includes(v[0])?"":undefined}/>)}</div>;
