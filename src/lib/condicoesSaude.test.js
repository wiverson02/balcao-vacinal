import {describe,it,expect} from "vitest";
import {recomendacoesParaCard} from "./condicoesSaude";

describe("recomendações por condição de saúde",()=>{
  const opcoes={
    condicoesAtivas:["diabetes"],
    grupo:"Adulto",
    idadeMeses:420,
    privado:true,
  };

  it("não recomenda sem condição ativa ou sem fonte disponível",()=>{
    expect(recomendacoesParaCard("Influenza",{...opcoes,condicoesAtivas:[]})).toEqual([]);
    expect(recomendacoesParaCard("Influenza",{...opcoes,fontesDisponiveis:[]})).toEqual([]);
  });

  it("respeita os limites de idade e o grupo antes de criar o selo",()=>{
    expect(recomendacoesParaCard("Herpes-zóster recombinante",{
      ...opcoes,
      grupo:"Adolescente",
      idadeMeses:17*12,
    })).toEqual([]);
    expect(recomendacoesParaCard("Herpes-zóster recombinante",{
      ...opcoes,
      grupo:"Adolescente",
      idadeMeses:18*12,
    })).toHaveLength(1);
    expect(recomendacoesParaCard("VSR",{
      ...opcoes,
      grupo:"Idoso",
      idadeMeses:59*12,
    })).toEqual([]);
    expect(recomendacoesParaCard("VSR",{
      ...opcoes,
      grupo:"Idoso",
      idadeMeses:60*12,
    })).toHaveLength(1);
    expect(recomendacoesParaCard("Influenza",{
      ...opcoes,
      grupo:"Idoso",
      idadeMeses:60*12,
    })[0].linha).toContain("prefira alta concentração");
  });
});
