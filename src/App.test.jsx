import {afterEach,describe,it,expect} from "vitest";
import {cleanup,fireEvent,render,screen,within} from "@testing-library/react";
import App from "./App";
import Intervalos from "./views/Intervalos";
import {avisoDeLicenciamento} from "./lib/avisosCard";

afterEach(()=>{cleanup();location.hash="";sessionStorage.clear()});
const go=h=>{location.hash=h;fireEvent(window,new HashChangeEvent("hashchange"))};
const conferirSemBlocosResgate=()=>{
  const texto=document.body.textContent;
  for(const trecho of [
    "Atraso e esquemas de resgate",
    "Atraso e esquemas incompletos",
    "Orientações especiais e esquemas de resgate",
    "Resgate HPV no SUS",
    "Nimenrix® (Pfizer), bula profissional, Tabela 18",
    "Vaxneuvance® (MSD), SBIm — NT de recuperação de esquemas em atraso",
    "Atrasou a 2ª dose além de 6 meses?",
    "Esquema atrasado não se reinicia",
    "Prevenar 20®, não vacinados: início de 7 a menos de 12 meses",
  ]) expect(texto).not.toContain(trecho);
};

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

  it("usa o mesmo corte SUS aos 10 anos no Início e na Caderneta, com dengue",()=>{
    render(<App/>);
    go("#inicio");
    fireEvent.change(screen.getByLabelText(/^Anos/),{target:{value:"10"}});
    fireEvent.change(screen.getByLabelText(/^Meses/),{target:{value:"0"}});
    fireEvent.click(screen.getByRole("button",{name:"SUS"}));
    expect(document.querySelector(".res").textContent).toContain("Adolescente");
    expect([...document.querySelectorAll("article.c .card-heading b")].some(item=>item.textContent==="Dengue")).toBe(true);

    go("#caderneta");
    fireEvent.click(screen.getByRole("button",{name:"SUS"}));
    fireEvent.change(screen.getByLabelText(/^Anos/),{target:{value:"9"}});
    fireEvent.change(screen.getByLabelText(/^Meses/),{target:{value:"11"}});
    const temDengue=()=>[...document.querySelectorAll(".ck b")].some(item=>item.textContent==="Dengue");
    expect(temDengue()).toBe(false);
    fireEvent.change(screen.getByLabelText(/^Anos/),{target:{value:"10"}});
    fireEvent.change(screen.getByLabelText(/^Meses/),{target:{value:"0"}});
    expect(temDengue()).toBe(true);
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

  it.each(["shingrix","bexsero"])("não inclui gestante no público indicado de %s",termo=>{
    render(<App/>);go("#guia");
    fireEvent.change(screen.getByLabelText("Buscar vacina ou doença"),{target:{value:termo}});
    const card=document.querySelector("article.c");
    const indicacao=[...card.querySelectorAll("p")].find(p=>p.textContent.startsWith("Indicada para:"));
    expect(indicacao).toBeTruthy();
    expect(indicacao.textContent).not.toContain("Gestante");
    expect(indicacao.textContent).toMatch(/Adulto/);
  });

  it("mostra somente a orientação simples de gripe no card particular do idoso",()=>{
    render(<App/>);
    fireEvent.change(screen.getByLabelText(/^Anos/),{target:{value:"60"}});
    fireEvent.change(screen.getByLabelText(/^Meses/),{target:{value:"0"}});
    const verificar=()=>{
      const card=[...document.querySelectorAll("article.c")].find(item=>item.querySelector(".card-heading b")?.textContent==="Gripe (Influenza)");
      expect(card.textContent).toContain("Dose única anual. A partir dos 60 anos, preferir a vacina de alta dose.");
      expect(card.textContent).not.toMatch(/tetravalente|4 cepas|3V ou 4V|HD3V/i);
    };
    verificar();
    go("#privada");
    fireEvent.click(screen.getByRole("button",{name:"Idoso"}));
    verificar();
  });

  it.each(["#privada","#sus"])("destaca as vacinas contraindicadas na gestação em %s",aba=>{
    render(<App/>);go(aba);
    fireEvent.click(screen.getByRole("button",{name:"Gestante"}));
    const cards=[...document.querySelectorAll("article.c")];
    for(const nome of ["Tríplice viral","Varicela","HPV","Dengue"]){
      const card=cards.find(item=>item.querySelector(".card-heading b")?.textContent.startsWith(nome));
      expect(card.classList.contains("contraindicada-gestacao")).toBe(true);
      expect(within(card).getByText("Não aplicar na gestação").classList.contains("selo-gestacao")).toBe(true);
    }
    for(const nome of ["Febre amarela","Gripe"]){
      const card=cards.find(item=>item.querySelector(".card-heading b")?.textContent.startsWith(nome)||item.querySelector(".card-heading small")?.textContent===nome);
      expect(card.querySelector(".selo-gestacao")).toBeNull();
      expect(card.classList.contains("contraindicada-gestacao")).toBe(false);
    }
  });

  it("mostra mensagem sem lista quando a busca não encontra vacina",()=>{
    render(<App/>);go("#guia");
    const busca=screen.getByLabelText("Buscar vacina ou doença");
    for(const termo of ["vacina inexistente xyz","!!!"]){
      fireEvent.change(busca,{target:{value:termo}});
      expect(screen.getByText("Nenhuma vacina encontrada.")).toBeTruthy();
      expect(document.querySelectorAll(".item-vacina")).toHaveLength(0);
    }
    fireEvent.change(busca,{target:{value:""}});
    expect(document.querySelectorAll(".item-vacina").length).toBeGreaterThan(0);
  });

  it("oculta os blocos de resgate nas telas e mantém os cartões normais",()=>{
    render(<App/>);
    fireEvent.change(screen.getByLabelText(/^Anos/),{target:{value:"0"}});
    fireEvent.change(screen.getByLabelText(/^Meses/),{target:{value:"0"}});
    expect(document.querySelectorAll("article.c").length).toBeGreaterThan(0);
    conferirSemBlocosResgate();

    go("#privada");
    fireEvent.click(screen.getByRole("button",{name:"Adulto"}));
    expect(document.querySelectorAll("article.c").length).toBeGreaterThan(0);
    conferirSemBlocosResgate();
    fireEvent.click(screen.getByRole("button",{name:"Gestante"}));
    expect(document.querySelectorAll("article.c").length).toBeGreaterThan(0);
    conferirSemBlocosResgate();

    go("#sus");
    fireEvent.click(screen.getByRole("button",{name:"Adolescente"}));
    expect(document.querySelectorAll("article.c").length).toBeGreaterThan(0);
    conferirSemBlocosResgate();

    go("#inicio");
    fireEvent.change(screen.getByLabelText(/^Anos/),{target:{value:"16"}});
    fireEvent.change(screen.getByLabelText(/^Meses/),{target:{value:"0"}});
    fireEvent.click(screen.getByRole("button",{name:"SUS"}));
    expect(document.querySelectorAll("article.c").length).toBeGreaterThan(0);
    conferirSemBlocosResgate();

    go("#guia");
    fireEvent.change(screen.getByPlaceholderText(/Buscar vacina ou doença/),{target:{value:"nimenrix"}});
    expect(document.querySelectorAll("article.c").length).toBeGreaterThan(0);
    conferirSemBlocosResgate();

    go("#caderneta");
    fireEvent.change(screen.getByLabelText(/^Anos/),{target:{value:"1"}});
    fireEvent.change(screen.getByLabelText(/^Meses/),{target:{value:"0"}});
    expect(document.querySelectorAll(".ck").length).toBeGreaterThan(0);
    conferirSemBlocosResgate();
  });

  it("mantém o calculador de intervalos sem o bloco de resgate",()=>{
    render(<Intervalos/>);
    expect(screen.getByText("Coadministração")).toBeTruthy();
    expect(screen.getByText("Intervalos de referência")).toBeTruthy();
    conferirSemBlocosResgate();
  });

  it("reordena recomendações de saúde sem remover cards e restaura a ordem ao desmarcar",()=>{
    render(<App/>);
    fireEvent.change(screen.getByLabelText(/^Anos/),{target:{value:"35"}});
    fireEvent.change(screen.getByLabelText(/^Meses/),{target:{value:"0"}});
    const ordemOriginal=[...document.querySelectorAll("article.c .card-heading b")].map((item)=>item.textContent);
    const totalOriginal=document.querySelectorAll("article.c").length;
    expect(document.querySelectorAll(".condicao-card")).toHaveLength(0);
    const toggle=screen.getByRole("button",{name:"Tem alguma condição de saúde?"});
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByRole("group",{name:"Condições de saúde"})).toBeNull();
    fireEvent.click(toggle);

    const diabetes=screen.getByRole("button",{name:"Diabetes"});
    const coracao=screen.getByRole("button",{name:"Coração/pulmão"});
    fireEvent.click(diabetes);
    const artigosDiabetes=[...document.querySelectorAll("article.c")];
    expect(artigosDiabetes).toHaveLength(totalOriginal);
    expect(artigosDiabetes[0].querySelector(".condicao-card")).toBeTruthy();
    expect(artigosDiabetes.map((item)=>item.querySelector(".card-heading b").textContent)).not.toEqual(ordemOriginal);

    fireEvent.click(coracao);
    const gripeAmbas=[...document.querySelectorAll("article.c")].find((item)=>item.querySelector(".card-heading b")?.textContent==="Gripe (Influenza)");
    expect(gripeAmbas.querySelectorAll(".condicao-card")).toHaveLength(2);
    expect(gripeAmbas.textContent).toContain("Recomendada para diabetes");
    expect(gripeAmbas.textContent).toContain("Recomendada para coração/pulmão");

    fireEvent.click(diabetes);
    const gripeCoracao=[...document.querySelectorAll("article.c")].find((item)=>item.querySelector(".card-heading b")?.textContent==="Gripe (Influenza)");
    expect(gripeCoracao.querySelectorAll(".condicao-card")).toHaveLength(1);
    expect(gripeCoracao.textContent).not.toContain("Recomendada para diabetes");
    fireEvent.click(coracao);
    expect([...document.querySelectorAll("article.c .card-heading b")].map((item)=>item.textContent)).toEqual(ordemOriginal);
    expect(document.querySelectorAll(".condicao-card")).toHaveLength(0);
  });

  it("destaca VPC20 para adolescente com condição selecionada sem alterar a lista inicial",()=>{
    render(<App/>);
    fireEvent.change(screen.getByLabelText(/^Anos/),{target:{value:"17"}});
    fireEvent.change(screen.getByLabelText(/^Meses/),{target:{value:"0"}});
    expect([...document.querySelectorAll("article.c .card-heading b")].some((item)=>item.textContent==="Pneumocócica 20")).toBe(false);
    fireEvent.click(screen.getByRole("button",{name:"Tem alguma condição de saúde?"}));
    fireEvent.click(screen.getByRole("button",{name:"Diabetes"}));
    const pneumo=[...document.querySelectorAll("article.c")].find((item)=>item.querySelector(".card-heading b")?.textContent==="Pneumocócica 20");
    expect(pneumo).toBeTruthy();
    expect(pneumo.textContent).toContain("VPC20, dose única se não recebeu vacina conjugada.");
    expect(pneumo.textContent).toContain("Recomendada para diabetes");
  });

  it("mantém o card normal de herpes-zóster e oculta a nota arquivada de recuperação",()=>{
    render(<App/>);
    fireEvent.change(screen.getByLabelText(/^Anos/),{target:{value:"55"}});
    fireEvent.change(screen.getByLabelText(/^Meses/),{target:{value:"0"}});
    const card=[...document.querySelectorAll("article.c")].find((item)=>item.querySelector(".card-heading b")?.textContent==="Herpes-zóster");
    expect(card).toBeTruthy();
    expect(card.textContent).toContain("Rotina a partir de 50 anos: 2 doses com 2 meses de intervalo.");
    expect(card.textContent).not.toContain("Atrasou a 2ª dose além de 6 meses?");
  });

  it("mantém o esquema HPV e arquiva a nota de licenciamento do Gardasil 9 sem exibi-la",()=>{
    const notaArquivada=avisoDeLicenciamento("HPV",{privado:true,grupo:"Adulto"});
    expect(notaArquivada.titulo).toBe("Gardasil 9®: esquema SBIm além da bula");
    expect(notaArquivada.conteudo).toContain("A bula licencia a vacina de 9 a 45 anos");

    const conferirSemNotaLicenciamento=()=>{
      const texto=document.body.textContent;
      for(const trecho of [
        "Gardasil 9®: esquema SBIm além da bula",
        "O esquema do app segue a SBIm, além da bula.",
        "A bula licencia a vacina de 9 a 45 anos",
        "fora do licenciamento, decisão compartilhada.",
      ]) expect(texto).not.toContain(trecho);
    };
    const conferirCardHPV=()=>{
      const card=[...document.querySelectorAll("article.c")].find((item)=>item.querySelector(".card-heading b")?.textContent==="HPV 9");
      expect(card).toBeTruthy();
      expect(card.textContent).toContain("HPV9, 3 doses (0, 1 a 2 e 6 meses)");
      conferirSemNotaLicenciamento();
    };

    render(<App/>);
    fireEvent.change(screen.getByLabelText(/^Anos/),{target:{value:"21"}});
    fireEvent.change(screen.getByLabelText(/^Meses/),{target:{value:"0"}});
    conferirCardHPV();

    go("#privada");
    fireEvent.click(screen.getByRole("button",{name:"Adulto"}));
    conferirCardHPV();

    go("#sus");
    fireEvent.click(screen.getByRole("button",{name:"Adulto"}));
    conferirSemNotaLicenciamento();

    go("#guia");
    fireEvent.change(screen.getByPlaceholderText(/Buscar vacina ou doença/),{target:{value:"Gardasil 9"}});
    expect(document.querySelectorAll("article.c")).toHaveLength(1);
    conferirSemNotaLicenciamento();
  });

  it("mantém o recolhimento da ficha como botão e o PDF como link",()=>{
    render(<App/>);go("#guia");
    fireEvent.change(screen.getByPlaceholderText(/Buscar vacina ou doença/),{target:{value:"nimenrix"}});
    expect(screen.getByRole("button",{name:"Recolher ficha"}).className).toContain("botao-recolher-ficha");
    expect(document.querySelector(".botao-bula")?.textContent).toBe("Bula completa (PDF)");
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
