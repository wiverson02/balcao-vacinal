import {describe,it,expect} from "vitest";
import {descricaoBusca,rotularCard} from "./rotulosCard";
import {criarModeloCardGuia,indiceGuiaPublico} from "./guiaCardModel";

const rotulos = [
  ["BCG", "BCG", "Tuberculose grave"],
  ["Hepatite B", "Hepatite B", "Hepatite B"],
  ["Nirsevimabe (VSR)", "Anticorpo VSR (nirsevimabe)", "Bronquiolite no bebê"],
  ["Hexavalente", "Hexavalente (6 em 1)", "6 doenças da infância"],
  ["Pneumocócica conjugada", "Pneumocócica 20", "Pneumonia, otite e sinusite"],
  ["Rotavírus", "Rotavírus", "Gastroenterite (Diarreia e vômitos intensos)"],
  ["Meningocócica B", "Meningocócica B", "Meningite tipo B"],
  ["Meningocócica ACWY", "Meningocócica ACWY", "Meningite tipos A, C, W e Y"],
  ["Influenza", "Gripe (Influenza)", "Gripe"],
  ["Covid-19", "Covid-19", "Covid-19"],
  ["Febre amarela", "Febre amarela", "Febre amarela"],
  ["Tríplice viral", "Tríplice viral", "Sarampo, caxumba e rubéola"],
  ["Varicela", "Varicela", "Catapora"],
  ["Tetraviral (SCRV)", "Tetraviral", "Sarampo, caxumba, rubéola e catapora"],
  ["Hepatite A", "Hepatite A", "Hepatite A"],
  ["DTPa + VIP", "DTPa + VIP", "Difteria, tétano, coqueluche e poliomielite"],
  ["dTpa-VIP", "dTpa-VIP (reforço)", "Difteria, tétano, coqueluche e poliomielite"],
  ["dTpa", "dTpa (reforço)", "Difteria, tétano e coqueluche"],
  ["Dengue", "Dengue", "Dengue"],
  ["HPV", "HPV 9", "HPV (cânceres e verrugas)"],
  ["Hepatites A e B", "Hepatites A e B", "Hepatites A e B"],
  ["Herpes-zóster recombinante", "Herpes-zóster", "Cobreiro"],
  ["VSR", "VSR (adulto e idoso)", "Infecção respiratória por VSR"],
  ["VSR (materna)", "VSR (gestante)", "Bronquiolite no bebê"],
  ["Febre tifoide", "Febre tifoide", "Febre tifoide (viagem)"],
];

describe("rótulos dos cards da rede privada e do Guia",()=>{
  it.each(rotulos)("mostra os títulos definidos para %s", (nome,titulo,protecao)=>{
    const doses=["Vacina original","Descrição original","Esquema original",[],{}];
    expect(rotularCard(nome,doses)).toEqual([titulo,protecao,"Esquema original",[],{}]);
  });

  it("preserva o conteúdo quando a vacina não tem rótulo personalizado",()=>{
    const vacina=["Vacina sem mapeamento","Proteção","Esquema"];
    expect(rotularCard(vacina[0],vacina)).toBe(vacina);
  });

  it("distingue as três opções de VSR na busca",()=>{
    const vazia={v:["", "", ""]};
    expect(descricaoBusca("Nirsevimabe (VSR)",{},vazia)).toBe("Anticorpo do bebê");
    expect(descricaoBusca("VSR",{},vazia)).toBe("Adultos e idosos");
    expect(descricaoBusca("VSR (materna)",{},vazia)).toBe("Gestantes");
  });

  it("não repete o título em nenhum subtítulo da busca",()=>{
    const {mapa,guias}=indiceGuiaPublico;
    for(const nome of Object.keys(mapa)){
      const modelo=criarModeloCardGuia(nome,guias[nome]);
      const descricao=descricaoBusca(nome,guias[nome],modelo);
      expect(descricao.trim().toLowerCase(),nome).not.toBe(nome.trim().toLowerCase());
    }
  });
});
