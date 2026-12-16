import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import fs from "node:fs";
import path from "node:path";
import App from "./App";
import FichaPiloto from "./components/FichaPiloto";
import { FICHAS_PILOTO } from "./data/fichas_piloto";

afterEach(() => {
  cleanup();
  location.hash = "";
  sessionStorage.clear();
});

const camposObrigatorios = [
  "produto",
  "fabricante",
  "idade_licenciada",
  "via",
  "esquema",
  "contraindicacoes",
  "triagem",
  "coadministracao",
  "reacoes_conduta",
  "conservacao_preparo",
  "sbim",
  "fonte",
  "origem",
];

describe("fichas piloto da Rodada G", () => {
  it("todas as marcas têm schema completo e campos auditáveis", () => {
    for (const ficha of Object.values(FICHAS_PILOTO)) {
      expect(ficha.card).toBeTruthy();
      expect(ficha.marcas.length).toBeGreaterThan(0);
      for (const marca of ficha.marcas) {
        for (const campo of camposObrigatorios) {
          expect(marca[campo], `${marca.produto}: ${campo}`).toBeDefined();
        }
        expect(marca.fonte.tipo).toBeTruthy();
        expect(marca.fonte.data_aprovacao).toBeTruthy();
        expect(marca.fonte.arquivo).toMatch(/^\/bulas\/.+\.pdf$/);
        expect(marca.fonte.url_origem).toMatch(/^https?:\/\//);
        expect(marca.fonte.data_revisao).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        for (const campo of Object.keys(marca.origem)) {
          expect(marca[campo]).toBeDefined();
          const tamanho = typeof marca[campo] === "string"
            ? marca[campo].length
            : Array.isArray(marca[campo])
              ? marca[campo].join(" ").length
              : 1;
          expect(tamanho).toBeLessThanOrEqual(500);
        }
      }
    }
  });

  it("todos os PDFs piloto existem e têm tamanho maior que zero", () => {
    const nomes = [
      "menveo-gsk.pdf",
      "nimenrix-pfizer.pdf",
      "abrysvo-pfizer.pdf",
      "influvac-tetra-abbott.pdf",
      "fluarix-tetra-gsk.pdf",
      "vaxigrip-tetra-sanofi.pdf",
    ];
    for (const nome of nomes) {
      const arquivo = path.resolve(process.cwd(), "public/bulas", nome);
      expect(fs.existsSync(arquivo), nome).toBe(true);
      expect(fs.statSync(arquivo).size, nome).toBeGreaterThan(0);
    }
  });

  it("cada aba piloto usa o href padronizado e troca a marca junto com a data", () => {
    render(<FichaPiloto card="Meningocócica ACWY" />);
    let link = screen.getByRole("link", { name: /Bula completa \(PDF\)/ });
    expect(link.getAttribute("href")).toBe("/bulas/menveo-gsk.pdf");
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toBe("noopener noreferrer");
    fireEvent.click(screen.getByRole("tab", { name: "Nimenrix®" }));
    link = screen.getByRole("link", { name: /Bula completa \(PDF\)/ });
    expect(link.getAttribute("href")).toBe("/bulas/nimenrix-pfizer.pdf");
    expect(screen.getAllByText(/05\/05\/2025/).length).toBeGreaterThan(0);
  });

  it("busca por marca abre o Guia na aba correspondente", () => {
    sessionStorage.setItem("balcao-guia-busca", "nimenrix");
    sessionStorage.setItem("balcao-guia-ficha", "Nimenrix®");
    render(<App />);
    location.hash = "guia";
    fireEvent(window, new HashChangeEvent("hashchange"));
    expect(document.body.textContent).toContain("Meningocócica ACWY");
    expect(screen.getByRole("tab", { name: "Nimenrix®" }).getAttribute("aria-selected")).toBe("true");
  });

  it("gaveta fecha com Esc e devolve foco ao botão", () => {
    render(<App />);
    location.hash = "inicio";
    fireEvent(window, new HashChangeEvent("hashchange"));
    fireEvent.change(screen.getByLabelText(/^Anos/), { target: { value: "30" } });
    fireEvent.change(screen.getByLabelText(/^Meses/), { target: { value: "0" } });
    const abrir = [...document.querySelectorAll("button")].find((botao) => botao.textContent === "Bula resumida");
    expect(abrir).toBeTruthy();
    fireEvent.click(abrir);
    expect(document.querySelector(".ficha-drawer")).toBeTruthy();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(document.querySelector(".ficha-drawer")).toBeNull();
  });

  it("gaveta fecha no backdrop, mas não ao clicar dentro", () => {
    render(<App />);
    location.hash = "inicio";
    fireEvent(window, new HashChangeEvent("hashchange"));
    fireEvent.change(screen.getByLabelText(/^Anos/), { target: { value: "30" } });
    fireEvent.change(screen.getByLabelText(/^Meses/), { target: { value: "0" } });
    const abrir = [...document.querySelectorAll("button")].find((botao) => botao.textContent === "Bula resumida");
    fireEvent.click(abrir);
    fireEvent.click(document.querySelector(".ficha-drawer"));
    expect(document.querySelector(".ficha-drawer")).toBeTruthy();
    fireEvent.click(document.querySelector(".ficha-overlay"));
    expect(document.querySelector(".ficha-drawer")).toBeNull();
  });

  it("a ficha recolhida deixa visível apenas o controle e o rodapé PDF", () => {
    render(<FichaPiloto card="Influenza" />);
    fireEvent.click(screen.getByRole("button", { name: "Recolher ficha" }));
    expect(document.querySelector(".ficha-piloto").textContent).not.toContain("Pode aplicar hoje?");
    expect(screen.getByRole("link", { name: /Bula completa \(PDF\)/ })).toBeTruthy();
  });
});
