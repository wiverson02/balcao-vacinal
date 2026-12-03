import { describe, expect, it } from "vitest";
import { deveDispararPublicacao } from "./evento.js";

describe("deveDispararPublicacao", () => {
  it("ignora rascunhos e alterações em tabelas fora do conteúdo publicado", () => {
    expect(deveDispararPublicacao({
      schema: "public",
      table: "itens",
      type: "UPDATE",
      record: { status: "rascunho" },
      old_record: { status: "rascunho" },
    })).toBe(false);
    expect(deveDispararPublicacao({
      schema: "public",
      table: "editores",
      type: "INSERT",
      record: {},
    })).toBe(false);
  });

  it("dispara quando um conteúdo aprovado é criado, editado, arquivado ou removido", () => {
    expect(deveDispararPublicacao({
      schema: "public",
      table: "itens",
      type: "UPDATE",
      record: { status: "aprovado" },
      old_record: { status: "rascunho" },
    })).toBe(true);
    expect(deveDispararPublicacao({
      schema: "public",
      table: "guia_vacinas",
      type: "DELETE",
      record: null,
      old_record: { status: "aprovado" },
    })).toBe(true);
    expect(deveDispararPublicacao({
      schema: "public",
      table: "itens",
      type: "DELETE",
      record: null,
      old_record: { id: "i1" },
    })).toBe(true);
    expect(deveDispararPublicacao({
      schema: "public",
      table: "itens",
      type: "DELETE",
      record: null,
      old_record: { status: "rascunho" },
    })).toBe(false);
    expect(deveDispararPublicacao({
      schema: "public",
      table: "itens",
      type: "UPDATE",
      record: { status: "arquivado" },
      old_record: { status: "aprovado" },
    })).toBe(true);
  });

  it("dispara para mudanças nas fontes e na estrutura dos blocos", () => {
    expect(deveDispararPublicacao({
      schema: "public",
      table: "fontes",
      type: "UPDATE",
      record: {},
    })).toBe(true);
    expect(deveDispararPublicacao({
      schema: "public",
      table: "blocos",
      type: "DELETE",
      old_record: {},
    })).toBe(true);
    expect(deveDispararPublicacao({
      schema: "private",
      table: "fontes",
      type: "UPDATE",
      record: {},
    })).toBe(false);
  });
});
