import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  apagarGuiaVacina,
  atualizarGuiaVacina,
  criarGuiaVacina,
  gravarOrdens,
  listarFontes,
  listarGuiaVacinas,
} from "./api";
import { proximaOrdem, trocarComVizinho } from "./ordem";
import { CardConferenciaFonte, formatarAtualizadoEm, StudioSplit } from "./Studio";
import Card from "../../src/components/Card";
import { criarModeloCardGuia } from "../../src/lib/guiaCardModel";

const CAMPOS_LISTA = [
  ["apresentacoes", "Apresentações"],
  ["faixa_etaria", "Faixa etária"],
  ["esquema_doses", "Esquema de doses"],
  ["indicacoes", "Indicações"],
  ["diferenciais_clinicos", "Diferenciais clínicos"],
  ["intervalos_minimos", "Intervalos mínimos"],
  ["eventos_adversos", "Eventos adversos"],
  ["contraindicacoes", "Contraindicações"],
];
const CAMPOS_TEXTO = [
  ["nome_comercial", "Nome comercial"],
  ["fabricante", "Fabricante"],
  ["beneficio", "Benefício"],
  ["conservacao_temperatura", "Conservação e temperatura"],
  ["diluicao_preparo", "Diluição e preparo"],
  ["via_sitio_aplicacao", "Via e sítio de aplicação"],
];
const TIPOS_EXTRA = [
  ["alerta", "Alerta"],
  ["nota", "Nota"],
  ["esquema", "Esquema"],
  ["contraindicacao", "Contraindicação"],
];
const normalizarBusca = (texto) => String(texto ?? "")
  .normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "")
  .toLowerCase()
  .trim();

const slugify = (texto) => texto
  .normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "")
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, "-")
  .replace(/^-|-$/g, "");
const listaParaTexto = (lista) => Array.isArray(lista) ? lista.join("\n") : "";
const textoParaLista = (texto) => texto.split("\n").map((linha) => linha.trim()).filter(Boolean);

function GuiaVacinaForm({ vacina, fontes, ordem, onSalvar, onCancelar, salvando: salvandoExterno = false }) {
  const formRef = useRef(null);
  useEffect(() => { formRef.current?.querySelector("input, select, textarea")?.focus(); }, []);
  const inicial = {
    slug: vacina?.slug ?? "",
    nome: vacina?.nome ?? "",
    nome_comercial: vacina?.nome_comercial ?? "",
    fabricante: vacina?.fabricante ?? "",
    rede: vacina?.rede ?? "privada",
    fonte_id: vacina?.fonte_id ?? "",
    beneficio: vacina?.beneficio ?? "",
    conservacao_temperatura: vacina?.conservacao_temperatura ?? "",
    diluicao_preparo: vacina?.diluicao_preparo ?? "",
    via_sitio_aplicacao: vacina?.via_sitio_aplicacao ?? "",
    ...Object.fromEntries(CAMPOS_LISTA.map(([campo]) => [campo, listaParaTexto(vacina?.[campo])])),
  };
  const [valores, setValores] = useState(inicial);
  const [extras, setExtras] = useState(Array.isArray(vacina?.extras) ? vacina.extras.map((x) => ({ ...x })) : []);
  const [erro, setErro] = useState("");
  const [salvandoLocal, setSalvando] = useState(false);
  const bloqueado = salvandoLocal || salvandoExterno;
  const [confirmarAprovacao, setConfirmarAprovacao] = useState(false);
  const [ultimaAcao, setUltimaAcao] = useState(null);
  const fonte = fontes.find((f) => f.id === valores.fonte_id);

  const campo = (nome) => ({
    value: valores[nome],
    onChange: (evento) => setValores({ ...valores, [nome]: evento.target.value }),
  });

  async function persistir(status) {
    setErro("");
    const slug = valores.slug.trim() || slugify(valores.nome);
    if (!slug) {
      setErro("Informe um nome que permita gerar um slug.");
      return;
    }
    setUltimaAcao(status);
    setSalvando(true);
    try {
      const lista = Object.fromEntries(CAMPOS_LISTA.map(([nome]) => [nome, textoParaLista(valores[nome])]));
      await onSalvar({
        ...lista,
        slug,
        nome: valores.nome.trim(),
        nome_comercial: valores.nome_comercial.trim() || null,
        fabricante: valores.fabricante.trim() || null,
        rede: valores.rede,
        fonte_id: valores.fonte_id || null,
        status,
        beneficio: valores.beneficio.trim() || null,
        conservacao_temperatura: valores.conservacao_temperatura.trim() || null,
        diluicao_preparo: valores.diluicao_preparo.trim() || null,
        via_sitio_aplicacao: valores.via_sitio_aplicacao.trim() || null,
        extras: extras.map(({ tipo, titulo, conteudo }) => ({
          tipo,
          titulo: titulo.trim(),
          conteudo: conteudo.trim(),
        })),
        ordem,
      });
    } catch (falha) {
      setErro(falha.message);
    } finally {
      setSalvando(false);
    }
  }

  function solicitarAprovacao() {
    setErro("");
    if (!formRef.current.reportValidity()) return;
    if (!valores.fonte_id) {
      setErro("Para aprovar uma vacina, escolha uma fonte.");
      return;
    }
    setConfirmarAprovacao(true);
  }

  const atualizarExtra = (indice, chave, valor) =>
    setExtras(extras.map((extra, i) => i === indice ? { ...extra, [chave]: valor } : extra));

  const dadosPreview = {
    ...valores,
    ...Object.fromEntries(CAMPOS_LISTA.map(([nome]) => [nome, textoParaLista(valores[nome])])),
    extras,
  };
  const preview = <Card {...criarModeloCardGuia(valores.nome.trim() || "Nova vacina", dadosPreview)} expandido />;

  return (
    <StudioSplit preview={preview}>
      <form ref={formRef} className="formulario" onSubmit={(evento) => { evento.preventDefault(); void persistir("rascunho"); }}>
        <label>Nome da vacina<input {...campo("nome")} required /></label>
        <details className="campo-avancado">
          <summary>Identificador técnico (avançado)</summary>
          <label>Slug<input {...campo("slug")} placeholder={slugify(valores.nome) || "gerado automaticamente pelo nome"} /></label>
          <small>Usado internamente para identificar a ficha; não aparece no aplicativo.</small>
        </details>
        <div className="duas">
          <label>Rede
            <select {...campo("rede")}>
              <option value="pni">PNI</option>
              <option value="privada">Privada</option>
              <option value="ambas">Ambas</option>
            </select>
          </label>
          <label>Fonte
            <select {...campo("fonte_id")}>
              <option value="">— escolha —</option>
              {fontes.map((itemFonte) => <option key={itemFonte.id} value={itemFonte.id}>{itemFonte.instituicao} · {itemFonte.titulo}</option>)}
            </select>
          </label>
        </div>
        <CardConferenciaFonte fonte={fonte} referenciaNaoSuportada />
        <fieldset className="grupo-campos">
          <legend>Dados comerciais e clínicos</legend>
          {CAMPOS_TEXTO.slice(0, 3).map(([nome, rotulo]) => (
            <label key={nome}>{rotulo}<textarea rows={2} {...campo(nome)} /></label>
          ))}
          {CAMPOS_LISTA.slice(0, 5).map(([nome, rotulo]) => (
            <label key={nome}>
              {rotulo}
              <textarea rows={2} {...campo(nome)} />
              <small className="ajuda">Um item por linha; cada linha será apresentada como uma informação separada.</small>
            </label>
          ))}
        </fieldset>
        <fieldset className="grupo-campos">
          <legend>Sala de vacina</legend>
          {CAMPOS_TEXTO.slice(3).map(([nome, rotulo]) => (
            <label key={nome}>{rotulo}<textarea rows={2} {...campo(nome)} /></label>
          ))}
          {CAMPOS_LISTA.slice(5).map(([nome, rotulo]) => (
            <label key={nome}>
              {rotulo}
              <textarea rows={2} {...campo(nome)} />
              <small className="ajuda">Um item por linha; cada linha será apresentada como uma informação separada.</small>
            </label>
          ))}
        </fieldset>
        <fieldset>
          <legend>Blocos adicionais</legend>
          {extras.map((extra, indice) => (
            <div className="formulario" key={indice}>
              <label>Tipo
                <select value={extra.tipo} onChange={(evento) => atualizarExtra(indice, "tipo", evento.target.value)}>
                  {TIPOS_EXTRA.map(([tipo, rotulo]) => <option key={tipo} value={tipo}>{rotulo}</option>)}
                </select>
              </label>
              <label>Título<input value={extra.titulo} required onChange={(evento) => atualizarExtra(indice, "titulo", evento.target.value)} /></label>
              <label>Conteúdo<textarea rows={3} value={extra.conteudo} required onChange={(evento) => atualizarExtra(indice, "conteudo", evento.target.value)} /></label>
              <button type="button" className="perigo" disabled={bloqueado} onClick={() => setExtras(extras.filter((_, i) => i !== indice))}>Remover bloco</button>
            </div>
          ))}
          <button type="button" disabled={bloqueado} onClick={() => setExtras([...extras, { tipo: "nota", titulo: "", conteudo: "" }])}>
            + Adicionar bloco
          </button>
        </fieldset>
        {erro && (
          <div className="erro" role="alert">
            <p>{erro}</p>
            {ultimaAcao && <button type="button" disabled={bloqueado} onClick={() => void persistir(ultimaAcao)}>Tentar novamente</button>}
          </div>
        )}
        {confirmarAprovacao && (
          <section className="confirmacao-aprovacao" aria-label="Resumo da aprovação">
            <h4>Revise antes de aprovar</h4>
            <dl>
              <dt>Vacina</dt><dd>{valores.nome.trim()}</dd>
              <dt>Rede</dt><dd>{valores.rede}</dd>
              <dt>Fonte</dt><dd>{fonte ? `${fonte.instituicao} · ${fonte.titulo}` : "Sem fonte"}</dd>
              <dt>Conferência</dt><dd>{fonte?.conferido_em ?? "Data de conferência ausente"}</dd>
              <dt>Destino</dt><dd>Aprovado para a próxima publicação</dd>
            </dl>
            {!fonte?.conferido_em && <p className="alerta-fonte">A fonte ainda não tem data de conferência registrada.</p>}
            <div className="botoes">
              <button type="button" className="primario" disabled={bloqueado} onClick={() => void persistir("aprovado")}>
                {bloqueado ? "Salvando..." : "Confirmar aprovação"}
              </button>
              <button type="button" disabled={bloqueado} onClick={() => setConfirmarAprovacao(false)}>Voltar</button>
            </div>
          </section>
        )}
        <div className="botoes">
          <button className="primario" disabled={bloqueado}>{bloqueado ? "Salvando..." : "Salvar rascunho"}</button>
          <button type="button" disabled={bloqueado} onClick={solicitarAprovacao}>Revisar e aprovar</button>
          <button type="button" disabled={bloqueado} onClick={onCancelar}>Cancelar</button>
        </div>
      </form>
    </StudioSplit>
  );
}

export default function GuiaVacinas({ onAlteracao, foco, onFocoConsumido }) {
  const [vacinas, setVacinas] = useState([]);
  const [fontes, setFontes] = useState([]);
  const [editando, setEditando] = useState(null);
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [retryAction, setRetryAction] = useState(null);
  const [busca, setBusca] = useState("");
  const [filtroStatus, setFiltroStatus] = useState("todos");
  const [filtroFonte, setFiltroFonte] = useState("todas");

  const carregar = useCallback(async () => {
    setErro("");
    setRetryAction(null);
    setCarregando(true);
    try {
      const [lista, fontesAtuais] = await Promise.all([listarGuiaVacinas(), listarFontes()]);
      setVacinas(lista);
      setFontes(fontesAtuais);
    } catch (falha) {
      setErro(falha.message);
    } finally {
      setCarregando(false);
    }
  }, []);
  useEffect(() => { carregar(); }, [carregar]);
  useEffect(() => {
    if (foco?.tipo !== "guia" || !vacinas.some((vacina) => vacina.id === foco.id)) return;
    setBusca("");
    setFiltroStatus("todos");
    setFiltroFonte("todas");
    setEditando(foco.id);
    onFocoConsumido?.();
  }, [foco, vacinas, onFocoConsumido]);

  const salvar = async (id, valores) => {
    setErro("");
    setSalvando(true);
    try {
      if (id) await atualizarGuiaVacina(id, valores);
      else await criarGuiaVacina(valores);
      setEditando(null);
      await carregar();
      await onAlteracao?.();
    } catch (falha) {
      setErro(falha.message);
      throw falha;
    } finally {
      setSalvando(false);
    }
  };

  const fontesPorId = useMemo(() => new Map(fontes.map((fonte) => [fonte.id, fonte])), [fontes]);
  const contagens = useMemo(() => vacinas.reduce((resultado, vacina) => {
    resultado[vacina.status] = (resultado[vacina.status] ?? 0) + 1;
    const fonte = fontesPorId.get(vacina.fonte_id);
    if (!fonte) resultado.semFonte += 1;
    else if (!fonte.conferido_em) resultado.fontePendente += 1;
    return resultado;
  }, { rascunho: 0, aprovado: 0, arquivado: 0, semFonte: 0, fontePendente: 0 }), [vacinas, fontesPorId]);
  const vacinasFiltradas = useMemo(() => {
    const consulta = normalizarBusca(busca);
    return vacinas.filter((vacina) => {
      if (filtroStatus !== "todos" && vacina.status !== filtroStatus) return false;
      const fonte = fontesPorId.get(vacina.fonte_id);
      if (filtroFonte === "sem-fonte" && fonte) return false;
      if (filtroFonte === "nao-conferida" && (!fonte || fonte.conferido_em)) return false;
      if (filtroFonte === "conferida" && !fonte?.conferido_em) return false;
      const texto = normalizarBusca([
        vacina.nome,
        vacina.rede,
        vacina.status,
        fonte?.instituicao,
        fonte?.titulo,
      ].join(" "));
      return !consulta || texto.includes(consulta);
    });
  }, [busca, filtroFonte, filtroStatus, fontesPorId, vacinas]);
  const filtrosAtivos = Boolean(busca.trim()) || filtroStatus !== "todos" || filtroFonte !== "todas";

  const mover = async (vacina, direcao) => {
    setErro("");
    setSalvando(true);
    let operacaoConcluida = false;
    try {
      await gravarOrdens("guia_vacinas", trocarComVizinho(vacinas, vacina.id, direcao));
      operacaoConcluida = true;
      await carregar();
      await onAlteracao?.();
    } catch (falha) {
      setErro(falha.message);
      if (!operacaoConcluida) setRetryAction(() => () => mover(vacina, direcao));
    } finally {
      setSalvando(false);
    }
  };

  const excluir = async (vacina) => {
    if (!window.confirm(`Excluir "${vacina.nome}" do guia?`)) return;
    setErro("");
    setSalvando(true);
    let operacaoConcluida = false;
    try {
      await apagarGuiaVacina(vacina.id);
      operacaoConcluida = true;
      await carregar();
      await onAlteracao?.();
    } catch (falha) {
      setErro(falha.message);
      if (!operacaoConcluida) setRetryAction(() => () => excluir(vacina));
    } finally {
      setSalvando(false);
    }
  };

  return (
    <section>
      <h1>Guia clínico-comercial</h1>
      <p className="ajuda">Somente vacinas aprovadas com fonte vinculada entram no app; a publicação passa por exportação, testes e validação dos previews.</p>
      <section className="fila-revisao" aria-label="Fila editorial do Guia">
        <div className="resumo-guia" aria-label="Resumo das fichas">
          <span><b>{vacinas.length}</b> fichas</span>
          <span><b>{contagens.rascunho}</b> rascunhos</span>
          <span><b>{contagens.semFonte}</b> sem fonte válida</span>
          <span><b>{contagens.fontePendente}</b> com fonte não conferida</span>
        </div>
        <div className="filtros-guia">
          <label>
            Buscar ficha ou fonte
            <input
              type="search"
              value={busca}
              disabled={Boolean(editando)}
              onChange={(evento) => setBusca(evento.target.value)}
              placeholder="Ex.: Hexavalente, SBIm"
              autoComplete="off"
            />
          </label>
          <label>
            Status
            <select value={filtroStatus} disabled={Boolean(editando)} onChange={(evento) => setFiltroStatus(evento.target.value)}>
              <option value="todos">Todos</option>
              <option value="rascunho">Rascunhos</option>
              <option value="aprovado">Aprovadas</option>
              <option value="arquivado">Arquivadas</option>
            </select>
          </label>
          <label>
            Filtrar por fonte
            <select value={filtroFonte} disabled={Boolean(editando)} onChange={(evento) => setFiltroFonte(evento.target.value)}>
              <option value="todas">Todas</option>
              <option value="sem-fonte">Sem fonte válida</option>
              <option value="nao-conferida">Não conferida</option>
              <option value="conferida">Conferida</option>
            </select>
          </label>
        </div>
        <div className="linha">
          <small className="ajuda" aria-live="polite">
            Exibindo {vacinasFiltradas.length} de {vacinas.length} fichas.
            {filtrosAtivos && " Limpe os filtros para reordenar a lista completa."}
            {editando && " Finalize ou cancele a edição para alterar os filtros."}
          </small>
          {filtrosAtivos && (
            <button type="button" disabled={Boolean(editando)} onClick={() => {
              setBusca("");
              setFiltroStatus("todos");
              setFiltroFonte("todas");
            }}>Limpar filtros</button>
          )}
        </div>
      </section>
      {erro && (
        <div className="erro" role="alert">
          <p>{erro}</p>
          <button type="button" disabled={carregando || salvando} onClick={() => retryAction ? void retryAction() : void carregar()}>Tentar novamente</button>
        </div>
      )}
      {carregando && <p role="status">Carregando fichas do Guia...</p>}
      <ul className="lista">
        {vacinasFiltradas.map((vacina) => {
          const fonte = fontesPorId.get(vacina.fonte_id);
          const indiceNaLista = vacinas.findIndex((registro) => registro.id === vacina.id);
          return (
          <li key={vacina.id} className={`item ${vacina.status}`}>
            <div className="linha">
              <b>{vacina.nome}</b>
              <span className={`chip ${vacina.status}`}>{vacina.status}</span>
              <small className="fonte-resumo">
                {fonte
                  ? `${fonte.instituicao} · ${fonte.titulo}`
                  : vacina.fonte_id ? "Fonte vinculada não encontrada" : "Sem fonte vinculada"}
                {fonte && (
                  <span className={`chip ${fonte.conferido_em ? "aprovado" : "rascunho"}`}>
                    {fonte.conferido_em ? `Conferida em ${fonte.conferido_em}` : "Não conferida"}
                  </span>
                )}
                <span className="chip">{vacina.rede}</span>
              </small>
              <time className="atualizado-em" dateTime={vacina.atualizado_em ?? ""}>
                Atualizado em {formatarAtualizadoEm(vacina.atualizado_em)}
              </time>
              <span className="acoes">
                <button aria-label={`Subir ${vacina.nome}`} title={filtrosAtivos ? "Limpe os filtros para reordenar" : undefined} disabled={Boolean(erro) || salvando || carregando || filtrosAtivos || indiceNaLista === 0} onClick={() => mover(vacina, -1)}>↑</button>
                <button aria-label={`Descer ${vacina.nome}`} title={filtrosAtivos ? "Limpe os filtros para reordenar" : undefined} disabled={Boolean(erro) || salvando || carregando || filtrosAtivos || indiceNaLista === vacinas.length - 1} onClick={() => mover(vacina, 1)}>↓</button>
                <button disabled={Boolean(erro) || salvando || carregando} onClick={() => setEditando(editando === vacina.id ? null : vacina.id)}>Editar</button>
                <button className="perigo" disabled={Boolean(erro) || salvando || carregando} onClick={() => excluir(vacina)}>Excluir</button>
              </span>
            </div>
            {editando === vacina.id && (
              <GuiaVacinaForm
                vacina={vacina}
                fontes={fontes}
                ordem={vacina.ordem}
                salvando={salvando}
                onSalvar={(valores) => salvar(vacina.id, valores)}
                onCancelar={() => setEditando(null)}
              />
            )}
          </li>
          );
        })}
        {!carregando && vacinasFiltradas.length === 0 && (
          <li className="vazio">Nenhuma ficha corresponde aos filtros selecionados.</li>
        )}
      </ul>
      {editando === "novo" ? (
        <GuiaVacinaForm
          fontes={fontes}
          ordem={proximaOrdem(vacinas)}
          salvando={salvando}
          onSalvar={(valores) => salvar(null, valores)}
          onCancelar={() => setEditando(null)}
        />
      ) : (
        <button className="primario" disabled={Boolean(erro) || carregando || salvando} onClick={() => {
          setBusca("");
          setFiltroStatus("todos");
          setFiltroFonte("todas");
          setEditando("novo");
        }}>+ Nova vacina no guia</button>
      )}
    </section>
  );
}
