window.scrollTo=()=>{};
import {render,screen,fireEvent,cleanup,act} from "@testing-library/react";import {describe,it,expect,afterEach,vi} from "vitest";import App from "./App";
import Card from "./components/Card";
import ResgateHPV from "./components/ResgateHPV";
import calendario from "./data/calendario.json";import produtos from "./data/produtos.json";import {resolverBeneficio} from "./lib";
afterEach(()=>{cleanup();location.hash="";sessionStorage.clear()});
const go=h=>{location.hash=h;fireEvent(window,new HashChangeEvent("hashchange"))};
const idade=(a,m)=>{fireEvent.change(screen.getByLabelText(/^Anos/),{target:{value:String(a)}});fireEvent.change(screen.getByLabelText(/^Meses/),{target:{value:String(m)}})};
const txt=()=>document.body.textContent;
const cartoes=()=>[...document.querySelectorAll("article.c")];
const cartao=(titulo)=>cartoes().find(x=>x.querySelector(".card-heading b")?.textContent===titulo);
const opcaoDe=(inicio)=>[...document.querySelector("select").options].findIndex(o=>o.textContent.startsWith(inicio));
const calcular=(inicio,data)=>{const select=document.querySelector("select");fireEvent.change(select,{target:{value:String(opcaoDe(inicio))}});fireEvent.change(document.querySelector("input[type=date]"),{target:{value:data}});return document.querySelector(".res").textContent};
describe("Balcão Vacinal",()=>{
  it("a tela inicial não exibe a seção de atalhos",()=>{render(<App/>);expect(txt()).not.toContain("Atalhos");expect(document.querySelectorAll(".card2")).toHaveLength(0)});
  it("idade de 2 meses mostra a faixa e o nome comercial da rede",()=>{render(<App/>);idade(0,2);expect(txt()).toContain("2 meses · Criança");expect(txt()).toContain("Hexaxim");expect(txt()).toContain("RotaTeq")});
  it("separa idade, grupo e faixa na tela inicial",()=>{render(<App/>);idade(0,2);expect(document.querySelector(".res").textContent).toBe("2 meses · Criança · faixa 2 meses");idade(30,0);expect(document.querySelector(".res").textContent).toBe("30 anos · Adulto")});
  it("card de hexavalente mostra Hexaxim e Infanrix Hexa",()=>{const {container}=render(<Card privado v={["Hexavalente","",""]}/>);const card=container.querySelector(".cm").textContent;expect(card).toContain("Hexaxim®");expect(card).toContain("Infanrix Hexa®");expect(card).not.toMatch(/Pentaxim|Infanrix Penta|pentavalentes acelulares/i)});
  it("cards ficam abertos sem painel farmacêutico nem controle de expansão",()=>{const {container}=render(<Card privado v={["Hexavalente","",""]}/>);const card=container.querySelector(".c"),beneficio=card.querySelector(".beneficio");expect(card.tagName).toBe("ARTICLE");expect(card.querySelector("details, .card-heading button")).toBeNull();expect(card.querySelector(".card-heading b").textContent).toBe("Hexavalente");expect(beneficio.textContent).toContain("Por que recomendar:");expect(card.textContent).not.toContain("Informações para o farmacêutico")});
  it("não mostra campos técnicos nem bula enquanto o painel está removido",()=>{const dados={rede:"privada",apresentacoes:["0,5 mL"],faixa_etaria:["Adultos"],fabricante:"Fabricante X",esquema_doses:["Uma dose"],indicacoes:["Indicação X"],diferenciais_clinicos:["Detalhe clínico"],conservacao_temperatura:"Entre 2 e 8 °C",diluicao_preparo:"Pronta para uso",via_sitio_aplicacao:"Intramuscular",intervalos_minimos:["12 meses"],eventos_adversos:["Dor no local"],contraindicacoes:["Contraindicação X"]};const {container}=render(<Card privado dadosGuia={dados} v={["Vacina","Proteção","Esquema original",[],{ficha_imunizacao:"Ficha interna"}]}/>);const card=container.querySelector(".c");expect(card.textContent).toContain("Esquema original");expect(card.textContent).toContain("Esquema de doses: Uma dose");expect(card.textContent).toContain("Indicações: Indicação X");expect(card.querySelector(".card-farmaceutico, .bula-link")).toBeNull();expect(card.textContent).not.toMatch(/Apresentações|Fabricante X|Conservação e temperatura|Diluição e preparo|Intramuscular|Intervalos mínimos|Eventos adversos|Contraindicação X|Ficha de imunização|Consultar bula na Anvisa/)});
  it("o menu usa palavras simples para as telas",()=>{render(<App/>);for(const nome of ["Particular","SUS","Buscar vacina","Quando voltar?","O que está atrasado?"])expect(screen.getByRole("link",{name:nome})).toBeTruthy();go("#intervalos");expect(screen.getByRole("heading",{name:"Quando voltar?"})).toBeTruthy();go("#caderneta");expect(screen.getByRole("heading",{name:"O que está atrasado?"})).toBeTruthy()});
  it("febre amarela mostra diferencial e benefício adequado a cada público",()=>{const beneficios=[["Criança","Protege contra a febre amarela, doença grave transmitida por mosquito"],["Adolescente","Quem só tomou uma dose pode ter falha de proteção"],["Adulto","a SBIm recomenda a segunda dose 10 anos depois"],["Idoso","a indicação é avaliada caso a caso, pesando o risco da doença e o de eventos adversos"],["Gestante","Normalmente contraindicada; só se o risco da infecção superar o da vacina."]];const {container,rerender}=render(<Card privado grupo="Criança" v={["Febre amarela","",""]}/>);for(const [grupo,trecho] of beneficios){rerender(<Card privado grupo={grupo} v={["Febre amarela","",""]}/>);const card=container.querySelector(".c");expect(card.querySelector(".diferencial").textContent).toBe("Dose integral Stamaril®; SBIm recomenda 2ª dose após 10 anos");expect(card.querySelector(".beneficio").textContent).toContain(trecho)}});
  it("card renderiza blocos adicionais sem interpretar o conteúdo como HTML",()=>{const {container}=render(<Card v={["Vacina","","",[{tipo:"alerta",titulo:"Atenção",conteudo:"<script>texto</script>"}]]}/>);const extra=container.querySelector(".extra-alerta");expect(extra.textContent).toContain("<script>texto</script>");expect(extra.querySelector("script")).toBeNull()});
  it("faixas por idade: adolescente, adulto, idoso e gestante",()=>{render(<App/>);idade(15,0);expect(txt()).toContain("Adolescente");idade(30,0);expect(txt()).toContain("Adulto");idade(70,0);expect(txt()).toContain("Idoso");idade(28,0);fireEvent.click(screen.getByLabelText(/Paciente gestante/));expect(txt()).toContain("Gestante")});
  it("alternar para SUS tira as etiquetas Pague Menos",()=>{render(<App/>);idade(0,2);expect(document.querySelectorAll(".pill").length).toBeGreaterThan(0);fireEvent.click(screen.getByRole("button",{name:"SUS"}));expect(document.querySelectorAll(".pill").length).toBe(0);expect(txt()).toContain("Pentavalente")});
  it("calendário privado: mostra atrasos e orientações especiais por grupo",()=>{render(<App/>);go("#privada");for(const g of ["Adolescente","Adulto","Idoso"]){fireEvent.click(screen.getByRole("button",{name:g}));expect(txt()).toContain("Atraso e esquemas incompletos")}fireEvent.click(screen.getByRole("button",{name:"Gestante"}));expect(txt()).toContain("Orientações especiais e esquemas de resgate")});
  it("calendário SUS e privado mostram cards em todas as faixas da criança",()=>{for(const h of ["#privada","#sus"]){render(<App/>);go(h);for(const b of document.querySelectorAll(".tabs button")){fireEvent.click(b);expect(document.querySelectorAll("article.c").length).toBeGreaterThan(0)}cleanup()}});
  it("dTpa-VIP aparece na faixa de 4-6 anos em Início, calendário, Guia, Intervalos e Caderneta",()=>{render(<App/>);idade(4,0);expect(txt()).toContain("dTpa-VIP");expect(txt()).toContain("Refortrix IPV® (GSK)");go("#privada");fireEvent.click(screen.getByRole("button",{name:"4-6 anos"}));expect(txt()).toContain("dTpa-VIP");fireEvent.click(screen.getByRole("button",{name:"15 meses"}));expect(txt()).toContain("DTPa + VIP");fireEvent.click(screen.getByRole("button",{name:"4-6 anos"}));go("#guia");fireEvent.change(screen.getByPlaceholderText(/Buscar vacina/),{target:{value:"dTpa-VIP"}});expect(txt()).toContain("dTpa-VIP");go("#intervalos");expect(txt()).toContain("dTpa-VIP:");go("#caderneta");idade(4,0);expect(txt()).toContain("dTpa-VIP")});
  it("resgates de adolescente, adulto e idoso usam o título dTpa",()=>{render(<App/>);go("#privada");for(const g of ["Adolescente","Adulto","Idoso"]){fireEvent.click(screen.getByRole("button",{name:g}));expect(txt()).toContain("dTpa:");expect(txt()).not.toContain("dTpa / dT")}});
  it("guia busca e febre tifoide aparece",()=>{render(<App/>);go("#guia");fireEvent.change(screen.getByPlaceholderText(/Buscar vacina/),{target:{value:"tifoide"}});expect(txt()).toContain("Typhim")});
  it("Guia encontra vacinas pelos novos títulos exibidos",()=>{render(<App/>);go("#guia");const busca=screen.getByPlaceholderText(/Buscar vacina/);fireEvent.change(busca,{target:{value:"Pneumocócica 20"}});expect(txt()).toContain("Pneumonia, otite e sinusite");fireEvent.change(busca,{target:{value:"Gripe (Influenza)"}});expect(txt()).toContain("Gripe (Influenza)")});
  it("guia busca marca, fabricante, diferencial, benefício, público-alvo e sigla SCR",()=>{render(<App/>);go("#guia");const busca=screen.getByPlaceholderText(/Buscar vacina/),cards=()=>[...document.querySelectorAll("article.c")].map(x=>x.textContent).join(" ");fireEvent.change(busca,{target:{value:"QDENGA®"}});expect(cards()).toContain("Qdenga®");expect(cards()).toContain("Dengue");fireEvent.change(busca,{target:{value:"TAKEDA"}});expect(cards()).toContain("Qdenga®");fireEvent.change(busca,{target:{value:"Hexavalente acelular"}});expect(cards()).toContain("Hexavalente (6 em 1)");fireEvent.change(busca,{target:{value:"menos picadas"}});expect(cards()).toContain("Hexavalente (6 em 1)");fireEvent.change(busca,{target:{value:"Hexavalente (6 em 1)"}});expect(cards()).toContain("Hexaxim®");fireEvent.change(busca,{target:{value:"adolescentes e adultos, conforme bula"}});expect(cards()).toContain("Refortrix IPV® (GSK)");fireEvent.change(busca,{target:{value:"tifóide"}});expect(cards()).toContain("Typhim Vi®");fireEvent.change(busca,{target:{value:"Viajantes"}});expect(cards()).toContain("Typhim Vi®");fireEvent.change(busca,{target:{value:"SCR"}});expect(cards()).toContain("Tríplice viral");expect(cards()).toContain("Tetraviral")});
  it("Guia exibe marca, diferencial e benefício da tetraviral",()=>{render(<App/>);go("#guia");const card=[...document.querySelectorAll("article.c")].find(x=>x.querySelector(".card-heading b")?.textContent==="Tetraviral");expect(card.textContent).toContain("Indicada para: Criança: 1ª dose aos 12 meses (opcional, no lugar de SCR + varicela separadas) e 2ª dose a partir dos 15 meses (preferencial).");expect(card.querySelector(".cm").textContent).toContain("Priorix Tetra® (GSK) e ProQuad® (MSD)");expect(card.querySelector(".card-diferencial").textContent).toBe("Combinada SCRV em uma dose");expect(card.querySelector(".beneficio").textContent).toBe("💡 Por que recomendar: Quatro proteções em uma picada só: sarampo, caxumba, rubéola e catapora. Fecha a 2ª dose dos dois esquemas aos 15 meses, sem precisar de duas aplicações separadas.")});
  it("Guia mostra somente Prevenar 20 no card infantil pneumocócico e omite comparações",()=>{render(<App/>);go("#guia");const busca=screen.getByPlaceholderText(/Buscar vacina/),card=()=>[...document.querySelectorAll("article.c")].find(x=>x.querySelector(".card-heading b")?.textContent==="Pneumocócica 20");let pneumo=card();expect(pneumo.querySelector(".card-diferencial").textContent).toBe("Pneumo 20 (20 tipos)");expect(pneumo.textContent).toContain("Indicada para: crianças conforme o calendário");expect(pneumo.querySelector(".cm").textContent).toContain("Prevenar 20® (Pfizer)");expect(pneumo.textContent).not.toMatch(/Vaxneuvance|Pneumo 15|cobre apenas 10 tipos|preferencialmente Pneumo 20 ou Pneumo 15/i);expect(pneumo.querySelector(".beneficio").textContent).toBe("💡 Por que recomendar: Protege contra 20 tipos de pneumococo, causadores de pneumonia, meningite e infecção no sangue. Quem já recebeu Pneumo 10 pode se beneficiar de doses adicionais de Pneumo 20.");fireEvent.change(busca,{target:{value:"Vaxneuvance"}});expect(card()).toBeUndefined()});
  it("calendário privado infantil usa os dados do Guia no card pneumocócico",()=>{render(<App/>);go("#privada");fireEvent.click(screen.getByRole("button",{name:"2 meses"}));const pneumo=[...document.querySelectorAll("article.c")].find(x=>x.querySelector(".card-heading b")?.textContent==="Pneumocócica 20");expect(pneumo.querySelector(".card-diferencial").textContent).toBe("Pneumo 20 (20 tipos)");expect(pneumo.textContent).toContain("1ª dose. Esquema 3+1: 2, 4 e 6 meses + reforço entre 12 e 15 meses.");expect(pneumo.querySelector(".cm").textContent).toContain("Prevenar 20® (Pfizer)");expect(pneumo.querySelector(".beneficio").textContent).toBe("💡 Por que recomendar: Protege contra 20 tipos de pneumococo, causadores de pneumonia, meningite e infecção no sangue. Quem já recebeu Pneumo 10 pode se beneficiar de doses adicionais de Pneumo 20.");expect(pneumo.textContent).not.toMatch(/Vaxneuvance|Pneumo 15|cobre apenas 10 tipos|preferencialmente Pneumo 20 ou Pneumo 15/i)});
  it("Guia exibe apenas um card Hexaxim/Infanrix Hexa e o conteúdo de dTpa-VIP",()=>{render(<App/>);go("#guia");const cards=[...document.querySelectorAll("article.c")],hex=cards.find(x=>x.querySelector(".card-heading b")?.textContent==="Hexavalente (6 em 1)"),dtpaVip=cards.find(x=>x.querySelector(".card-heading b")?.textContent==="dTpa-VIP (reforço)"),hexCards=cards.filter(x=>x.querySelector(".cm")?.textContent.includes("Hexaxim®"));expect(hexCards).toHaveLength(1);expect(hexCards[0]).toBe(hex);expect(cards.some(x=>x.querySelector(".card-heading b")?.textContent==="DTPa + VIP")).toBe(false);expect(hex.querySelector(".cm").textContent).toContain("Hexaxim® (Sanofi) e Infanrix Hexa® (GSK)");expect(hex.querySelector(".card-diferencial").textContent).toBe("Hexavalente acelular (6 em 1)");expect(hex.querySelector(".card-heading small").textContent).toBe("6 doenças da infância");expect(hex.textContent).toContain("Indicada para: Criança.");expect(hex.querySelector(".beneficio").textContent).toBe("💡 Por que recomendar: Reúne seis proteções em uma única vacina, com componente acelular contra a coqueluche, que a SBIm considera preferível por causar eventos adversos menos frequentes e menos intensos. Menos picadas para o bebê em cada visita.");expect(dtpaVip.querySelector(".cm").textContent).toContain("Refortrix IPV® (GSK)");expect(dtpaVip.querySelector(".card-diferencial").textContent).toBe("4 em 1 (com pólio inativada)");expect(dtpaVip.querySelector(".card-heading small").textContent).toBe("Difteria, tétano, coqueluche e poliomielite");expect(dtpaVip.textContent).toContain("Indicada para: Criança (reforço) e também adolescentes e adultos, conforme bula.");expect(dtpaVip.querySelector(".beneficio").textContent).toBe("💡 Por que recomendar: Resolve em uma única picada o reforço de 4 a 6 anos contra difteria, tétano, coqueluche e poliomielite inativada. Também serve para quem precisa atualizar a proteção contra esses quatro agravos, como viajantes. É dose de reforço: não substitui o esquema primário de quem nunca vacinou.");expect(dtpaVip.textContent).not.toContain("Refortrix®")});
  it("gestante marcada aos 65 anos recebe o grupo Gestante, não Idoso",()=>{render(<App/>);idade(65,0);fireEvent.click(screen.getByLabelText(/Paciente gestante/));expect(document.querySelector(".res").textContent).toContain("Gestante");expect(document.querySelector(".res").textContent).not.toContain("Idoso")});
  it("VSR aparece a partir dos 18 anos com critérios de risco e mantém a regra para idosos",()=>{render(<App/>);idade(17,0);const buscar=()=>[...document.querySelectorAll("article.c")].find(x=>x.querySelector(".card-heading b")?.textContent==="VSR (adulto e idoso)");expect(buscar()).toBeUndefined();idade(18,0);expect(buscar().querySelector(".beneficio").textContent).toContain("prioridade para insuficiência cardíaca, doença coronariana, DPOC, asma moderada/grave e imunodeficiência moderada/grave");expect(buscar().querySelector(".beneficio").textContent).toContain("Diabetes, doença hepática crônica, obesidade, condições neurológicas e outras comorbidades de risco: a critério médico.");idade(65,0);expect(buscar().querySelector(".beneficio").textContent).toContain("A partir dos 60 anos para quem tem risco de forma grave; rotina a partir dos 70 anos.")});
  it("benefícios de Adulto, Idoso e Gestante não exibem termos infantis",()=>{
    const termosInfantis=/beb[eê]s?|crianças?|lactentes?|recém-nascid[oa]s?|meses?\s+de\s+vida|12\s+meses|15\s+meses|primeiros?\s+meses/i;
    for(const modo of ["privada","sus"])for(const publico of ["Adulto","Idoso","Gestante"]){
      for(const vacina of calendario[modo].grupos[publico]){
        const fontes=[vacina[4]?.beneficio];
        if(modo==="privada")fontes.push(produtos.CN[vacina[0]]?.beneficio);
        const beneficio=resolverBeneficio(publico,...fontes);
        expect(beneficio||"",`${modo} / ${publico} / ${vacina[0]}`).not.toMatch(termosInfantis);
      }
    }
  });
  it("alternar para SUS tira as etiquetas Pague Menos",()=>{render(<App/>);idade(0,2);expect(document.querySelectorAll(".pill").length).toBeGreaterThan(0);fireEvent.click(screen.getByRole("button",{name:"SUS"}));expect(document.querySelectorAll(".pill").length).toBe(0);expect(txt()).toContain("Pentavalente")});
  it("calendário privado: mostra atrasos e orientações especiais por grupo",()=>{render(<App/>);go("#privada");for(const g of ["Adolescente","Adulto","Idoso"]){fireEvent.click(screen.getByRole("button",{name:g}));expect(txt()).toContain("Atraso e esquemas incompletos")}fireEvent.click(screen.getByRole("button",{name:"Gestante"}));expect(txt()).toContain("Orientações especiais e esquemas de resgate")});
  it("calendário SUS tem a aba Jovem sem alterar os grupos privados",()=>{render(<App/>);go("#sus");expect(screen.getByRole("button",{name:"Jovem"})).toBeTruthy();go("#privada");expect(screen.queryByRole("button",{name:"Jovem"})).toBeNull()});
  it("SUS separa Jovem de Adulto dos 20 aos 24 anos; rede privada mantém Adulto aos 20",()=>{render(<App/>);idade(20,0);expect(document.querySelector(".res").textContent).toBe("20 anos · Adulto");fireEvent.click(screen.getByRole("button",{name:"SUS"}));expect(document.querySelector(".res").textContent).toBe("20 anos · Jovem");for(const nome of ["Hepatite B","dT (dupla adulto)","Febre amarela","Tríplice viral (SCR)","dTpa","Covid-19","Varicela","Pneumocócica 23-valente","HPV quadrivalente"])expect(txt()).toContain(nome);expect(txt()).not.toContain("Dengue (Butantan)");expect(txt()).not.toContain("Meningocócica ACWY");expect(txt()).not.toContain("Dengue (sorotipos 1, 2, 3 e 4)");idade(24,11);expect(document.querySelector(".res").textContent).toContain("Jovem");idade(25,0);expect(document.querySelector(".res").textContent).toContain("Adulto")});
  it("calendário SUS e privado abrem todas as faixas da criança",()=>{for(const h of ["#privada","#sus"]){render(<App/>);go(h);for(const b of document.querySelectorAll(".tabs button")){fireEvent.click(b);expect(document.querySelectorAll("article.c").length).toBeGreaterThan(0)}cleanup()}});
  it("dTpa-VIP aparece na faixa de 4-6 anos em Início, calendário, Guia, Intervalos e Caderneta",()=>{render(<App/>);idade(4,0);expect(txt()).toContain("dTpa-VIP");expect(txt()).toContain("Refortrix IPV® (GSK)");go("#privada");fireEvent.click(screen.getByRole("button",{name:"4-6 anos"}));expect(txt()).toContain("dTpa-VIP");fireEvent.click(screen.getByRole("button",{name:"15 meses"}));expect(txt()).toContain("DTPa + VIP");fireEvent.click(screen.getByRole("button",{name:"4-6 anos"}));go("#guia");fireEvent.change(screen.getByPlaceholderText(/Buscar vacina/),{target:{value:"dTpa-VIP"}});expect(txt()).toContain("dTpa-VIP");go("#intervalos");expect(txt()).toContain("dTpa-VIP:");go("#caderneta");idade(4,0);expect(txt()).toContain("dTpa-VIP")});
  it("resgates de adolescente, adulto e idoso usam o título dTpa",()=>{render(<App/>);go("#privada");for(const g of ["Adolescente","Adulto","Idoso"]){fireEvent.click(screen.getByRole("button",{name:g}));expect(txt()).toContain("dTpa:");expect(txt()).not.toContain("dTpa / dT")}});
  it("Nirsevimabe aparece ao nascer na tela inicial, Rede privada e Guia, mas não na Caderneta",()=>{render(<App/>);idade(0,0);expect(txt()).toContain("Anticorpo VSR (nirsevimabe)");go("#privada");expect(txt()).toContain("Anticorpo VSR (nirsevimabe)");expect(txt()).toContain("BCG");expect(txt()).toContain("Hepatite B");go("#guia");expect(txt()).toContain("Anticorpo VSR (nirsevimabe)");go("#caderneta");idade(0,0);expect(txt()).not.toContain("Anticorpo VSR (nirsevimabe)");expect(txt()).toContain("Pendentes: 1")});
  it("Início mostra o nirsevimabe só na faixa Ao nascer, na Particular e no SUS",()=>{render(<App/>);const meses=[2,4,6,12,15,18,23];idade(0,0);expect(document.querySelector(".res").textContent).toContain("faixa Ao nascer");expect(txt()).toContain("Anticorpo VSR (nirsevimabe)");for(const m of meses){idade(Math.floor(m/12),m%12);expect(txt()).not.toContain("Anticorpo VSR (nirsevimabe)")}fireEvent.click(screen.getByRole("button",{name:"SUS"}));idade(0,0);expect(txt()).toContain("Nirsevimabe (VSR)");for(const m of meses){idade(Math.floor(m/12),m%12);expect(txt()).not.toContain("Nirsevimabe (VSR)")}});
  it("indicação de nirsevimabe e clesrovimabe informa os critérios SBIm e PNI",()=>{render(<App/>);idade(0,0);const nirsevimabe=cartao("Anticorpo VSR (nirsevimabe)");for(const trecho of ["SBIm/rede privada","Clesrovimabe: dose única de 105 mg","50 mg IM se peso menor que 5 kg","100 mg IM se 5 kg ou mais","há mais de 6 meses","PNI: prematuros","de fevereiro a agosto"])expect(nirsevimabe.textContent).toContain(trecho);go("#guia");expect(cartao("Anticorpo VSR (nirsevimabe)").textContent).toContain("Clesrovimabe: dose única de 105 mg")});
  it("guia busca e febre tifoide aparece",()=>{render(<App/>);go("#guia");fireEvent.change(screen.getByPlaceholderText(/Buscar vacina/),{target:{value:"tifoide"}});expect(txt()).toContain("Typhim")});
  it("guia busca marca, fabricante, diferencial, benefício, público-alvo e sigla SCR",()=>{render(<App/>);go("#guia");const busca=screen.getByPlaceholderText(/Buscar vacina/),cards=()=>[...document.querySelectorAll("article.c")].map(x=>x.textContent).join(" ");fireEvent.change(busca,{target:{value:"QDENGA®"}});expect(cards()).toContain("Qdenga®");expect(cards()).toContain("Dengue");fireEvent.change(busca,{target:{value:"TAKEDA"}});expect(cards()).toContain("Qdenga®");fireEvent.change(busca,{target:{value:"Hexavalente acelular"}});expect(cards()).toContain("Hexavalente (6 em 1)");fireEvent.change(busca,{target:{value:"menos picadas"}});expect(cards()).toContain("Hexavalente (6 em 1)");fireEvent.change(busca,{target:{value:"Hexavalente (6 em 1)"}});expect(cards()).toContain("Hexaxim®");fireEvent.change(busca,{target:{value:"adolescentes e adultos, conforme bula"}});expect(cards()).toContain("Refortrix IPV® (GSK)");fireEvent.change(busca,{target:{value:"tifóide"}});expect(cards()).toContain("Typhim Vi®");fireEvent.change(busca,{target:{value:"Viajantes"}});expect(cards()).toContain("Typhim Vi®");fireEvent.change(busca,{target:{value:"SCR"}});expect(cards()).toContain("Tríplice viral");expect(cards()).toContain("Tetraviral")});
  it("Guia encontra VSR e herpes-zóster com benefícios em objeto",()=>{render(<App/>);go("#guia");const busca=screen.getByPlaceholderText(/Buscar vacina/),cards=()=>[...document.querySelectorAll("article.c")].map(x=>x.textContent).join(" ");fireEvent.change(busca,{target:{value:"vsr"}});expect(cards()).toContain("Abrysvo®");fireEvent.change(busca,{target:{value:"zoster"}});expect(cards()).toContain("Shingrix®")});
  it("Guia exibe marca, diferencial e benefício da tetraviral",()=>{render(<App/>);go("#guia");const card=[...document.querySelectorAll("article.c")].find(x=>x.querySelector(".card-heading b")?.textContent==="Tetraviral");expect(card.textContent).toContain("Indicada para: Criança: 1ª dose aos 12 meses (opcional, no lugar de SCR + varicela separadas) e 2ª dose a partir dos 15 meses (preferencial).");expect(card.querySelector(".cm").textContent).toContain("Priorix Tetra® (GSK) e ProQuad® (MSD)");expect(card.querySelector(".card-diferencial").textContent).toBe("Combinada SCRV em uma dose");expect(card.querySelector(".beneficio").textContent).toBe("💡 Por que recomendar: Quatro proteções em uma picada só: sarampo, caxumba, rubéola e catapora. Fecha a 2ª dose dos dois esquemas aos 15 meses, sem precisar de duas aplicações separadas.")});
  it("Guia mostra as indicações por público no card pneumocócico e omite comparações",()=>{render(<App/>);go("#guia");const busca=screen.getByPlaceholderText(/Buscar vacina/),card=()=>[...document.querySelectorAll("article.c")].find(x=>x.querySelector(".card-heading b")?.textContent==="Pneumocócica 20");let pneumo=card();expect(pneumo.querySelector(".card-diferencial").textContent).toBe("Pneumo 20 (20 tipos)");expect(pneumo.textContent).toContain("adultos a partir dos 50 anos (rotina)");expect(pneumo.textContent).toContain("adultos menores de 50 com comorbidade de risco");expect(pneumo.textContent).toContain("gestantes com risco de doença pneumocócica invasiva");expect(pneumo.querySelector(".cm").textContent).toContain("Prevenar 20® (Pfizer)");expect(pneumo.textContent).not.toMatch(/Vaxneuvance|Pneumo 15|cobre apenas 10 tipos|preferencialmente Pneumo 20 ou Pneumo 15/i);expect(pneumo.querySelector(".beneficio").textContent).toBe("💡 Por que recomendar: Protege contra 20 tipos de pneumococo, causadores de pneumonia, meningite e infecção no sangue. Quem já recebeu Pneumo 10 pode se beneficiar de doses adicionais de Pneumo 20.");fireEvent.change(busca,{target:{value:"Vaxneuvance"}});expect(card()).toBeUndefined()});
  it("Guia usa o esquema SBIm de tríplice viral sem importar o esquema PNI de 30 a 59 anos",()=>{render(<App/>);go("#guia");const card=[...document.querySelectorAll("article.c")].find(x=>x.querySelector(".card-heading b")?.textContent==="Tríplice viral");expect(card.textContent).toContain("2 doses");expect(card.textContent).toContain("intervalo mínimo de 1 mês");expect(card.textContent).toContain("A partir dos 60 anos, não é de rotina");expect(card.textContent).not.toContain("30 a 59, 1 dose")});
  it("Dengue respeita o limite etário, a contraindicação e a faixa de 9-10 anos",()=>{render(<App/>);idade(9,0);const dengue=()=>[...document.querySelectorAll("article.c")].find(x=>x.querySelector(".card-heading b")?.textContent==="Dengue");expect(dengue()).toBeTruthy();expect(dengue().textContent).toContain("Contraindicada para imunodeprimidos");idade(60,0);expect(dengue()).toBeTruthy();expect(dengue().textContent).toContain("somente para pessoas de 60 anos");idade(60,11);expect(dengue()).toBeTruthy();idade(61,0);expect(dengue()).toBeUndefined();go("#privada");fireEvent.click(screen.getByRole("button",{name:"Idoso"}));expect(dengue()).toBeTruthy();expect(dengue().textContent).toContain("licenciada dos 4 aos 60 anos");go("#guia");fireEvent.change(screen.getByPlaceholderText(/Buscar vacina/),{target:{value:"Dengue"}});const guia=[...document.querySelectorAll("article.c")].find(x=>x.querySelector(".card-heading b")?.textContent==="Dengue");expect(guia.textContent).toContain("licenciada dos 4 aos 60 anos");expect(guia.textContent).toContain("imunodeprimidos")});
  it("calendário privado infantil usa os dados do Guia no card pneumocócico",()=>{render(<App/>);go("#privada");fireEvent.click(screen.getByRole("button",{name:"2 meses"}));const pneumo=[...document.querySelectorAll("article.c")].find(x=>x.querySelector(".card-heading b")?.textContent==="Pneumocócica 20");expect(pneumo.querySelector(".card-diferencial").textContent).toBe("Pneumo 20 (20 tipos)");expect(pneumo.textContent).toContain("1ª dose. Esquema 3+1: 2, 4 e 6 meses + reforço entre 12 e 15 meses.");expect(pneumo.querySelector(".cm").textContent).toContain("Prevenar 20® (Pfizer)");expect(pneumo.querySelector(".beneficio").textContent).toBe("💡 Por que recomendar: Protege contra 20 tipos de pneumococo, causadores de pneumonia, meningite e infecção no sangue. Quem já recebeu Pneumo 10 pode se beneficiar de doses adicionais de Pneumo 20.");expect(pneumo.textContent).not.toMatch(/Vaxneuvance|Pneumo 15|cobre apenas 10 tipos|preferencialmente Pneumo 20 ou Pneumo 15/i)});
  it("Guia exibe apenas um card Hexaxim/Infanrix Hexa e o conteúdo de dTpa-VIP",()=>{render(<App/>);go("#guia");const cards=[...document.querySelectorAll("article.c")],hex=cards.find(x=>x.querySelector(".card-heading b")?.textContent==="Hexavalente (6 em 1)"),dtpaVip=cards.find(x=>x.querySelector(".card-heading b")?.textContent==="dTpa-VIP (reforço)"),hexCards=cards.filter(x=>x.querySelector(".cm")?.textContent.includes("Hexaxim®"));expect(hexCards).toHaveLength(1);expect(hexCards[0]).toBe(hex);expect(cards.some(x=>x.querySelector(".card-heading b")?.textContent==="DTPa + VIP")).toBe(false);expect(hex.querySelector(".cm").textContent).toContain("Hexaxim® (Sanofi) e Infanrix Hexa® (GSK)");expect(hex.querySelector(".card-diferencial").textContent).toBe("Hexavalente acelular (6 em 1)");expect(hex.querySelector(".card-heading small").textContent).toBe("6 doenças da infância");expect(hex.textContent).toContain("Indicada para: Criança.");expect(hex.querySelector(".beneficio").textContent).toBe("💡 Por que recomendar: Reúne seis proteções em uma única vacina, com componente acelular contra a coqueluche, que a SBIm considera preferível por causar eventos adversos menos frequentes e menos intensos. Menos picadas para o bebê em cada visita.");expect(dtpaVip.querySelector(".cm").textContent).toContain("Refortrix IPV® (GSK)");expect(dtpaVip.querySelector(".card-diferencial").textContent).toBe("4 em 1 (com pólio inativada)");expect(dtpaVip.querySelector(".card-heading small").textContent).toBe("Difteria, tétano, coqueluche e poliomielite");expect(dtpaVip.textContent).toContain("Indicada para: Criança (reforço) e também adolescentes e adultos, conforme bula.");expect(dtpaVip.querySelector(".beneficio").textContent).toBe("💡 Por que recomendar: Resolve em uma única picada o reforço de 4 a 6 anos contra difteria, tétano, coqueluche e poliomielite inativada. Também serve para quem precisa atualizar a proteção contra esses quatro agravos, como viajantes. É dose de reforço: não substitui o esquema primário de quem nunca vacinou.");expect(dtpaVip.textContent).not.toContain("Refortrix®")});
  it("intervalos calcula a próxima dose",()=>{render(<App/>);go("#intervalos");fireEvent.change(document.querySelector("input[type=date]"),{target:{value:"2026-11-05"}});expect(txt()).toContain("Próxima dose a partir de")});
  it("intervalos calcula 6 meses de calendário sem converter para dias",()=>{render(<App/>);go("#intervalos");const select=document.querySelector("select"),i=[...select.options].findIndex(o=>o.textContent.startsWith("Hepatite A"));fireEvent.change(select,{target:{value:String(i)}});fireEvent.change(document.querySelector("input[type=date]"),{target:{value:"2026-01-31"}});expect(document.querySelector(".res").textContent).toContain("31 de julho de 2026")});
  it("calculadora HPV9 20+ oferece as doses 0, 1-2 e 6 meses usando meses de calendário",()=>{render(<App/>);go("#intervalos");const select=document.querySelector("select"),dose2=[...select.options].findIndex(o=>o.textContent.startsWith("HPV9 20+: 2ª dose (1 mês")),dose3=[...select.options].findIndex(o=>o.textContent.startsWith("HPV9 20+: 3ª dose"));expect(dose2).toBeGreaterThan(-1);expect(dose3).toBeGreaterThan(-1);fireEvent.change(select,{target:{value:String(dose3)}});expect(txt()).toContain("0, 1–2 e 6 meses");fireEvent.change(document.querySelector("input[type=date]"),{target:{value:"2026-01-31"}});expect(document.querySelector(".res").textContent).toContain("31 de julho de 2026");fireEvent.change(select,{target:{value:String(dose2)}});fireEvent.change(document.querySelector("input[type=date]"),{target:{value:"2026-01-31"}});expect(document.querySelector(".res").textContent).toContain("28 de fevereiro de 2026")});
  it("reforço de Hib aparece no card particular de 15 meses com marcas infantis confirmadas",()=>{render(<App/>);go("#privada");fireEvent.click(screen.getByRole("button",{name:"15 meses"}));const reforco=[...document.querySelectorAll("article.c")].find(x=>x.querySelector(".card-heading b")?.textContent==="DTPa + VIP");expect(reforco.textContent).toContain("DTPa-VIP-Hib ou DTPa-VIP + Hib");expect(reforco.textContent).toContain("conforme o histórico");expect(reforco.querySelector(".cm").textContent).toBe("Nomes comerciaisInfanrix Penta® (GSK) ou Pentaxim® (Sanofi)");expect(reforco.querySelector(".beneficio").textContent).toBe("💡 Por que recomendar: Primeiro reforço completo em uma picada: difteria, tétano, coqueluche, pólio e Hib. Usar a combinada com Hib evita deixar o reforço de Hib para trás.");expect(reforco.textContent).not.toContain("Refortrix IPV®")});
  it("influenza anual reaparece nas faixas infantis a partir de 9 meses",()=>{for(const [hash,faixas] of [["#privada",["9 meses","12 meses","15 meses","18 meses","19 meses-3 anos","4-6 anos","7-8 anos","9-10 anos"]],["#sus",["9 meses","12 meses","15 meses","4 anos"]]]){render(<App/>);go(hash);for(const faixa of faixas){fireEvent.click(screen.getByRole("button",{name:faixa}));expect(txt(),`${hash} / ${faixa}`).toContain("Influenza")}cleanup()}});
  it("influenza privada mostra as marcas tetravalentes e no idoso mantém HD3V sem marca fixa",()=>{render(<App/>);go("#privada");fireEvent.click(screen.getByRole("button",{name:"Adulto"}));let vacina=[...document.querySelectorAll("article.c")].find(x=>x.querySelector(".card-heading b")?.textContent==="Gripe (Influenza)");expect(vacina.querySelector(".cm").textContent).toContain("Influvac Tetra® (Abbott)");expect(vacina.querySelector(".cm").textContent).toContain("Fluarix Tetra® (GSK)");expect(vacina.querySelector(".cm").textContent).toContain("Vaxigrip Tetra® (Sanofi)");expect(vacina.querySelector(".beneficio").textContent).toContain("quem tomou no ano passado precisa tomar de novo");fireEvent.click(screen.getByRole("button",{name:"Idoso"}));vacina=[...document.querySelectorAll("article.c")].find(x=>x.querySelector(".card-heading b")?.textContent==="Gripe (Influenza)");expect(vacina.textContent).toContain("HD3V");expect(vacina.querySelector(".cm")).toBeNull();expect(vacina.querySelector(".beneficio").textContent).toContain("quem tomou no ano passado precisa tomar de novo")});
  it("cards especiais da gestante reutilizam somente os textos do resgate",()=>{render(<App/>);go("#privada");fireEvent.click(screen.getByRole("button",{name:"Gestante"}));expect(txt()).toContain("Orientações especiais e esquemas de resgate");for(const [titulo,texto] of calendario.privada.resgateGrupos.Gestante){const card=[...document.querySelectorAll("h3 + .grid article.c")].find(x=>x.querySelector(".card-heading b")?.textContent===titulo);expect(card, titulo).toBeTruthy();expect(card.textContent).toContain(texto)}});
  it("Caderneta SUS muda de Criança para Adolescente aos 10 anos sem alterar o limite particular",()=>{render(<App/>);go("#caderneta");idade(9,11);fireEvent.click(screen.getByRole("button",{name:"SUS"}));expect(screen.queryByRole("heading",{name:"Adolescente"})).toBeNull();idade(10,0);expect(screen.getByRole("heading",{name:"Adolescente"})).toBeTruthy();expect(txt()).toContain("HPV quadrivalente");fireEvent.click(screen.getByRole("button",{name:"Particular"}));idade(10,11);expect(screen.queryByRole("alert")).toBeNull();expect(screen.getByRole("heading",{name:"9-10 anos"})).toBeTruthy();idade(11,0);expect(screen.getByRole("alert").textContent).toContain("crianças até 10 anos e 11 meses")});
  it("caderneta lista pendentes e marcar reduz a contagem",()=>{render(<App/>);go("#caderneta");idade(2,0);const n=Number(txt().match(/Pendentes: (\d+)/)[1]);expect(n).toBeGreaterThan(0);fireEvent.click(document.querySelector(".ck input:not(:disabled)"));expect(Number(txt().match(/Pendentes: (\d+)/)[1])).toBe(n-1);expect(txt()).toContain("Só no SUS, encaminhar")});
  it("caderneta separa o público da orientação de resgate",()=>{render(<App/>);go("#caderneta");idade(0,0);const hepatite=[...document.querySelectorAll("ul.pd li")].find(x=>x.textContent.includes("Hepatite B"));expect(hepatite.textContent).toMatch(/Hepatite B \(Ao nascer\) — Esquema/);});
  describe("correções clínicas P0",()=>{
    it("resgate de HPV: 1 dose de HPV4 recebe 2 doses de HPV9, respeitando 6 meses da 1ª dose",()=>{
      render(<App/>);go("#intervalos");
      const hpv=[...document.querySelectorAll("p")].find(p=>p.querySelector("b")?.textContent==="HPV:");
      expect(hpv.textContent).toContain("1 dose de HPV4: 2 doses de HPV9 (0–6 meses), respeitando 6 meses da 1ª dose de HPV4 (SBIm).");
      expect(hpv.textContent).not.toContain("completar com HPV9");
      expect(hpv.textContent).toContain("Não vacinados: 2 doses de HPV9 (0-6 meses).");
      expect(hpv.textContent).toContain("HPV2 ou HPV4 completo: 2 doses de HPV9 após 1 ano da última dose.");
    });
    it("calculadora separa intervalo de rotina de intervalo mínimo/atraso do rotavírus e destaca a idade-limite",()=>{
      render(<App/>);go("#intervalos");
      const rotulos=[...document.querySelector("select").options].map(o=>o.textContent);
      expect(rotulos.some(r=>r.startsWith("Rotavírus (rotina)"))).toBe(true);
      expect(rotulos.some(r=>r.startsWith("Rotavírus (mínimo/atraso)"))).toBe(true);
      expect(calcular("Rotavírus (rotina)","2026-01-10")).toContain("10 de março de 2026");
      expect(calcular("Rotavírus (mínimo/atraso)","2026-01-10")).toContain("9 de fevereiro de 2026");
      const alerta=document.querySelector("[role=note]").textContent;
      expect(alerta).toContain("1ª dose no máximo até 11 meses e 29 dias");
      expect(alerta).toContain("última dose até 23 meses e 29 dias");
      expect(alerta).toContain("off label");
      expect(alerta).toContain("6 a 32 semanas, com a 1ª dose até 12 semanas");
      fireEvent.change(document.querySelector("select"),{target:{value:String(opcaoDe("Hexavalente"))}});
      expect(document.querySelector("[role=note]")).toBeNull();
    });
    it("calculadora de tríplice viral rotula criança (3 meses) e resgate (30 dias), e inclui varicela e tetraviral",()=>{
      render(<App/>);go("#intervalos");
      expect(calcular("Tríplice viral, criança (rotina)","2026-01-31")).toContain("30 de abril de 2026");
      expect(calcular("Tríplice viral, resgate (mínimo/atraso)","2026-01-31")).toContain("2 de março de 2026");
      const rotulos=[...document.querySelector("select").options].map(o=>o.textContent);
      expect(rotulos.find(r=>r.startsWith("Tríplice viral, criança"))).toContain("tetraviral a partir dos 15 meses, mantendo 3 meses da dose anterior");
      expect(rotulos.find(r=>r.startsWith("Tríplice viral, resgate"))).toContain("mais de 1 ano sem esquema completo");
      expect(calcular("Tetraviral, 2ª dose (rotina)","2026-01-31")).toContain("30 de abril de 2026");
      expect(calcular("Varicela, abaixo de 13 anos (rotina)","2026-01-31")).toContain("30 de abril de 2026");
      expect(rotulos.some(r=>r.startsWith("Varicela, a partir de 13 anos"))).toBe(true);
    });
    it("vacinas vivas, dengue e HPV trazem a contraindicação no próprio card em todas as telas",()=>{
      const vistos={};
      for(const modo of ["privada","sus"]){
        const lugares=[...calendario[modo].crianca.map(f=>[`faixa ${f[0]}`,"Criança",f[1]]),...Object.entries(calendario[modo].grupos).map(([g,l])=>[g,g,l])];
        for(const [onde,grupo,vacinas] of lugares)for(const v of vacinas){
          if(!["Tríplice viral","Tríplice viral (SCR)","Varicela","Tetraviral (SCRV)","Febre amarela","Dengue","Dengue (Butantan)","HPV","HPV quadrivalente"].includes(v[0]))continue;
          vistos[v[0]]=(vistos[v[0]]??0)+1;
          const {container,unmount}=render(<Card privado={modo==="privada"} grupo={grupo} v={v}/>);
          expect(container.textContent,`${modo} / ${onde} / ${v[0]}`).toMatch(/gestantes|gestação/);
          expect(container.textContent,`${modo} / ${onde} / ${v[0]}`).toContain("imunodeprimidos");
          unmount();
        }
      }
      for(const nome of ["Tríplice viral","Tríplice viral (SCR)","Varicela","Tetraviral (SCRV)","Febre amarela","Dengue","HPV","HPV quadrivalente"])expect(vistos[nome],nome).toBeGreaterThan(0);
    });
    it("contraindicações usam a redação conferida: dengue sem recorte de idade do bebê, febre amarela só com avaliação de risco e esperas para engravidar das bulas",()=>{
      const bloco=(nome,props={})=>{const {container,unmount}=render(<Card privado grupo="Adulto" v={[nome,"",""]} {...props}/>);const t=container.querySelector(".extra-contraindicacao")?.textContent??"";unmount();return t};
      expect(bloco("Dengue")).toContain("Contraindicada em imunodeprimidos, gestantes e lactantes, sem recorte de idade do bebê (bula Qdenga®).");
      expect(bloco("Febre amarela")).toContain("Normalmente contraindicada em gestantes; só com avaliação de risco.");
      expect(bloco("Tríplice viral")).toContain("Aguardar 1 mês após a vacina para engravidar (bula M-M-R II®).");
      expect(bloco("Varicela")).toContain("Aguardar 3 meses após a vacina para engravidar (bula Varivax®).");
      const tetra=bloco("Tetraviral (SCRV)");
      expect(tetra).toContain("1 mês com Priorix Tetra® e 3 meses com ProQuad®");
      expect(tetra).toContain("ProQuad® só é licenciada de 1 a 12 anos; em adolescente e adulto, a tetraviral é só Priorix Tetra®.");
      expect(bloco("Hexavalente")).toBe("");
      expect(calendario.privada.grupos.Adolescente.find(v=>v[0]==="Varicela")[2]).toContain("só Priorix Tetra®; ProQuad® é licenciada de 1 a 12 anos");
      expect(calendario.privada.grupos.Adulto.find(v=>v[0]==="Varicela")[2]).toContain("só Priorix Tetra®; ProQuad® é licenciada de 1 a 12 anos");
    });
    it("grupo Gestante tem cards de contraindicadas na gestação e de febre amarela normalmente contraindicada",()=>{
      render(<App/>);go("#privada");fireEvent.click(screen.getByRole("button",{name:"Gestante"}));
      const principais=[...document.querySelector(".grid").querySelectorAll("article.c")];
      const doGrid=(titulo)=>principais.find(x=>x.querySelector(".card-heading b")?.textContent===titulo);
      for(const titulo of ["Tríplice viral","Varicela","HPV 9","Dengue"]){
        expect(doGrid(titulo),titulo).toBeTruthy();
        expect(doGrid(titulo).textContent,titulo).toContain("Contraindicada na gestação");
        expect(doGrid(titulo).querySelector(".beneficio"),titulo).toBeNull();
        expect(doGrid(titulo).querySelector(".cm"),titulo).toBeNull();
      }
      expect(doGrid("Dengue").textContent).toContain("lactantes, sem recorte de idade do bebê");
      expect(doGrid("Febre amarela").textContent).toContain("Normalmente contraindicada na gestação: só com avaliação de risco.");
      go("#sus");fireEvent.click(screen.getByRole("button",{name:"Gestante"}));
      for(const titulo of ["Tríplice viral (SCR)","Varicela","HPV quadrivalente","Dengue"])expect(cartao(titulo)?.textContent,titulo).toContain("Contraindicada na gestação");
    });
    it("o Guia não indica as vacinas contraindicadas para Gestante",()=>{
      render(<App/>);go("#guia");
      for(const titulo of ["Tríplice viral","Varicela","Dengue","Febre amarela"])expect(cartao(titulo)?.textContent,titulo).not.toMatch(/Indicada para:[^.]*Gestante/);
    });
    it("Início cobre 19 meses a 3 anos e 7 a 8 anos com influenza anual, dengue a partir dos 4 anos e resgates",()=>{
      render(<App/>);
      for(const [a,m,faixa] of [[1,7,"19 meses-3 anos"],[2,0,"19 meses-3 anos"],[3,11,"19 meses-3 anos"],[4,0,"4-6 anos"],[6,11,"4-6 anos"],[7,0,"7-8 anos"],[8,11,"7-8 anos"],[9,0,"9-10 anos"]]){
        idade(a,m);
        expect(document.querySelector(".res").textContent,`${a}a${m}m`).toContain(`faixa ${faixa}`);
        expect(cartao("Gripe (Influenza)"),`${a}a${m}m influenza`).toBeTruthy();
        expect(txt(),`${a}a${m}m resgate`).toContain("Atraso e esquemas de resgate");
        expect(txt()).toContain("Hepatite A:");
      }
      idade(2,0);expect(cartao("Dengue")).toBeUndefined();
      idade(7,0);expect(cartao("Dengue")).toBeTruthy();expect(txt()).toContain("Dengue:");
    });
    it("Caderneta não repete dengue nem mostra faixa vazia nas novas faixas",()=>{
      render(<App/>);go("#caderneta");idade(8,0);
      expect([...document.querySelectorAll(".ck b")].filter(b=>b.textContent==="Dengue")).toHaveLength(1);
      idade(3,0);
      expect(screen.queryByRole("heading",{name:"19 meses-3 anos"})).toBeNull();
    });
    it("SUS: 2º reforço de VIP aos 4 anos e sem tetraviral de rotina aos 15 meses",()=>{
      render(<App/>);go("#sus");
      fireEvent.click(screen.getByRole("button",{name:"4 anos"}));
      const vip=cartoes().find(x=>x.querySelector(".card-heading b")?.textContent==="VIP");
      expect(vip.textContent).toContain("2º reforço");
      expect(cartao("Varicela").textContent).toContain("2ª dose");
      fireEvent.click(screen.getByRole("button",{name:"15 meses"}));
      const titulos=cartoes().map(x=>x.querySelector(".card-heading b").textContent);
      expect(titulos).not.toContain("Tetraviral (SCRV)");
      expect(cartao("Tríplice viral (SCR)").textContent).toContain("2ª dose");
      expect(cartao("Varicela").textContent).toContain("monovalente");
      expect(cartao("Varicela").textContent).toContain("A tetraviral (SCRV) só é usada na falta da varicela monovalente.");
      expect(titulos).toContain("VIP");
      expect(cartao("VIP").textContent).toContain("1º reforço");
    });
    it("SUS: influenza de rotina só de 6 meses a menores de 6 anos e só trivalente",()=>{
      render(<App/>);go("#sus");
      fireEvent.click(screen.getByRole("button",{name:"9 anos"}));
      expect(cartoes().map(x=>x.querySelector(".card-heading b").textContent).some(t=>/Influenza/.test(t))).toBe(false);
      for(const faixa of ["9 meses","12 meses","15 meses","4 anos"]){
        fireEvent.click(screen.getByRole("button",{name:faixa}));
        const influenza=cartao("Influenza trivalente");
        expect(influenza.textContent,faixa).toContain("crianças de 6 meses a menores de 6 anos (vacina trivalente)");
        expect(influenza.textContent,faixa).not.toContain("antes dos 9 anos");
      }
      cleanup();render(<App/>);go("#inicio");idade(5,0);fireEvent.click(screen.getByRole("button",{name:"SUS"}));expect(cartao("Influenza trivalente")).toBeTruthy();
      idade(6,0);expect(cartao("Influenza trivalente")).toBeUndefined();
      idade(8,0);expect(cartao("Influenza trivalente")).toBeUndefined();
    });
    it("VSR do adolescente/adulto: ausente aos 15 anos, presente aos 18, com Arexvy e fonte datada",()=>{
      render(<App/>);
      idade(15,0);expect(cartao("VSR (adulto e idoso)")).toBeUndefined();
      idade(18,0);
      const vsr=cartao("VSR (adulto e idoso)");
      expect(vsr.textContent).toContain("Arexvy® é licenciada a partir de 18 anos e não é recomendada em gestantes ou lactantes.");
      expect(vsr.textContent).toContain("calendário do adulto SBIm 2026/27 (29/09/2026)");
      expect(vsr.textContent).toContain("livreto SBIm de 29/09/2026 diverge neste ponto; divergência em conferência");
      idade(30,0);expect(cartao("VSR (adulto e idoso)").textContent).toContain("Arexvy® é licenciada a partir de 18 anos e não é recomendada em gestantes ou lactantes.");
      go("#privada");fireEvent.click(screen.getByRole("button",{name:"Adolescente"}));
      expect(cartao("VSR (adulto e idoso)")).toBeUndefined();
      go("#guia");
      expect(cartao("VSR (adulto e idoso)").textContent).toContain("Arexvy® é licenciada a partir de 18 anos");
      expect(cartao("VSR (adulto e idoso)").textContent).not.toMatch(/Indicada para:[^.]*Adolescente/);
    });
    it("Gardasil 9 rotula que o esquema segue a SBIm além da bula e o licenciamento",()=>{
      const conferir=(onde)=>{
        const hpv=cartao("HPV 9");
        expect(hpv,onde).toBeTruthy();
        for(const trecho of ["O esquema do app segue a SBIm, além da bula.","licencia a vacina de 9 a 45 anos","esquema de 2 doses só de 9 a 14 anos","2ª dose entre 5 e 13 meses","se aplicada antes de 5 meses, a 3ª dose é obrigatória","Acima de 45 anos: fora do licenciamento, decisão compartilhada."])expect(hpv.textContent,`${onde}: ${trecho}`).toContain(trecho);
      };
      render(<App/>);
      idade(9,0);conferir("Início 9 anos");
      idade(15,0);conferir("Início adolescente");
      idade(50,0);conferir("Início adulto");
      go("#guia");conferir("Guia");
      go("#sus");fireEvent.click(screen.getByRole("button",{name:"Adolescente"}));
      expect(cartao("HPV quadrivalente").textContent).not.toContain("Gardasil");
    });
    it("hepatite A na gestante usa a redação da bula Vaqta e não afirma ausência de risco",()=>{
      const todos=JSON.stringify([calendario,produtos]);
      expect(todos).not.toMatch(/sem risco para a gestante/);
      render(<App/>);go("#privada");fireEvent.click(screen.getByRole("button",{name:"Gestante"}));
      const hepatiteA=cartao("Hepatite A");
      expect(hepatiteA.textContent).toContain("Na gestação, só se estritamente necessário, após avaliação de risco (bula Vaqta®).");
      expect(hepatiteA.textContent).not.toMatch(/sem risco|inativada/);
      expect(txt()).toContain("na gestação, só se estritamente necessário, após avaliação de risco (bula Vaqta®)");
    });
  });
  it("resgate infantil distingue esquemas por fabricante e idade de início",()=>{
    render(<App/>);go("#intervalos");
    for(const trecho of ["Prevenar 20®","7 a menos de 12 meses","12 a menos de 24 meses","mínimo de 8 semanas","15 meses a menos de 18 anos","Vaxneuvance®: CONFERIR","Menveo®","7 a 23 meses","Nimenrix®: CONFERIR NA BULA","12 a 23 meses após o esquema primário","necessidade de reforço não estabelecida","Infanrix Hexa®","Infanrix Penta®"])expect(txt()).toContain(trecho);
  });
  it("prematuro e pacientes especiais aparecem com as orientações pertinentes",()=>{
    render(<App/>);go("#privada");fireEvent.click(screen.getByRole("button",{name:"Prematuro"}));
    for(const trecho of ["idade cronológica","inferior a 2.000 g","menor que 33 semanas","obrigatórias 4 doses","ao nascer, 2, 4 e 6 meses","paracetamol profilático","Contactantes"])expect(txt()).toContain(trecho);
    for(const grupo of ["Adulto","Idoso","Gestante"]){
      fireEvent.click(screen.getByRole("button",{name:grupo}));
      const aviso=screen.getByRole("region",{name:"Pacientes especiais e imunossuprimidos"});
      expect(aviso.textContent).toContain("Não aplicar vacina viva sem avaliação médica");
      expect(aviso.textContent).toContain("Atraso além de 6 meses: CONFERIR");
      expect(aviso.textContent).toContain("HPV em imunossuprimidos de 9 a 45 anos");
    }
    fireEvent.click(screen.getByRole("button",{name:"Idoso"}));expect(cartao("dTpa (reforço)").textContent).toContain("Sem histórico: 1 dose de dTpa e 2 doses de dT (0-2-4 a 8 meses)");
  });
  it("card SUS ao nascer usa a recomendação do PNI e não a da rede privada",()=>{
    render(<App/>);go("#sus");const card=cartao("Nirsevimabe (VSR)");
    expect(card.textContent).toContain("36 semanas e 6 dias");expect(card.textContent).toContain("5 meses e 29 dias");expect(card.textContent).toContain("de fevereiro a agosto");expect(card.textContent).not.toContain("Clesrovimabe");
  });
  it("selos não atribuem exclusividade à VSR materna ou à tríplice viral",()=>{
    render(<App/>);go("#privada");fireEvent.click(screen.getByRole("button",{name:"Gestante"}));
    expect(cartao("VSR (gestante)").textContent).not.toContain("Exclusiva Rede Privada");
    fireEvent.click(screen.getByRole("button",{name:"Adulto"}));const card=cartao("Tríplice viral");expect(card.textContent).not.toContain("Rede Privada");expect(card.textContent).toContain("M-M-R II®");
  });
  it("resgate HPV expira à meia-noite de 1º de janeiro e respeita a idade",()=>{
    vi.useFakeTimers();vi.setSystemTime(new Date(2026,11,31,23,59,59));
    try{
      const {rerender,unmount}=render(<ResgateHPV idadeMeses={179}/>);expect(screen.queryByText("Resgate HPV no SUS")).toBeNull();
      rerender(<ResgateHPV idadeMeses={180}/>);expect(screen.getByText("Resgate HPV no SUS")).toBeTruthy();expect(txt()).toContain("31/12/2026");
      rerender(<ResgateHPV idadeMeses={240}/>);expect(screen.queryByText("Resgate HPV no SUS")).toBeNull();
      rerender(<ResgateHPV idadeMeses={239}/>);act(()=>vi.advanceTimersByTime(1000));expect(screen.queryByText("Resgate HPV no SUS")).toBeNull();unmount();
    }finally{vi.useRealTimers()}
  });
  it("não há preços no app",()=>{render(<App/>);expect(txt()).not.toMatch(/R\$/)});
});
