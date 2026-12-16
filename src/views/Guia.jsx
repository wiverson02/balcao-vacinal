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
import {rotularCard} from "../lib/rotulosCard";
import {FICHAS_PILOTO} from "../data/fichas_piloto";

const normalizarBusca = (texto) =>
  texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

export default function Guia() {
  const [consulta, setConsulta] = useState(() => sessionStorage.getItem("balcao-guia-busca") || "");
  const [marcaInicial] = useState(() => sessionStorage.getItem("balcao-guia-ficha") || "");
  const [voltarAtendimento] = useState(() => sessionStorage.getItem("balcao-voltar-atendimento") || "");
  useEffect(() => {
    sessionStorage.removeItem("balcao-guia-busca");
  }, []);
  const { mapa, guias } = indiceGuiaPublico;
  const termo = normalizarBusca(consulta);
  const termoBusca = termo === "meningite b" ? "meningococica acwy" : termo;
  const nomes = Object.keys(mapa).sort().filter((nome) => {
    const guia = guias[nome];
    const modelo = criarModeloCardGuia(nome, guia);
    const ficha = nome === "Meningocócica ACWY" ? FICHAS_PILOTO[nome]
      : nome === "VSR (materna)" ? FICHAS_PILOTO[nome]
      : nome === "Gripe (Influenza)" ? FICHAS_PILOTO["Gripe (Influenza)"]
      : null;
    const camposFicha = ficha ? [
      ficha.card,
      ficha.selo,
      ficha.comparativo,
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

  return (
    <>
      {voltarAtendimento && <button type="button" className="link-ficha" onClick={() => location.hash = voltarAtendimento.replace(/^#/, "")}>voltar ao atendimento</button>}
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
      <div className="grid">
        {nomes.length
          ? nomes.map((nome) => {
            const modelo = criarModeloCardGuia(nome, guias[nome]);
            return <Card key={nome} {...modelo} v={rotularCard(nome, modelo.v)} diferencialNoCorpo fichaGuia marcaInicial={marcaInicial} />;
          })
          : <p className="muted">Nenhuma vacina encontrada. Tente outro termo.</p>}
      </div>
    </>
  );
}
