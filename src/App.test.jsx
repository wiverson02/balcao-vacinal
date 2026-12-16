import {afterEach,describe,it,expect} from "vitest";
import {cleanup,fireEvent,render,screen} from "@testing-library/react";
import App from "./App";

afterEach(()=>{cleanup();location.hash="";sessionStorage.clear()});
const go=h=>{location.hash=h;fireEvent(window,new HashChangeEvent("hashchange"))};

describe("Balcão Vacinal - regressão da simplificação",()=>{
  it("mostra apenas as abas de navegação disponíveis",()=>{
    render(<App/>);
    for(const nome of ["Particular","SUS","Buscar vacina","O que está atrasado?","Materiais"]) {
      expect(screen.getByRole("link",{name:nome})).toBeTruthy();
    }
    expect(screen.queryByRole("link",{name:"Quando voltar?"})).toBeNull();
  });

  it("não mostra Prematuro nem o banner grande de pacientes especiais",()=>{
    render(<App/>);go("#privada");
    expect(screen.queryByRole("button",{name:"Prematuro"})).toBeNull();
    expect(screen.queryByRole("region",{name:"Pacientes especiais e imunossuprimidos"})).toBeNull();
  });

  it("exibe o rodapé curto com a data dos dados",()=>{
    render(<App/>);
    expect(document.querySelector("footer").textContent).toBe(
      "SBIm 2026/27 · PNI 2026 · atualizado em 16/12/2026 · não substitui a avaliação profissional"
    );
  });

  it("Buscar vacina começa fechada e abre somente o item escolhido",()=>{
    render(<App/>);go("#guia");
    expect(document.querySelectorAll("article.c")).toHaveLength(0);
    const items=[...screen.getAllByRole("button",{expanded:false})];
    const hex=item=>items.find(x=>x.textContent.includes("Hexavalente"));
    expect(hex()).toBeTruthy();
    fireEvent.click(hex());
    expect(document.querySelectorAll("article.c")).toHaveLength(1);
    fireEvent.click(hex());
    expect(document.querySelectorAll("article.c")).toHaveLength(0);
  });

  it("busca por marca filtra e abre o resultado",()=>{
    render(<App/>);go("#guia");
    fireEvent.change(screen.getByPlaceholderText(/Buscar vacina ou doença/),{target:{value:"nimenrix"}});
    expect(document.body.textContent).toContain("Meningocócica ACWY");
    expect(document.querySelectorAll("article.c")).toHaveLength(1);
  });

  it("usa o esquema Beyfortus® nas três telas privadas e não exibe referências removidas",()=>{
    const esquema="Esquema, dose única IM ao nascer:\n• Beyfortus®: menos de 5 kg, 50 mg · 5 kg ou mais, 100 mg\n• Se não tomou ao nascer, pode aplicar até antes de 1 ano\n• De 1 ano até quase 2 anos, maior risco: 200 mg";
    const referenciasRemovidas=["clesro"+"vimabe","En"+"flonsia"];
    const conferirCard=()=>{
      const card=[...document.querySelectorAll("article.c")].find((item)=>item.querySelector(".card-heading b")?.textContent==="Anticorpo VSR (nirsevimabe)");
      expect(card).toBeTruthy();
      expect(card.querySelector(".card-heading small").textContent).toBe("Bronquiolite no bebê");
      expect(card.querySelector(":scope > p").textContent).toBe(esquema);
      expect(card.querySelector(".card-diferencial")).toBeNull();
      expect(card.querySelector(".beneficio").textContent).toBe("💡 Por que recomendar: Ajuda a proteger o bebê contra doença grave causada pelo VSR.");
      expect(card.textContent).not.toMatch(/anticorpo monoclonal|não é vacina/i);
      for(const referencia of referenciasRemovidas) {
        expect(document.body.textContent.toLowerCase()).not.toContain(referencia.toLowerCase());
      }
    };

    render(<App/>);
    fireEvent.change(screen.getByLabelText(/^Anos/),{target:{value:"0"}});
    fireEvent.change(screen.getByLabelText(/^Meses/),{target:{value:"0"}});
    conferirCard();

    go("#privada");
    conferirCard();

    go("#guia");
    fireEvent.change(screen.getByPlaceholderText(/Buscar vacina ou doença/),{target:{value:"nirsevimabe"}});
    conferirCard();
  });
});
