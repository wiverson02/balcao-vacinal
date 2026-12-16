import { useEffect, useState } from "react";
import Card from "../components/Card";
import {
  BENEFICIOS_GUIA,
  criarModeloCardGuia,
  DIFERENCIAIS_GUIA,
  indiceGuiaPublico,
  MARCAS_GUIA,
  produtosCatalogo,
  TERMOS_GUIA,
  TEXTOS_GUIA,
} from "../lib/guiaCardModel";
import {descricaoBusca,rotularCard} from "../lib/rotulosCard";
import {FICHAS_PILOTO, fichaPorCard} from "../data/fichas_piloto";

const normalizarBusca = (texto) =>
  texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

export default function Guia() {
  const [consulta, setConsulta] = useState(() => sessionStorage.getItem("balcao-guia-busca") || "");
  const [marcaInicial] = useState(() => sessionStorage.getItem("balcao-guia-ficha") || "");
  const [aberta, setAberta] = useState(() => "");
  const { mapa, guias } = indiceGuiaPublico;
  const termo = normalizarBusca(consulta);
  const termoBusca = termo === "meningite b" ? "meningococica b" : termo;
  const nomes = Object.keys(mapa).sort().filter((nome) => {
    if (consulta.trim() && !termoBusca) return false;
    const guia = guias[nome];
    const modelo = criarModeloCardGuia(nome, guia);
    const ficha = fichaPorCard(nome);
    const camposFicha = ficha ? [
      ficha.card,
      ficha.selo,
      ...ficha.marcas.flatMap((marca) => [
        marca.produto,
        marca.fabricante,
        marca.idade_licenciada,
        marca.via,
        ...marca.esquema,
      ]),
    ] : [];
    const campos = [
      nome,
      ...mapa[nome].d,
      ...mapa[nome].g,
      ...rotularCard(nome, modelo.v).slice(0, 2),
      ...(TEXTOS_GUIA[nome] || []),
      ...(TERMOS_GUIA[nome] || []),
      modelo.marcas,
      modelo.diferencial_sus,
      ...(typeof modelo.beneficio === "string" ? [modelo.beneficio] : Object.values(modelo.beneficio || {})),
      produtosCatalogo.FI[nome],
      ...Object.values(guia || {}).flatMap((valor) =>
        Array.isArray(valor) ? valor : typeof valor === "string" ? [valor] : [],
      ),
      ...(guia?.extras || []).flatMap((extra) => [extra.titulo, extra.conteudo]),
      ...camposFicha,
    ].filter(Boolean);
    return normalizarBusca(campos.join(" ")).includes(termoBusca);
  });
  useEffect(() => {
    if (!marcaInicial) return;
    const ficha = Object.entries(FICHAS_PILOTO).find(([nome, dados]) =>
      nomes.includes(nome) && dados.marcas.some((marca) => marca.produto === marcaInicial)
    );
    if (ficha) setAberta(ficha[0]);
  }, [marcaInicial, nomes.join("|")]);
  useEffect(() => {
    if (!consulta) {
      setAberta("");
      return;
    }
    const nomeDaMarca = termo.length >= 3 && nomes.find((nome) =>
      fichaPorCard(nome)?.marcas.some((marca) => normalizarBusca(marca.produto) === termo)
    );
    setAberta((atual) => nomeDaMarca || (nomes.includes(atual) ? atual : nomes[0] || ""));
  }, [consulta, nomes.join("|")]);

  return (
    <>
      <h2>Buscar vacina</h2>
      <label htmlFor="busca-guia-publico">Buscar vacina ou doença</label>
      <input
        id="busca-guia-publico"
        type="search"
        placeholder="Buscar vacina ou doença"
        value={consulta}
        onChange={(evento) => setConsulta(evento.target.value)}
        style={{ width: "100%", marginBottom: 14 }}
      />
      <div className="lista-vacinas">
        {nomes.length
          ? nomes.map((nome) => {
            const modelo = criarModeloCardGuia(nome, guias[nome]);
            const estaAberta = aberta === nome;
            const descricao = descricaoBusca(nome, guias[nome], modelo);
            const marcaEncontrada = termo.length >= 3
              ? fichaPorCard(nome)?.marcas.find((marca) => normalizarBusca(marca.produto).includes(termo))?.produto
              : "";
            return (
              <div className="item-vacina" key={nome}>
                <button
                  type="button"
                  className="botao-vacina"
                  aria-expanded={estaAberta}
                  aria-controls={`conteudo-vacina-${nome.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}`}
                  onClick={() => setAberta((atual) => atual === nome ? "" : nome)}
                >
                  <span>
                    <b>{nome}</b>
                    <small>{descricao}</small>
                  </span>
                  <span className="chevron" aria-hidden="true">{estaAberta ? "⌃" : "⌄"}</span>
                </button>
                {estaAberta && (
                  <div id={`conteudo-vacina-${nome.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}`}>
                    <Card {...modelo} v={rotularCard(nome, modelo.v)} diferencialNoCorpo fichaGuia marcaInicial={marcaEncontrada || marcaInicial} />
                  </div>
                )}
              </div>
            );
          })
          : <p className="muted">Nenhuma vacina encontrada.</p>}
      </div>
    </>
  );
}
