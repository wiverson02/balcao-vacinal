import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import fs from "node:fs";
import path from "node:path";
import App from "./App";
import FichaPiloto from "./components/FichaPiloto";
import { FICHAS_PILOTO } from "./data/fichas_piloto";
import { avisosDoCard } from "./lib/avisosCard";
import produtos from "./data/produtos.json";
import calendario from "./data/calendario.json";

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
        if (!ficha.resumida) expect(marca.fonte.data_aprovacao).toBeTruthy();
        expect(marca.fonte.arquivo).toMatch(/^\/bulas\/.+\.pdf$/);
        if (!ficha.resumida) expect(marca.fonte.url_origem).toMatch(/^https?:\/\//);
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

  it.each([
    ["Rotavírus", "Hipersensibilidade a dose anterior ou componente; intussuscepção prévia; imunodeficiência combinada grave."],
    ["Hepatites A e B", "Hipersensibilidade a qualquer componente ou a dose anterior."],
    ["Febre tifoide", "Hipersensibilidade a qualquer componente ou reação grave a vacina com os mesmos componentes."],
    ["Hepatite A", "Hipersensibilidade a qualquer componente da vacina."],
  ])("exibe a contraindicação básica de %s", (nome, contraindicacao) => {
    const { unmount } = render(<FichaPiloto card={nome} />);
    expect(screen.getByText("Pode aplicar hoje?")).toBeTruthy();
    expect(screen.getByText(contraindicacao)).toBeTruthy();
    unmount();
  });

  it("separa contraindicação e precaução nas fichas adultas de VSR", () => {
    for (const produto of ["Arexvy®", "Abrysvo®"]) {
      const marca = FICHAS_PILOTO.VSR.marcas.find((item) => item.produto === produto);
      expect(marca.contraindicacoes).toEqual(["Hipersensibilidade a qualquer componente."]);
      expect(marca.precaucoes).toEqual(["Guillain-Barré prévio; gestação ou amamentação: avaliar antes de aplicar."]);
      const { unmount } = render(<FichaPiloto card="VSR" marcaInicial={produto} />);
      expect(screen.getByText("Pode aplicar hoje?")).toBeTruthy();
      expect(screen.getByText("Precauções")).toBeTruthy();
      expect(screen.getByText(marca.precaucoes[0])).toBeTruthy();
      unmount();
    }
  });

  it("mantém card e ficha HPV concisos e alinhados para 15 a 19 anos", () => {
    const card = calendario.privada.grupos.Adolescente.find((item) => item[0] === "HPV");
    const ficha = FICHAS_PILOTO.HPV.marcas[0];
    expect(card[2]).toContain("2 doses (0-6 meses)");
    expect(card[2]).toContain("pela SBIm");
    expect(card[2]).not.toContain("HPV4");
    expect(ficha.esquema).toContain("15 a 19 anos: 2 doses (0-6 meses), pela SBIm.");
    render(<FichaPiloto card="HPV" />);
    expect(document.querySelector(".ficha-piloto").textContent).toContain("15 a 19 anos: 2 doses (0-6 meses), pela SBIm.");
  });

  it("corrige a coadministração oculta de Nimenrix com dTpa sem exibi-la na ficha", () => {
    const nimenrix = FICHAS_PILOTO["Meningocócica ACWY"].marcas.find((item) => item.produto === "Nimenrix®");
    expect(nimenrix.coadministracao).toEqual([
      "Um mês após a coadministração com dTpa, foram observados títulos menores para os antígenos da coqueluche; relevância clínica desconhecida.",
    ]);
    render(<FichaPiloto card="Meningocócica ACWY" marcaInicial="Nimenrix®" />);
    expect(document.querySelector(".ficha-piloto").textContent).not.toContain("títulos menores");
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

  it("alinha o cartão e a ficha materna à recomendação e ao intervalo com dTpa", () => {
    const cartao = calendario.privada.grupos.Gestante.find((item) => item[0] === "VSR (materna)");
    expect(produtos.CN["VSR (materna)"].diferencial_sus).toContain("28 semanas");
    expect(produtos.CN["VSR (materna)"].diferencial_sus).not.toContain("24 semanas");
    expect(cartao[2]).toMatch(/28 semanas.*sem limite superior.*cada gestação/);
    expect(cartao[2]).toMatch(/24 e 27.*critério médico/);
    expect(cartao[2]).toContain("2 semanas");
    expect(calendario.privada.grupos.Gestante.find((item) => item[0] === "dTpa")[2]).toContain("2 semanas");
    render(<FichaPiloto card="VSR (materna)" />);
    const texto = document.body.textContent;
    expect(texto).toMatch(/28 semanas.*sem limite superior.*cada gestação/);
    expect(texto).toMatch(/24 e 27 semanas.*critério médico/);
    expect(texto).toMatch(/2 semanas.*dTpa/);
    expect(texto).not.toMatch(/CONFERIR/i);
  });

  it("adapta triagem à vacina e à gestação, sem mais de quatro perguntas", () => {
    const triagem = (nome, grupo) => avisosDoCard(nome, { grupo, privado: true }).find((aviso) => aviso.tipo === "triagem")?.conteudo || "";
    expect(triagem("Dengue", "Adulto")).toMatch(/grávida.*vírus vivo/i);
    expect(triagem("Dengue", "Gestante")).not.toMatch(/grávida|vírus vivo/i);
    expect(triagem("HPV", "Adulto")).not.toMatch(/grávida|vírus vivo/i);
    expect(triagem("Febre amarela", "Adulto")).toContain("timo");
    expect(triagem("Influenza", "Adulto")).not.toContain("timo");
    expect(triagem("HPV", "Adulto")).not.toContain("ovo");
    expect(triagem("Meningocócica B", "Adulto")).toContain("benefício");
    for (const nome of ["Febre amarela", "Influenza", "Tetraviral (SCRV)", "Dengue", "Meningocócica B"]) {
      expect((triagem(nome, "Adulto").match(/\?/g) || []).length).toBeLessThanOrEqual(4);
    }
  });

  it("exibe as novas fichas completas com PDFs locais ou pendência explícita", () => {
    const arquivos = {
      HPV: ["gardasil-9-msd.pdf"],
      "Herpes-zóster recombinante": ["shingrix-gsk.pdf"],
      "Pneumocócica conjugada": ["prevenar-20-pfizer.pdf", "vaxneuvance-msd.pdf"],
      "Meningocócica B": ["bexsero-gsk.pdf"],
      Dengue: ["qdenga-takeda.pdf"],
    };
    for (const [nome, nomes] of Object.entries(arquivos)) {
      const { unmount } = render(<FichaPiloto card={nome} />);
      for (const [indice, arquivo] of nomes.entries()) {
        const marca = FICHAS_PILOTO[nome].marcas[indice];
        if (indice) fireEvent.click(screen.getByRole("tab", { name: marca.produto }));
        const ficha = document.querySelector(".ficha-piloto");
        expect(ficha.textContent).toContain("Esquema básico");
        expect(ficha.textContent).toContain("Contraindicações");
        expect(ficha.textContent).toContain("Via e local");
        expect(ficha.textContent).toContain(marca.esquema[0]);
        expect(ficha.textContent).toContain(marca.contraindicacoes[0]);
        expect(ficha.textContent).toContain(marca.via);
        expect(ficha.textContent).not.toMatch(/CONFERIR|além da bula/i);
        const link = screen.queryByRole("link", { name: /Bula completa \(PDF\)/ });
        if (marca.pdf_pendente || marca.fonte.pdf_pendente) {
          expect(link).toBeNull();
        } else {
          expect(link.getAttribute("href")).toBe(`/bulas/${arquivo}`);
          expect(link.getAttribute("target")).toBe("_blank");
          expect(fs.statSync(path.resolve(process.cwd(), "public", "bulas", arquivo)).size).toBeGreaterThan(0);
        }
      }
      unmount();
    }
  });

  it.each([
    ["HPV", ["9 a 14 anos", "6 a 12 meses", "15 a 19 anos", "2 doses (0-6 meses)", "20 anos", "0, 2 e 6 meses", "45 anos", "gestação", "Amamentando", "15 minutos"]],
    ["Herpes-zóster recombinante", ["2 e 6 meses", "50 anos", "18 anos", "resolução do episódio", "não reinicia", "Guillain-Barré", "nunca SC", "mal-estar"]],
    ["Pneumocócica conjugada", ["2, 4 e 6 meses", "12 meses", "50 anos", "comorbidade", "toxoide diftérico", "IM"]],
    ["Meningocócica B", ["3 e 5 meses", "12 e 15 meses", "2 anos", "1 mês", "benefício", "nunca SC", "Febre"]],
    ["Dengue", ["4 aos 60 anos", "3 meses", "sem dengue anterior", "imunossupressão", "amamentação", "1 mês", "Somente SC", "30 minutos"]],
  ])("contém as orientações solicitadas na ficha %s", (nome, trechos) => {
    render(<FichaPiloto card={nome} />);
    for (const trecho of trechos) expect(document.querySelector(".ficha-piloto").textContent).toContain(trecho);
  });

  it("não exibe pendências nas marcas antigas", () => {
    for (const nome of ["Meningocócica ACWY", "VSR (materna)", "Influenza"]) {
      const { unmount } = render(<FichaPiloto card={nome} />);
      for (const marca of FICHAS_PILOTO[nome === "Influenza" ? "Gripe (Influenza)" : nome].marcas) {
        const aba = screen.queryByRole("tab", { name: marca.produto });
        if (aba) fireEvent.click(aba);
        expect(document.body.textContent).not.toMatch(/CONFERIR/i);
      }
      unmount();
    }
  });

  it("não mostra pendências nem contexto PNI nos cards dos grupos privados", () => {
    render(<App />);
    location.hash = "privada";
    fireEvent(window, new HashChangeEvent("hashchange"));
    for (const grupo of ["Criança", "Adolescente", "Adulto", "Idoso", "Gestante"]) {
      fireEvent.click(screen.getByRole("button", { name: grupo }));
      for (const card of document.querySelectorAll("article.c")) {
        expect(card.textContent).not.toMatch(/CONFERIR|PNI/);
      }
    }
  });

  it("mantém BCG ao nascer e não inclui clesrovimabe no conteúdo vacinal", () => {
    expect(calendario.privada.crianca[0][0]).toBe("Ao nascer");
    expect(calendario.privada.crianca[0][1].some((item) => item[0] === "BCG")).toBe(true);
    expect(JSON.stringify(calendario)).not.toMatch(/clesrovimabe|enflonsia/i);
    expect(JSON.stringify(FICHAS_PILOTO)).not.toMatch(/clesrovimabe|enflonsia/i);
  });

  it.each([
    ["gardasil", "HPV"], ["shingrix", "Herpes-zóster recombinante"],
    ["zóster", "Herpes-zóster recombinante"], ["prevenar", "Pneumocócica conjugada"],
    ["vaxneuvance", "Pneumocócica conjugada"], ["bexsero", "Meningocócica B"],
    ["meningite b", "Meningocócica B"], ["qdenga", "Dengue"], ["dengue", "Dengue"],
  ])("busca %s encontra a ficha de %s", (termo, nome) => {
    render(<App />);
    location.hash = "guia";
    fireEvent(window, new HashChangeEvent("hashchange"));
    fireEvent.change(screen.getByLabelText("Buscar vacina ou doença"), { target: { value: termo } });
    expect(document.body.textContent).toContain(nome);
    expect(document.querySelector(".ficha-piloto")).toBeTruthy();
    if (termo === "vaxneuvance") expect(screen.getByRole("link", { name: /Bula completa \(PDF\)/ }).getAttribute("href")).toBe("/bulas/vaxneuvance-msd.pdf");
  });

  it.each([
    ["Febre amarela", "Stamaril®", "stamaril-sanofi.pdf", ["9 meses", "4 anos", "10 dias", "menos de 6 meses", "ovo", "imunodeprimido", "timo", "miastenia", "timectomia", "látex", "60 anos", "gestante", "amamentando", "avaliação médica", "SC ou IM", "coagulação", "2 a 8 °C", "logo após preparar"]],
    ["Nirsevimabe (VSR)", "Beyfortus®", "beyfortus-sanofi.pdf", ["ao nascer", "menos de 5 kg, 50 mg", "5 kg ou mais, 100 mg", "antes de 1 ano", "quase 2 anos", "maior risco: 200 mg", "Alergia grave a componente", "IM na coxa", "mesma visita", "local diferente", "2 a 8 °C", "não congelar", "8 horas", "não volta para a geladeira"]],
    ["Hexavalente", "Hexaxim®", "hexaxim-sanofi.pdf", ["2, 4 e 6 meses", "15 meses", "6 semanas", "Alergia grave", "encefalopatia até 7 dias", "pertussis", "fenilalanina", "fenilcetonúria", "IM", "2 a 8 °C", "não congelar"]],
    ["Hexavalente", "Infanrix Hexa®", "infanrix-hexa-gsk.pdf", ["2, 4 e 6 meses", "15 meses", "2 meses", "Alergia grave", "encefalopatia até 7 dias", "pertussis", "IM", "2 a 8 °C", "não congelar", "após preparar, aplicar logo"]],
    ["VSR", "Arexvy®", "arexvy-gsk.pdf", ["Dose única IM no braço", "15 minutos", "18 anos", "gestação", "amamentação", "Guillain-Barré", "2 a 8 °C", "até 4 horas"]],
    ["VSR", "Abrysvo®", "abrysvo-pfizer.pdf", ["Dose única IM no braço", "15 minutos", "18 a 59 anos", "alto risco", "60 anos", "mesma vacina da gestante", "gestação", "amamentação", "Guillain-Barré", "2 a 8 °C", "até 4 horas"]],
  ])("exibe conteúdo e PDF da ficha %s, marca %s", (nome, produto, arquivo, trechos) => {
    render(<FichaPiloto card={nome} />);
    const marca = FICHAS_PILOTO[nome].marcas.find((item) => item.produto === produto);
    if (FICHAS_PILOTO[nome].marcas.length > 1) {
      expect(document.querySelector(".ficha-selo").textContent).toContain("muda por marca");
      fireEvent.click(screen.getByRole("tab", { name: produto }));
    }
    const texto = document.querySelector(".ficha-piloto").textContent;
    for (const trecho of trechos) expect(texto).toContain(trecho);
    expect(texto).not.toMatch(/CONFERIR|clesrovimabe|enflonsia|além da bula/i);
    const link = screen.queryByRole("link", { name: /Bula completa \(PDF\)/ });
    if (marca.pdf_pendente || marca.fonte.pdf_pendente) {
      expect(link).toBeNull();
    } else {
      expect(link.getAttribute("href")).toBe(`/bulas/${arquivo}`);
      expect(link.getAttribute("target")).toBe("_blank");
      expect(fs.statSync(path.resolve(process.cwd(), "public", "bulas", arquivo)).size).toBeGreaterThan(0);
    }
  });

  it.each([
    ["Hexavalente", "Hexaxim®", "Infanrix Hexa®", "fenilcetonúria", "após preparar, aplicar logo", "/bulas/infanrix-hexa-gsk.pdf"],
    ["VSR", "Arexvy®", "Abrysvo®", "A partir de 18 anos.", "só com alto risco", "/bulas/abrysvo-pfizer.pdf"],
  ])("troca ficha e PDF entre as marcas de %s", (nome, primeira, segunda, textoPrimeira, textoSegunda, pdf) => {
    render(<FichaPiloto card={nome} />);
    expect(document.querySelector(".ficha-piloto").textContent).toContain(textoPrimeira);
    fireEvent.click(screen.getByRole("tab", { name: segunda }));
    expect(screen.getByRole("tab", { name: primeira }).getAttribute("aria-selected")).toBe("false");
    expect(screen.getByRole("tab", { name: segunda }).getAttribute("aria-selected")).toBe("true");
    expect(document.querySelector(".ficha-piloto").textContent).not.toContain(textoPrimeira);
    expect(document.querySelector(".ficha-piloto").textContent).toContain(textoSegunda);
    expect(screen.getByRole("link", { name: /Bula completa \(PDF\)/ }).getAttribute("href")).toBe(pdf);
  });

  it.each([
    ["febre amarela", "Febre amarela", "stamaril-sanofi.pdf"],
    ["stamaril", "Febre amarela", "stamaril-sanofi.pdf"],
    ["beyfortus", "Nirsevimabe (VSR)", "beyfortus-sanofi.pdf"],
    ["hexavalente", "Hexavalente", "hexaxim-sanofi.pdf"],
    ["hexaxim", "Hexavalente", "hexaxim-sanofi.pdf"],
    ["infanrix hexa", "Hexavalente", "infanrix-hexa-gsk.pdf"],
    ["arexvy", "VSR", "arexvy-gsk.pdf"],
  ])("busca %s abre a ficha de %s", (termo, nome, arquivo) => {
    render(<App />);
    location.hash = "guia";
    fireEvent(window, new HashChangeEvent("hashchange"));
    fireEvent.change(screen.getByLabelText("Buscar vacina ou doença"), { target: { value: termo } });
    expect(document.body.textContent).toContain(nome);
    expect(screen.getByRole("link", { name: /Bula completa \(PDF\)/ }).getAttribute("href")).toBe(`/bulas/${arquivo}`);
  });

  it("abre a ficha materna quando a busca inicial por Abrysvo é da gestante", () => {
    sessionStorage.setItem("balcao-guia-busca", "VSR (materna)");
    sessionStorage.setItem("balcao-guia-ficha", "Abrysvo®");
    render(<App />);
    location.hash = "guia";
    fireEvent(window, new HashChangeEvent("hashchange"));
    expect(document.querySelector(".ficha-piloto").textContent).toContain("28 semanas");
  });

  it.each([
    ["DTPa + VIP", "Infanrix Penta®", "infanrix-penta-gsk.pdf", ["15 meses", "Hib conforme o histórico", "3 doses a partir de 2 meses", "pelo menos 1 mês", "segundo ano de vida", "até 5 anos", "Alergia grave", "encefalopatia de causa desconhecida", "7 dias", "coqueluche", "IM profunda", "coxa", "não congelar", "sonolência"]],
    ["DTPa + VIP", "Pentaxim®", "pentaxim-sanofi.pdf", ["15 meses", "Hib conforme o histórico", "3 doses a partir de 2 meses", "segundo ano de vida", "contraindicada acima de 7 anos", "Alergia grave", "encefalopatia", "IM profunda", "coxa", "não congelar", "sonolência"]],
    ["dTpa", "Refortrix®", "refortrix-gsk.pdf", ["a partir de 4 anos", "10 anos", "cada gestação", "20 semanas", "2 semanas", "Abrysvo®", "mais 2 doses", "1 a 6 meses", "encefalopatia", "trombocitopenia transitória", "complicação neurológica", "IM profunda", "deltoide", "não congelar", "dor de cabeça", "mal-estar"]],
    ["dTpa-VIP", "Refortrix IPV®", "refortrix-ipv-gsk.pdf", ["só como reforço", "a partir de 3 anos", "4 a 6 anos", "10 anos", "não substitui a combinada infantil dos 15 meses", "pólio", "encefalopatia", "complicação neurológica", "IM profunda", "deltoide", "não congelar", "primeiro dia"]],
    ["Tetraviral (SCRV)", "Priorix Tetra®", "priorix-tetra-gsk.pdf", ["15 meses", "vacina viva atenuada", "12 meses", "9 meses só em surto", "3 meses depois", "6 semanas, nunca menos de 4", "gestante", "neomicina", "anafilaxia", "imunoglobulina", "VZIG", "salicilatos", "febre amarela", "30 dias", "1 mês após a dose", "SC ou IM", "coagulação", "não congelar", "manchinhas"]],
    ["Tetraviral (SCRV)", "ProQuad®", "proquad-msd.pdf", ["15 meses", "vacina viva atenuada", "1 a 12 anos, dose única", "pelo menos 1 mês", "gestante", "neomicina", "anafilaxia", "imunoglobulina", "VZIG", "salicilatos", "febre amarela", "30 dias", "3 meses após a dose", "SC ou IM", "coagulação", "não congelar", "até 30 minutos", "manchinhas"]],
  ])("exibe conteúdo e PDF do lote 4 para %s, %s", (nome, produto, arquivo, trechos) => {
    render(<FichaPiloto card={nome} />);
    const marca = FICHAS_PILOTO[nome].marcas.find((item) => item.produto === produto);
    if (FICHAS_PILOTO[nome].marcas.length > 1) {
      expect(document.querySelector(".ficha-selo").textContent).toContain("muda por marca");
      fireEvent.click(screen.getByRole("tab", { name: produto }));
    }
    const texto = document.querySelector(".ficha-piloto").textContent;
    for (const trecho of trechos) expect(texto.toLowerCase()).toContain(trecho.toLowerCase());
    expect(texto).not.toMatch(/CONFERIR|clesrovimabe|enflonsia|além da bula/i);
    const link = screen.queryByRole("link", { name: /Bula completa \(PDF\)/ });
    if (marca.pdf_pendente || marca.fonte.pdf_pendente) {
      expect(link).toBeNull();
    } else {
      expect(link.getAttribute("href")).toBe(`/bulas/${arquivo}`);
      expect(link.getAttribute("target")).toBe("_blank");
      expect(fs.statSync(path.resolve(process.cwd(), "public", "bulas", arquivo)).size).toBeGreaterThan(0);
    }
  });

  it.each([
    ["DTPa + VIP", "Infanrix Penta®", "Pentaxim®", "até 5 anos", "acima de 7 anos", "/bulas/pentaxim-sanofi.pdf"],
    ["Tetraviral (SCRV)", "Priorix Tetra®", "ProQuad®", "6 semanas, nunca menos de 4", "até 30 minutos", "/bulas/proquad-msd.pdf"],
  ])("troca ficha e PDF entre marcas de %s", (nome, primeira, segunda, textoPrimeira, textoSegunda, pdf) => {
    render(<FichaPiloto card={nome} />);
    expect(document.querySelector(".ficha-piloto").textContent).toContain(textoPrimeira);
    fireEvent.click(screen.getByRole("tab", { name: segunda }));
    expect(screen.getByRole("tab", { name: segunda }).getAttribute("aria-selected")).toBe("true");
    expect(document.querySelector(".ficha-piloto").textContent).not.toContain(textoPrimeira);
    expect(document.querySelector(".ficha-piloto").textContent).toContain(textoSegunda);
    expect(screen.getByRole("link", { name: /Bula completa \(PDF\)/ }).getAttribute("href")).toBe(pdf);
    fireEvent.click(screen.getByRole("tab", { name: primeira }));
    expect(document.querySelector(".ficha-piloto").textContent).toContain(textoPrimeira);
  });

  it.each([
    ["pentavalente", "DTPa + VIP", "infanrix-penta-gsk.pdf"],
    ["infanrix penta", "DTPa + VIP", "infanrix-penta-gsk.pdf"],
    ["pentaxim", "DTPa + VIP", "pentaxim-sanofi.pdf"],
    ["dtpa", "DTPa + VIP", "infanrix-penta-gsk.pdf"],
    ["refortrix", "dTpa", "refortrix-gsk.pdf"],
    ["refortrix ipv", "dTpa-VIP", "refortrix-ipv-gsk.pdf"],
    ["tetraviral", "Tetraviral (SCRV)", "priorix-tetra-gsk.pdf"],
    ["priorix tetra", "Tetraviral (SCRV)", "priorix-tetra-gsk.pdf"],
    ["proquad", "Tetraviral (SCRV)", "proquad-msd.pdf"],
  ])("busca %s abre a ficha de %s", (termo, nome, arquivo) => {
    render(<App />);
    location.hash = "guia";
    fireEvent(window, new HashChangeEvent("hashchange"));
    fireEvent.change(screen.getByLabelText("Buscar vacina ou doença"), { target: { value: termo } });
    expect(document.body.textContent).toContain(nome);
    expect(screen.getByRole("link", { name: /Bula completa \(PDF\)/ }).getAttribute("href")).toBe(`/bulas/${arquivo}`);
  });

  it("ao especificar Refortrix IPV, troca da ficha de dTpa para a de dTpa-VIP", () => {
    render(<App />);
    location.hash = "guia";
    fireEvent(window, new HashChangeEvent("hashchange"));
    const busca = screen.getByLabelText("Buscar vacina ou doença");
    fireEvent.change(busca, { target: { value: "refortrix" } });
    expect(screen.getByRole("link", { name: /Bula completa \(PDF\)/ }).getAttribute("href")).toBe("/bulas/refortrix-gsk.pdf");
    fireEvent.change(busca, { target: { value: "refortrix ipv" } });
    expect(screen.getByRole("link", { name: /Bula completa \(PDF\)/ }).getAttribute("href")).toBe("/bulas/refortrix-ipv-gsk.pdf");
  });

  it("abre a ficha infantil no card dos 15 meses sem oferecer Refortrix IPV", () => {
    render(<App />);
    location.hash = "privada";
    fireEvent(window, new HashChangeEvent("hashchange"));
    fireEvent.click(screen.getByRole("button", { name: "15 meses" }));
    const card = [...document.querySelectorAll("article.c")].find((item) => item.querySelector(".card-heading b")?.textContent === "DTPa + VIP");
    expect(card.textContent).toContain("Infanrix Penta®");
    expect(card.textContent).toContain("Pentaxim®");
    expect(card.textContent).not.toContain("Refortrix IPV");
    fireEvent.click([...card.querySelectorAll("button")].find((button) => button.textContent === "Bula resumida"));
    expect(document.querySelector(".ficha-drawer").textContent).toContain("Infanrix Penta®");
    expect(document.querySelector(".ficha-drawer").textContent).not.toContain("Refortrix IPV");
    fireEvent.click(document.querySelector(".ficha-overlay"));
    expect(document.querySelector(".ficha-drawer")).toBeNull();
  });

  it.each([
    ["Hepatite A", "vaqta", "vaqta-msd.pdf", ["2 doses", "6 meses", "12 meses", "gestação", "avaliação de risco"]],
    ["Hepatites A e B", "twinrix", "twinrix-gsk.pdf", ["abaixo de 16 anos", "0 e 6 meses", "a partir de 16 anos", "0, 1 e 6 meses", "12 meses", "não tomou hepatite B", "formulação adulto"]],
    ["Rotavírus", "rotateq", "rotateq-msd.pdf", ["3 doses aos 2, 4 e 6 meses", "6 a 32 semanas", "primeira dose até 12 semanas", "via oral"]],
    ["Tríplice viral", "m-m-r ii", "mmr-ii-msd.pdf", ["12 meses", "15 meses", "2 doses", "intervalo mínimo de 1 mês", "60 anos", "vacina viva", "gestante", "imunodeprimido"]],
    ["Varicela", "varivax", "varivax-msd.pdf", ["12 meses", "2 doses", "abaixo de 13 anos", "3 meses", "a partir de 13 anos", "1 a 2 meses", "vacina viva", "gestante", "imunodeprimido"]],
    ["Febre tifoide", "typhim", "typhim-vi-sanofi.pdf", ["viagem", "dose única", "2 anos", "até 3 anos", "risco persistir", "SC ou IM"]],
  ])("busca e exibe esquema e PDF do lote 5 para %s", (nome, termo, arquivo, trechos) => {
    render(<App />);
    location.hash = "guia";
    fireEvent(window, new HashChangeEvent("hashchange"));
    fireEvent.change(screen.getByLabelText("Buscar vacina ou doença"), { target: { value: termo } });
    const ficha = document.querySelector(".ficha-piloto");
    expect(ficha).toBeTruthy();
    expect(ficha.textContent).toContain("Esquema básico");
    for (const trecho of trechos) expect(ficha.textContent.toLowerCase()).toContain(trecho.toLowerCase());
    expect(document.body.textContent).not.toMatch(/CONFERIR|clesrovimabe|enflonsia/i);
    const marca = FICHAS_PILOTO[nome].marcas[0];
    const link = screen.queryByRole("link", { name: /Bula completa \(PDF\)/ });
    if (marca.pdf_pendente || marca.fonte.pdf_pendente) {
      expect(link).toBeNull();
    } else {
      expect(link.getAttribute("href")).toBe(`/bulas/${arquivo}`);
      expect(link.getAttribute("target")).toBe("_blank");
      expect(fs.statSync(path.resolve(process.cwd(), "public", "bulas", arquivo)).size).toBeGreaterThan(0);
    }
  });

  it("exibe a contraindicação preenchida de Twinrix sem seções vazias", () => {
    render(<FichaPiloto card="Hepatites A e B" />);
    expect(screen.getByText("Pode aplicar hoje?")).toBeTruthy();
    expect(screen.getByText("Hipersensibilidade a qualquer componente ou a dose anterior.")).toBeTruthy();
    expect(screen.queryByText("Aplicação")).toBeNull();
    expect(screen.queryByText("Reações esperadas")).toBeNull();
    expect(screen.getByText("Esquema básico")).toBeTruthy();
  });
});
