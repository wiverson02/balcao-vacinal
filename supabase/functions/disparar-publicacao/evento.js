const tabelasComStatus = new Set(["itens", "guia_vacinas"]);
const tabelasEstruturais = new Set(["fontes", "blocos"]);
const operacoesValidas = new Set(["INSERT", "UPDATE", "DELETE"]);

function registroValido(registro) {
  return registro !== null && typeof registro === "object" && !Array.isArray(registro);
}

export function deveDispararPublicacao(evento) {
  if (!registroValido(evento) || evento.schema !== "public" || !operacoesValidas.has(evento.type)) {
    return false;
  }
  if (tabelasEstruturais.has(evento.table)) return true;
  if (!tabelasComStatus.has(evento.table)) return false;
  if (evento.type === "DELETE") {
    const anterior = evento.old_record;
    return !registroValido(anterior) || anterior.status === undefined || anterior.status === "aprovado";
  }

  return [evento.record, evento.old_record].some(
    (registro) => registroValido(registro) && registro.status === "aprovado",
  );
}
