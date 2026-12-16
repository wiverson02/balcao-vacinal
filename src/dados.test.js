import {describe,it,expect} from "vitest";
import cal from "./data/calendario.json";
import produtos from "./data/produtos.json";
import intervalos from "./data/intervalos.json";
import materiais from "./data/materiais.json";
import fontes from "./data/fontes.json";
import meta from "./data/meta.json";
import condicoesSaude from "./data/condicoes_saude.json";
import {FICHAS_PILOTO} from "./data/fichas_piloto";
import guiaVacinas from "./data/guia_vacinas.json";
import {resolverBeneficio} from "./lib";
import {criarModeloCardGuia,indiceGuiaPublico} from "./lib/guiaCardModel";

// Estes testes protegem os dados, não a tela. Rode `npm test` depois de editar qualquer JSON em src/data/.
// Se um deles falhar, a mensagem diz qual vacina ou faixa está com problema.

const texto=(x)=>typeof x==="string"&&x.trim()!==""&&x===x.trim();
const marcaComFabricante=(x)=>{
  if(!texto(x)||/^confirmar\b/i.test(x))return false;
  const nomes=x.match(/®/g)??[],fabricantes=x.match(/®\s*\([^)]+\)/g)??[];
  return nomes.length>0&&nomes.length===fabricantes.length;
};
const nomesDoCalendario=()=>new Set([
  ...cal.privada.crianca.flatMap(f=>f[1].map(v=>v[0])),
  ...Object.values(cal.privada.grupos).flatMap(l=>l.map(v=>v[0])),
]);

describe("calendario.json: faixas da criança",()=>{
  for(const modo of ["privada","sus"]){
    const faixas=cal[modo].crianca;
    describe(modo,()=>{
      it("cada faixa tem rótulo, lista de vacinas e idade mínima em meses",()=>{
        faixas.forEach(f=>{
          expect(f.length,f[0]).toBe(3);
          expect(texto(f[0]),`rótulo: ${JSON.stringify(f[0])}`).toBe(true);
          expect(Array.isArray(f[1]),f[0]).toBe(true);
          expect(f[1].length,`${f[0]} sem vacinas`).toBeGreaterThan(0);
          expect(Number.isInteger(f[2])&&f[2]>=0,`${f[0]}: idade mínima inválida`).toBe(true);
        });
      });
      it("idades mínimas crescem sem repetir e a primeira faixa começa em 0",()=>{
        expect(faixas[0][2]).toBe(0);
        for(let i=1;i<faixas.length;i++)expect(faixas[i][2],faixas[i][0]).toBeGreaterThan(faixas[i-1][2]);
      });
      it("rótulos das faixas não se repetem",()=>{
        const r=faixas.map(f=>f[0]);expect(new Set(r).size).toBe(r.length);
      });
      it("nenhuma vacina aparece duas vezes na mesma faixa",()=>{
        faixas.forEach(f=>{const n=f[1].map(v=>v[0]);expect(new Set(n).size,`${f[0]}: ${n.join(", ")}`).toBe(n.length)});
      });
    });
  }
});

describe("calendario.json: vacinas (nome, protege contra, esquema)",()=>{
  const todas=[];
  for(const modo of ["privada","sus"]){
    cal[modo].crianca.forEach(f=>f[1].forEach(v=>todas.push([`${modo} / ${f[0]}`,v])));
    Object.entries(cal[modo].grupos).forEach(([g,l])=>l.forEach(v=>todas.push([`${modo} / ${g}`,v])));
  }
  it("toda vacina tem 3 textos e, opcionalmente, extras e campos comerciais válidos",()=>{
    todas.forEach(([onde,v])=>{
      expect([3,4,5],`${onde}: ${JSON.stringify(v)}`).toContain(v.length);
      v.slice(0,3).forEach((x,i)=>expect(texto(x),`${onde} / ${v[0]}: campo ${i} vazio ou com espaço sobrando`).toBe(true));
      if(v.length>=4){
        expect(Array.isArray(v[3]),`${onde} / ${v[0]}: extras`).toBe(true);
        v[3].forEach((extra)=>expect(["alerta","nota","esquema","contraindicacao"]).toContain(extra.tipo));
      }
      if(v.length===5){
        expect(v[4]&&typeof v[4]==="object"&&!Array.isArray(v[4]),`${onde} / ${v[0]}: campos comerciais`).toBe(true);
        ["marcas","diferencial_sus","beneficio","ficha_imunizacao"].forEach((campo)=>{
          expect(v[4][campo]===null||typeof v[4][campo]==="string",`${onde} / ${v[0]}: ${campo}`).toBe(true);
        });
      }
    });
  });
  it("o SUS inclui o grupo Jovem sem adicionar ACWY ou dengue de rotina",()=>{
    expect(Object.keys(cal.privada.grupos)).toEqual(["Adolescente","Adulto","Idoso","Gestante"]);
    expect(Object.keys(cal.sus.grupos)).toEqual(["Adolescente","Jovem","Adulto","Idoso","Gestante"]);
    expect(cal.sus.grupos.Jovem.map(v=>v[0])).toEqual([
      "Hepatite B","dT (dupla adulto)","Febre amarela","Tríplice viral (SCR)","dTpa",
      "Varicela","Pneumocócica 23-valente","HPV quadrivalente","Covid-19",
    ]);
    expect(cal.sus.grupos.Jovem.some(v=>v[0]==="Meningocócica ACWY"||v[0]==="Dengue")).toBe(false);
  });
});

describe("calendario.json: esquemas de resgate (atraso)",()=>{
  it("resgateCrianca: cada chave é uma vacina que existe no calendário da criança e tem texto",()=>{
    const nomes=new Set(cal.privada.crianca.flatMap(f=>f[1].map(v=>v[0])));
    Object.entries(cal.privada.resgateCrianca).forEach(([n,t])=>{
      expect(nomes.has(n),`resgateCrianca: "${n}" não existe no calendário da criança`).toBe(true);
      expect(texto(t),`resgateCrianca: "${n}" sem texto`).toBe(true);
    });
  });
  it("resgateGrupos: só grupos que existem, cada item é [título, texto]",()=>{
    Object.entries(cal.privada.resgateGrupos).forEach(([g,l])=>{
      expect(cal.privada.grupos[g],`resgateGrupos: grupo "${g}" não existe`).toBeDefined();
      l.forEach(x=>{expect(x.length,`${g}: ${JSON.stringify(x)}`).toBe(2);x.forEach(y=>expect(texto(y),`${g}: item vazio`).toBe(true))});
    });
  });
});

describe("produtos.json: dados comerciais da rede",()=>{
  it("cada produto (CN) tem marca, diferencial e benefício preenchidos",()=>{
    Object.entries(produtos.CN).forEach(([n,p])=>{
      expect(texto(p.marcas),`CN "${n}": marcas vazio`).toBe(true);
      if(n==="Nirsevimabe (VSR)")expect(texto(p.diferencial_sus),`CN "${n}": não deve acrescentar diferencial ao card simplificado`).toBe(false);
      else expect(texto(p.diferencial_sus),`CN "${n}": diferencial_sus vazio ou com espaço sobrando`).toBe(true);
      if(typeof p.beneficio==="string")expect(texto(p.beneficio),`CN "${n}": benefício vazio ou com espaço sobrando`).toBe(true);
      else{
        expect(p.beneficio&&typeof p.beneficio==="object"&&!Array.isArray(p.beneficio),`CN "${n}": benefício inválido`).toBe(true);
        const chaves=["padrao","crianca","adolescente","adulto","idoso","gestante"];
        Object.entries(p.beneficio).forEach(([grupo,valor])=>{
          expect(chaves,`CN "${n}": grupo "${grupo}" desconhecido`).toContain(grupo);
          expect(texto(valor),`CN "${n}": benefício de "${grupo}" vazio ou com espaço sobrando`).toBe(true);
        });
      }
      expect(texto(resolverBeneficio("padrao",p.beneficio)),`CN "${n}": benefício ausente no Guia`).toBe(true);
    });
  });
  it("cards privados e do Guia têm marca com fabricante, diferencial e benefício, salvo exceções justificadas",()=>{
    const excecoes={
      "Criança|BCG":{campos:["marcas","diferencial","benefício"],motivo:"A própria entrada informa que BCG é aplicada somente no SUS."},
      "Criança|Hepatite B":{campos:["marcas","diferencial","benefício"],motivo:"A marca e os dados comerciais da vacina monovalente neonatal aguardam confirmação documental."},
      "Criança|Covid-19":{campos:["marcas","diferencial","benefício"],motivo:"A entrada informa que a vacinação infantil é exclusiva do PNI."},
      "Criança|Nirsevimabe (VSR)":{campos:["diferencial"],motivo:"A apresentação aprovada usa somente o esquema e o benefício simples, sem bloco diferencial."},
      "Adolescente|Covid-19":{campos:["marcas","diferencial","benefício"],motivo:"Não há marca nem indicação de oferta privada confirmadas nas fontes cadastradas."},
      "Adulto|Covid-19":{campos:["marcas","diferencial","benefício"],motivo:"Não há marca nem indicação de oferta privada confirmadas nas fontes cadastradas."},
      "Idoso|Covid-19":{campos:["marcas","diferencial","benefício"],motivo:"A entrada identifica a dose como exclusiva do SUS."},
      "Idoso|Hepatite B":{campos:["marcas","diferencial","benefício"],motivo:"A vacina monovalente consta no SUS; a combinada é descrita separadamente."},
      "Gestante|Hepatite B":{campos:["marcas","diferencial","benefício"],motivo:"A dose isolada é exclusiva do SUS; a opção privada A+B aparece em card próprio."},
      "Gestante|Covid-19":{campos:["marcas","diferencial","benefício"],motivo:"A entrada informa que a vacinação é exclusiva do SUS."},
      "Gestante|Tríplice viral":{campos:["marcas","diferencial","benefício"],motivo:"Card de vacina contraindicada na gestação: sem oferta comercial a destacar."},
      "Gestante|Varicela":{campos:["marcas","diferencial","benefício"],motivo:"Card de vacina contraindicada na gestação: sem oferta comercial a destacar."},
      "Gestante|HPV":{campos:["marcas","diferencial","benefício"],motivo:"Card de vacina contraindicada na gestação: sem oferta comercial a destacar."},
      "Gestante|Dengue":{campos:["marcas","diferencial","benefício"],motivo:"Card de vacina contraindicada na gestação: sem oferta comercial a destacar."},
      "Guia|BCG":{campos:["marcas","diferencial","benefício"],motivo:"O Guia reproduz a entrada SUS-only de BCG, não uma oferta privada."},
      "Guia|Hepatite B":{campos:["marcas","diferencial","benefício"],motivo:"O Guia não deve afirmar marca ou benefício comercial neonatal sem confirmação documental."},
      "Guia|Covid-19":{campos:["marcas","diferencial","benefício"],motivo:"Não há marca nem indicação de oferta privada confirmadas para este card no Guia."},
      "Guia|Nirsevimabe (VSR)":{campos:["diferencial"],motivo:"A apresentação aprovada usa somente o esquema e o benefício simples, sem bloco diferencial."},
    };
    const vistos=new Set();
    const conferir=(grupo,nome,marca,diferencial,beneficio)=>{
      const campos=[];
      if(!marcaComFabricante(marca))campos.push("marcas");
      if(!texto(diferencial))campos.push("diferencial");
      if(!texto(beneficio))campos.push("benefício");
      if(!campos.length)return;
      const chave=`${grupo}|${nome}`,excecao=excecoes[chave];
      expect(excecao,`${chave}: faltam ${campos.join(" e ")}`).toBeDefined();
      expect(campos,`${chave}: atualize a exceção se mudar o que falta`).toEqual(excecao.campos);
      expect(texto(excecao.motivo),`${chave}: justifique a exceção`).toBe(true);
      vistos.add(chave);
    };
    const vacinasDaRedePrivada=[];
    cal.privada.crianca.forEach((faixa)=>faixa[1].forEach((v)=>vacinasDaRedePrivada.push(["Criança",v])));
    Object.entries(cal.privada.grupos).forEach(([grupo,itens])=>itens.forEach((v)=>vacinasDaRedePrivada.push([grupo,v])));
    vacinasDaRedePrivada.forEach(([grupo,v])=>{
      const produto=produtos.CN[v[0]];
      conferir(grupo,v[0],v[4]?.marcas??produto?.marcas,v[4]?.diferencial_sus??produto?.diferencial_sus,resolverBeneficio(grupo,v[4]?.beneficio,produto?.beneficio));
    });
    Object.keys(indiceGuiaPublico.mapa).forEach((nome)=>{
      const modelo=criarModeloCardGuia(nome);
      conferir("Guia",nome,modelo.marcas,modelo.diferencial_sus,resolverBeneficio("padrao",modelo.beneficio));
    });
    expect([...vistos].sort()).toEqual(Object.keys(excecoes).sort());
  });
  it("cada chave de CN e FI aponta para uma vacina do calendário da rede privada ou da lista EX (erro de digitação some silenciosamente na tela)",()=>{
    const nomes=nomesDoCalendario();produtos.EX.forEach(v=>nomes.add(v[0]));
    for(const bloco of ["CN","FI"])Object.keys(produtos[bloco]).forEach(n=>expect(nomes.has(n),`${bloco}: "${n}" não existe no calendário nem em EX (erro de digitação?)`).toBe(true));
  });
  it("EX (fora do calendário): pares [nome, protege contra] preenchidos",()=>{
    produtos.EX.forEach(v=>{expect(v.length).toBe(2);v.forEach(x=>expect(texto(x),JSON.stringify(v)).toBe(true))});
  });
});

describe("intervalos.json",()=>{
  it("cada linha define nome, quantidade, texto e unidade de calendário, com alerta opcional",()=>{
    intervalos.forEach(r=>{
      expect([4,5],JSON.stringify(r)).toContain(r.length);
      if(r.length===5)expect(texto(r[4]),`${r[0]}: alerta vazio`).toBe(true);
      expect(texto(r[0]),JSON.stringify(r)).toBe(true);
      expect(Number.isInteger(r[1])&&r[1]>0,`${r[0]}: quantidade inválida`).toBe(true);
      expect(texto(r[2]),`${r[0]}: texto vazio`).toBe(true);
      expect(["dias","meses"],`${r[0]}: unidade inválida`).toContain(r[3]);
    });
  });
  it("nomes não se repetem",()=>{const n=intervalos.map(r=>r[0]);expect(new Set(n).size).toBe(n.length)});
});

describe("materiais.json",()=>{
  it("cada link é https válido, com título e descrição",()=>{
    materiais.forEach(([url,titulo,desc])=>{
      expect(()=>new URL(url),url).not.toThrow();
      expect(new URL(url).protocol,url).toBe("https:");
      expect(texto(titulo),url).toBe(true);expect(texto(desc),url).toBe(true);
    });
  });
  it("usa o calendário adulto SBIm atualizado",()=>{
    const adulto=materiais.find(([url])=>url.includes("adulto-Calend-SBIm"));
    expect(adulto?.[0]).toBe("https://sbim.org.br/images/adulto-Calend-SBIm-2026-27-260929.pdf_2026-10-02.pdf");
  });
  it("Materiais aponta para todas as versões SBIm registradas em fontes.json",()=>{
    const documentos=fontes.filter(f=>f.instituicao==="SBIm"&&f.arquivo);
    documentos.forEach(f=>{
      const url=`https://sbim.org.br/images/${f.arquivo}`;
      expect(materiais.some(([material])=>material===url),f.id).toBe(true);
    });
  });
  it("inclui o livreto SBIm 2026/27 versão 29/09/2026",()=>{
    expect(materiais.some(([url,titulo])=>
      url==="https://sbim.org.br/images/livreto-Calend-SBIm-2026-27-260929.pdf_2026-10-02.pdf"&&
      titulo==="Livreto dos calendários SBIm 2026/27",
    )).toBe(true);
  });
});

describe("regras vacinais integradas",()=>{
  it("VSR gestante mantém a mesma indicação no calendário e no cadastro de produtos",()=>{
    const cartao=cal.privada.grupos.Gestante.find(v=>v[0]==="VSR (materna)");
    const beneficio=produtos.CN["VSR (materna)"].beneficio.gestante;
    expect(cartao[2]).toContain("sem limite superior de idade gestacional");
    expect(beneficio).toContain("sem limite superior de idade gestacional");
    expect(cartao[2]).toContain("24 e 27 semanas, só a critério médico");
    expect(beneficio).toContain("24 e 27 semanas, só a critério médico");
  });
  it("influenza do idoso prefere alta dose sem fixar marca",()=>{
    const influenza=cal.privada.grupos.Idoso.find(v=>v[0]==="Influenza");
    expect(influenza[2]).toBe("Dose única anual. A partir dos 60 anos, preferir a vacina de alta dose.");
    expect(influenza[2]).not.toMatch(/Influvac|Abbott/);
  });
});

const dataValida=(d)=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&!Number.isNaN(new Date(d+"T12:00").getTime());

describe("fontes.json: registro dos documentos",()=>{
  it("cada fonte tem id, instituição e título; arquivo, url e conferidoEm são opcionais",()=>{
    fontes.forEach(f=>{
      expect(/^[a-z0-9-]+$/.test(f.id),`id inválido: ${f.id}`).toBe(true);
      expect(texto(f.instituicao),`${f.id}: instituição`).toBe(true);
      expect(texto(f.titulo),`${f.id}: título`).toBe(true);
      if(f.arquivo!==undefined)expect(/\.pdf$/i.test(f.arquivo),`${f.id}: arquivo deve ser .pdf`).toBe(true);
      if(f.url!==undefined)expect(new URL(f.url).protocol,`${f.id}: url`).toBe("https:");
      if(f.conferidoEm!==null&&f.conferidoEm!==undefined)expect(dataValida(f.conferidoEm),`${f.id}: conferidoEm inválido`).toBe(true);
    });
  });
  it("ids não se repetem",()=>{const i=fontes.map(f=>f.id);expect(new Set(i).size).toBe(i.length)});
});

describe("meta.json: data dos dados e fonte de cada seção",()=>{
  const ids=new Set(fontes.map(f=>f.id));
  const secoesDoCalendario=()=>{
    const r=["privada.crianca","privada.prematuro","sus.crianca","privada.resgateCrianca"];
    for(const m of ["privada","sus"])Object.keys(cal[m].grupos).forEach(g=>r.push(`${m}.grupos.${g}`));
    Object.keys(cal.privada.resgateGrupos).forEach(g=>r.push(`privada.resgateGrupos.${g}`));
    return r;
  };
  it("atualizadoEm é uma data válida e não está no futuro",()=>{
    expect(dataValida(meta.atualizadoEm),meta.atualizadoEm).toBe(true);
    expect(new Date(meta.atualizadoEm+"T12:00").getTime()).toBeLessThanOrEqual(Date.now()+24*3600*1000);
  });
  it("toda seção do calendário declara pelo menos uma fonte",()=>{
    secoesDoCalendario().forEach(k=>expect(meta.secoes[k]?.length,`seção sem fonte em meta.json: ${k}`).toBeGreaterThan(0));
  });
  it("toda fonte citada em meta.json existe em fontes.json",()=>{
    Object.entries(meta.secoes).forEach(([k,l])=>l.forEach(id=>expect(ids.has(id),`${k}: fonte "${id}" não existe em fontes.json`).toBe(true)));
  });
  it("nenhuma seção de meta.json é inventada (erro de digitação na chave)",()=>{
    const validas=new Set([...secoesDoCalendario(),"produtos.CN","produtos.FI","intervalos","condicoesSaude"]);
    Object.keys(meta.secoes).forEach(k=>expect(validas.has(k),`seção desconhecida em meta.json: ${k}`).toBe(true));
  });
});

describe("recomendações e correções desta rodada",()=>{
  const fontesIds=new Set(fontes.map((fonte)=>fonte.id));
  const encontrar=(grupo,nome)=>cal.sus.grupos[grupo].find((item)=>item[0]===nome);

  it("registra fontes para todas as condições de saúde",()=>{
    expect(meta.secoes.condicoesSaude.length).toBeGreaterThan(0);
    condicoesSaude.condicoes.forEach((condicao)=>{
      expect(condicao.fontes.length).toBeGreaterThan(0);
      condicao.fontes.forEach((id)=>{
        expect(fontesIds.has(id),id).toBe(true);
        expect(meta.secoes.condicoesSaude).toContain(id);
      });
    });
  });

  it("inclui a ampliação da HPV4 acima de 45 anos apenas no SUS",()=>{
    const nota="Nota Técnica Conjunta nº 10/2026-DATHI/DPNI/SVSA/MS";
    for(const grupo of ["Adulto","Idoso"]){
      expect(encontrar(grupo,"HPV quadrivalente")?.[2]).toContain("PVHA (antes 9–45 anos) e pessoas em PrEP (antes 15–45 anos)");
      expect(encontrar(grupo,"HPV quadrivalente")?.[2]).toContain("HPV4 do SUS acima de 45 anos");
      expect(encontrar(grupo,"HPV quadrivalente")?.[2]).toContain("3 doses (0–2–6 meses)");
      expect(encontrar(grupo,"HPV quadrivalente")?.[2]).toContain(nota);
    }
    expect(JSON.stringify(cal.privada)).not.toContain(nota);
  });

  it("mantém os esquemas de Nimenrix separados dos de Menveo no resgate",()=>{
    const texto=cal.privada.resgateCrianca["Meningocócica ACWY"];
    expect(texto).toContain("Nimenrix® (Pfizer)");
    expect(texto).toContain("de 6 semanas a menos de 6 meses, 2 doses com intervalo de 2 meses e reforço aos 12 meses");
    expect(texto).toContain("de 6 a menos de 12 meses, não vacinado, 1 dose + reforço aos 12 meses");
    expect(texto).toContain("a partir de 12 meses, dose única");
    expect(texto).toContain("Menveo®, início de 2 a 6 meses: 3 doses primárias");
    expect(FICHAS_PILOTO["Meningocócica ACWY"].selo).toContain("muda por marca");
  });

  it("informa o resgate da Vaxneuvance pela SBIm e mantém a pendência da bula",()=>{
    const texto=cal.privada.resgateCrianca["Pneumocócica conjugada"];
    expect(texto).toContain("Vaxneuvance® (MSD), SBIm — NT de recuperação de esquemas em atraso, 11/03/2026");
    expect(texto).toContain("início de 7 a menos de 12 meses, 2 doses + reforço");
    expect(texto).toContain("de 12 a menos de 24 meses, 2 doses com intervalo mínimo de 8 semanas");
    expect(texto).toContain("de 2 a menos de 5 anos, dose única");
    expect(texto).toContain("VPC13/15/20 são intercambiáveis");
    expect(produtos.CN["Pneumocócica conjugada"].notaInterna).toContain("CONFERIR a bula profissional da MSD");
  });

  it("inclui a orientação de completar a segunda dose atrasada de herpes-zóster",()=>{
    expect(produtos.CN["Herpes-zóster recombinante"].notaRecuperacao).toBe(
      "Atrasou a 2ª dose além de 6 meses? Não reinicie: complete de onde parou (SBIm, NT de recuperação). A bula prevê a 2ª dose entre 2 e 6 meses (1–2 meses se imunocomprometido)."
    );
  });
});

describe("guia_vacinas.json: conteúdo editorial aprovado",()=>{
    it("é uma lista de registros públicos válidos",()=>{
      expect(Array.isArray(guiaVacinas)).toBe(true);
      guiaVacinas.forEach((vacina)=>{
        expect(texto(vacina.slug)).toBe(true);
        expect(texto(vacina.nome)).toBe(true);
        expect(Number.isInteger(vacina.ordem)).toBe(true);
        expect(["pni","privada","ambas"]).toContain(vacina.rede);
        for(const campo of ["apresentacoes","faixa_etaria","esquema_doses","indicacoes","diferenciais_clinicos","intervalos_minimos","eventos_adversos","contraindicacoes","extras"]){
          expect(Array.isArray(vacina[campo]),`${vacina.nome}: ${campo}`).toBe(true);
        }
      });
    });
});
