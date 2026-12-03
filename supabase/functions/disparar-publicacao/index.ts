import { deveDispararPublicacao } from "./evento.js";

const endpoint =
  "https://api.github.com/repos/wiverson02/balcao-vacinal/actions/workflows/publicar-editorial.yml/dispatches";

Deno.serve(async (request) => {
  if (request.method !== "POST") {
    return new Response("Método não permitido.", { status: 405 });
  }

  const segredoWebhook = Deno.env.get("PUBLICATION_WEBHOOK_SECRET");
  if (!segredoWebhook) {
    console.error("O secret PUBLICATION_WEBHOOK_SECRET não está configurado.");
    return new Response("Configuração incompleta.", { status: 500 });
  }
  if (request.headers.get("authorization") !== `Bearer ${segredoWebhook}`) {
    return new Response("Não autorizado.", { status: 401 });
  }

  let evento: unknown;
  try {
    evento = await request.json();
  } catch {
    return new Response("O corpo precisa ser JSON válido.", { status: 400 });
  }
  if (!deveDispararPublicacao(evento)) {
    return new Response(null, { status: 204 });
  }

  const tokenGitHub = Deno.env.get("GITHUB_DISPATCH_TOKEN");
  if (!tokenGitHub) {
    console.error("O secret GITHUB_DISPATCH_TOKEN não está configurado.");
    return new Response("Configuração incompleta.", { status: 500 });
  }

  let resposta: Response;
  try {
    resposta = await fetch(endpoint, {
      method: "POST",
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${tokenGitHub}`,
        "X-GitHub-Api-Version": "2022-11-28",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ ref: "main" }),
    });
  } catch (erro) {
    console.error(
      "Falha ao solicitar a publicação no GitHub:",
      erro instanceof Error ? erro.message : "erro de rede desconhecido",
    );
    return new Response("Não foi possível iniciar a publicação.", { status: 502 });
  }

  if (!resposta.ok) {
    console.error(`A API do GitHub recusou a execução: HTTP ${resposta.status}.`);
    return new Response("Não foi possível iniciar a publicação.", { status: 502 });
  }
  return new Response(null, { status: 202 });
});
