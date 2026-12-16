import condicoesSaude from "../data/condicoes_saude.json";
import fontes from "../data/fontes.json";
import meta from "../data/meta.json";

const fontesRegistradas = new Set(fontes.map((fonte) => fonte.id));
const fontesCondicoesRegistradas = new Set(meta.secoes.condicoesSaude ?? []);

export function recomendacoesParaCard(nome, {
  condicoesAtivas = [],
  grupo,
  idadeMeses,
  privado = false,
  fontesDisponiveis = fontes,
} = {}) {
  if (!privado || condicoesAtivas.length === 0) return [];

  const idsFontes = new Set(fontesDisponiveis.map((fonte) => fonte.id));
  return condicoesSaude.condicoes
    .filter((condicao) => condicoesAtivas.includes(condicao.id))
    .flatMap((condicao) => {
      if (!condicao.fontes.every((id) =>
        idsFontes.has(id) && fontesRegistradas.has(id) && fontesCondicoesRegistradas.has(id)
      )) return [];
      return condicao.recomendacoes
        .filter((item) => item.card === nome)
        .filter((item) => !item.grupos || item.grupos.includes(grupo))
        .filter((item) => item.idadeMinimaMeses === undefined || idadeMeses >= item.idadeMinimaMeses)
        .map((item) => ({
          ...item,
          tipo: item.tipo || "recomendada",
          condicao: condicao.id,
          fonteIds: condicao.fontes,
          linha: idadeMeses >= 720 && item.linha60
            ? `${item.linha} ${item.linha60}`
            : item.linha,
        }));
    });
}
