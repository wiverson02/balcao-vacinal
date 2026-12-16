import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { expect, it } from "vitest";

it("bloqueia a publicação sem alterar os dados versionados", () => {
  const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const dir = path.join(raiz, "src", "data");
  const lerDados = () => Object.fromEntries(
    fs.readdirSync(dir).map((nome) => [nome, fs.readFileSync(path.join(dir, nome))]),
  );
  const antes = lerDados();
  const resultado = spawnSync(process.execPath, [path.join(raiz, "scripts", "publicar.mjs")], {
    cwd: raiz,
    encoding: "utf8",
  });
  expect(resultado.status).not.toBe(0);
  expect(resultado.stderr).toContain("Publicação desativada para não sobrescrever o calendario.json versionado");
  expect(lerDados()).toEqual(antes);
});
