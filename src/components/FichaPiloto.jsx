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

function RodapeFicha({ marca }) {
  const aprovacao = marca.fonte.data_aprovacao;
  return (
    <div className="ficha-rodape">
      <div>
        <b>{marca.produto}</b> · {marca.fabricante}
        {aprovacao && !/CONFERIR/i.test(aprovacao) && <small>Data de aprovação Anvisa: {aprovacao}</small>}
      </div>
      <div className="ficha-acoes">
        {!marca.pdf_pendente && !marca.fonte.pdf_pendente && <a
          className="botao-bula"
          href={marca.fonte.arquivo}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Bula completa (PDF) de ${marca.produto}, ${marca.fabricante}`}
        >
          Bula completa (PDF)
        </a>}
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
    setMarcaIndex(indiceInicial);
  }, [indiceInicial]);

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
      {ficha.selo && <div className="ficha-selo">{ficha.selo}</div>}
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
          {marca.contraindicacoes?.length > 0 && <>
            <h3>Pode aplicar hoje?</h3>
            <Linha titulo="Contraindicações" valor={marca.contraindicacoes} />
          </>}
          {marca.precaucoes?.length > 0 && <Linha titulo="Precauções" valor={marca.precaucoes} />}
          <h3>Esquema básico</h3>
          <Linha titulo="" valor={marca.esquema} />
          {marca.via && <>
            <h3>Aplicação</h3>
            <Linha titulo="Via e local" valor={marca.via} />
          </>}
          {idadeTexto && <p className="idade-esquema"><b>Idade informada:</b> {idadeTexto}</p>}
          {marca.reacoes_conduta?.filter((item) => !/CONFERIR/i.test(item)).length > 0 && <>
            <h3>Reações esperadas</h3>
            <Linha titulo="O que observar" valor={marca.reacoes_conduta.filter((item) => !/CONFERIR/i.test(item))} />
          </>}
        </>
      )}
      <button type="button" className="botao-recolher-ficha" onClick={() => setRecolhida((valor) => !valor)}>
        {recolhida ? "Mostrar ficha resumida" : "Recolher ficha"}
      </button>
      <RodapeFicha marca={marca} drawer={drawer} voltarAoGuia={drawer} />
    </section>
  );
}
