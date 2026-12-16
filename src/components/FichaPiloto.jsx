import { useEffect, useRef, useState } from "react";
import { fichaPorCard } from "../data/fichas_piloto";
import "./FichaPiloto.css";

function Linha({ titulo, valor }) {
  if (!valor || (Array.isArray(valor) && valor.length === 0)) return null;
  return (
    <div className="ficha-linha">
      <b>{titulo}</b>
      {Array.isArray(valor) ? <ul>{valor.map((item, i) => <li key={i}>{item}</li>)}</ul> : <p>{valor}</p>}
    </div>
  );
}

function RodapeFicha({ marca, drawer = false, voltarAoGuia = false }) {
  const aprovacao = marca.fonte.data_aprovacao;
  const abrirNoGuia = () => {
    if (drawer) {
      sessionStorage.setItem("balcao-guia-ficha", marca.produto);
      const busca = marca.produto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\w]+/g, " ").trim().toLower();
      sessionStorage.setItem("balcao-guia-busca", busca);
    }
    if (drawer && location.hash !== "#guia") {
      sessionStorage.setItem("balcao-voltar-atendimento", location.hash || "#inicio");
    }
    location.hash = "guia";
  };
  return (
    <div className="ficha-rodape">
      <div>
        <b>{marca.produto}</b> · {marca.fabricante}
        <small>Data de aprovação Anvisa: {aprovacao}</small>
      </div>
      <div className="ficha-acoes">
        {drawer && voltarAoGuia && <button type="button" className="link-ficha" onClick={abrirNoGuia}>abrir no Guia</button>}
        <a
          className="botao-bula"
          href={marca.fonte.arquivo}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Bula completa (PDF) de ${marca.produto}, ${marca.fabricante}`}
        >
          Bula completa (PDF)
        </a>
      </div>
    </div>
  );
}

export default function FichaPiloto({ card, marcaInicial, drawer = false, idadeTexto = "", onClose }) {
  const ficha = fichaPorCard(card);
  const indiceInicial = Math.max(0, (ficha?.marcas || []).findIndex((m) => m.produto === marcaInicial));
  const [marcaIndex, setMarcaIndex] = useState(indiceInicial);
  const [recolhida, setRecolhida] = useState(false);
  const closeRef = useRef(null);

  useEffect(() => {
    if (!drawer) return;
    closeRef.current?.focus();
  }, [drawer]);

  useEffect(() => {
    const fecharEsc = (evento) => {
      if (drawer && evento.key === "Escape") onClose?.();
    };
    document.addEventListener("keydown", fecharEsc);
    return () => document.removeEventListener("keydown", fecharEsc);
  }, [drawer, onClose]);

  if (!ficha) return null;
  const marca = ficha.marcas[marcaIndex] || ficha.marcas[0];
  const trocarMarca = (index) => {
    setMarcaIndex(index);
    setRecolhida(false);
  };

  return (
    <section className={`ficha-piloto${drawer ? " ficha-drawer" : ""}${recolhida ? " recolhida" : ""}`} aria-label="Ficha resumida de bula">
      {drawer && <button ref={closeRef} type="button" className="ficha-fechar" aria-label="Fechar ficha" onClick={onClose}>×</button>}
      {drawer && (
        <button type="button" className="link-ficha ficha-voltar" onClick={() => {
          const destino = sessionStorage.getItem("balcao-voltar-atendimento") || "#inicio";
          location.hash = destino.replace(/^#/, "");
        }}>voltar ao atendimento</button>
      )}
      {ficha.selo && <div className="ficha-selo">{ficha.selo}</div>}
      {ficha.comparativo && <p className="ficha-comparativo">{ficha.comparativo}</p>}
      {ficha.marcas.length > 1 && (
        <div className="ficha-abas" role="tablist" aria-label="Marcas">
          {ficha.marcas.map((opcao, index) => (
            <button
              key={opcao.produto}
              type="button"
              role="tab"
              aria-selected={index === marcaIndex}
              className={index === marcaIndex ? "ativa" : ""}
              onClick={() => trocarMarca(index)}
            >
              {opcao.produto}
            </button>
          ))}
        </div>
      )}
      {!recolhida && (
        <>
          <h3>Pode aplicar hoje?</h3>
          <Linha titulo="Contraindicações" valor={marca.contraindicacoes} />
          <Linha titulo="Triagem" valor={marca.triagem} />
          <Linha titulo="Aplicação e triagem" valor={`${marca.via} Doença febril aguda e trombocitopenia/anticoagulante seguem a conduta acima.`} />
          {idadeTexto && <p className="idade-esquema"><b>Idade informada:</b> {idadeTexto}</p>}
          <Linha titulo="Esquema" valor={marca.esquema} />
          <details>
            <summary>Reações esperadas e conduta</summary>
            <Linha titulo="" valor={marca.reacoes_conduta} />
          </details>
          <details>
            <summary>Conservação e preparo</summary>
            <Linha titulo="" valor={marca.conservacao_preparo} />
          </details>
          <details>
            <summary>Excipientes de triagem</summary>
            <Linha titulo="" valor={marca.excipientes_triagem} />
          </details>
          <details>
            <summary>Fonte e rastreio</summary>
            <Linha titulo="Fonte" valor={`${marca.fonte.tipo} — ${marca.fabricante}. Data de revisão: ${marca.fonte.data_revisao}.`} />
            <Linha titulo="Origem oficial registrada" valor={marca.fonte.url_origem} />
          </details>
          <Linha titulo="Coadministração" valor={marca.coadministracao} />
          {marca.sbim.length > 0 && <Linha titulo="(SBIm)" valor={marca.sbim} />}
        </>
      )}
      <button type="button" className="link-ficha recolher" onClick={() => setRecolhida((valor) => !valor)}>
        {recolhida ? "Mostrar ficha resumida" : "Recolher ficha"}
      </button>
      <RodapeFicha marca={marca} drawer={drawer} voltarAoGuia={drawer} />
    </section>
  );
}
