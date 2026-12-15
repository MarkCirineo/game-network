#!/usr/bin/env node
// ============================================================
// ArcadeKit — pack art generator (Gemini image API)
//
// Turns a pack spec (scripts/packs/<pack>.json) into card art:
//   1. generate: sends the house style message, the two Classic style
//      references and one character prompt per card, and saves the
//      result to art/<pack>/<id>.png (art/ is gitignored).
//   2. publish:  converts art/<pack>/*.png to 384px WebP in
//      public/boards/<pack>/ (needs sharp, so run it in WSL).
//
// Spending guards (all of them run before any paid call):
//   - --dry-run prints exactly what would be sent and the estimated cost.
//   - A real run asks you to type "yes" (or pass --yes).
//   - At most MAX_PER_RUN images per run (default 30, never above 60).
//   - A local ledger (art/.spend-ledger.json) keeps an estimated lifetime
//     total; the script refuses to go past BUDGET_USD (default $5).
//   - No automatic retries: the first error stops the run.
// The real stop is Google's prepaid balance; these are extra layers.
//
// Usage (from the repo root):
//   node --env-file-if-exists=.env.local scripts/pack-art.mjs <pack> --dry-run
//   node --env-file-if-exists=.env.local scripts/pack-art.mjs <pack> --only boris
//   node --env-file-if-exists=.env.local scripts/pack-art.mjs <pack>
//   node --env-file-if-exists=.env.local scripts/pack-art.mjs <pack> --redo mona,kip
//   node scripts/pack-art.mjs <pack> --publish        (WSL)
//   node scripts/pack-art.mjs --spent                 (ledger total)
// ============================================================

import { readFile, writeFile, mkdir, readdir, rename, access } from "node:fs/promises";
import { createInterface } from "node:readline/promises";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const API_URL = "https://generativelanguage.googleapis.com/v1beta/interactions";
const API_REVISION = "2026-05-20";

const MODEL = process.env.PACK_ART_MODEL || "gemini-nano-banana-3";
// List price is $0.0336 per 1K image; the estimate adds headroom for the
// prompt, the two reference images and thinking tokens.
const EST_USD_PER_IMAGE = Number(process.env.PACK_ART_EST_USD || 0.055);
const BUDGET_USD = Number(process.env.PACK_ART_BUDGET_USD || 5);
const HARD_MAX_PER_RUN = 60;
const MAX_PER_RUN = Math.min(Number(process.env.PACK_ART_MAX_PER_RUN || 30), HARD_MAX_PER_RUN);

const STYLE_REFERENCES = ["public/boards/classic/ethan.webp", "public/boards/classic/bella.webp"];
const LEDGER = path.join(ROOT, "art", ".spend-ledger.json");

const STYLE_MESSAGE = `I'm making a set of 24 character cards for a guessing game. Match the attached reference images' art style exactly:

- Flat vector cartoon portrait, head and shoulders, centered, facing the viewer.
- Thick dark navy outlines, flat colors with very light soft shading, simple friendly features.
- A solid pastel background that fills the whole square, with no frame, border or margin, like the references.
- Square 1:1 image.
- No text, letters, numbers or logos anywhere.
- Every card must look like part of the same set.

Draw only the character described below, and make every listed feature clearly visible.`;

// ---------- args ----------

const args = process.argv.slice(2);
const flag = (name) => args.includes(`--${name}`);
const option = (name) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const packId = args.find((a, i) => !a.startsWith("--") && !["--only", "--redo"].includes(args[i - 1]));

function die(message) {
  console.error(`\n✖ ${message}\n`);
  process.exit(1);
}

const exists = (p) => access(p).then(() => true, () => false);

// ---------- ledger ----------

async function readLedger() {
  try {
    return JSON.parse(await readFile(LEDGER, "utf8"));
  } catch {
    return { estimatedUsd: 0, images: 0, runs: [] };
  }
}

async function addToLedger(ledger, entry) {
  ledger.estimatedUsd = Number((ledger.estimatedUsd + EST_USD_PER_IMAGE).toFixed(4));
  ledger.images += 1;
  ledger.runs.push(entry);
  await mkdir(path.dirname(LEDGER), { recursive: true });
  await writeFile(LEDGER, JSON.stringify(ledger, null, 2));
}

// ---------- spec ----------

async function loadSpec(id) {
  const file = path.join(ROOT, "scripts", "packs", `${id}.json`);
  if (!(await exists(file))) die(`No pack spec at scripts/packs/${id}.json`);
  const spec = JSON.parse(await readFile(file, "utf8"));
  if (!spec.packLine || !Array.isArray(spec.cards)) die(`${id}.json needs "packLine" and "cards"`);
  const ids = new Set();
  for (const card of spec.cards) {
    if (!card.id || !card.prompt) die(`Every card needs "id" and "prompt" (problem near ${JSON.stringify(card)})`);
    if (ids.has(card.id)) die(`Duplicate card id "${card.id}"`);
    ids.add(card.id);
  }
  return spec;
}

function buildPrompt(spec, card) {
  return `${STYLE_MESSAGE}\n\n${spec.packLine}\n\n${card.prompt}`;
}

// ---------- Gemini ----------

async function referenceInputs() {
  return Promise.all(
    STYLE_REFERENCES.map(async (rel) => ({
      type: "image",
      mime_type: "image/webp",
      data: (await readFile(path.join(ROOT, rel))).toString("base64"),
    })),
  );
}

async function generateImage(apiKey, prompt, refs) {
  const res = await fetch(API_URL, {
    method: "POST",
    headers: {
      "x-goog-api-key": apiKey,
      "Content-Type": "application/json",
      "Api-Revision": API_REVISION,
    },
    body: JSON.stringify({
      model: MODEL,
      input: [{ type: "text", text: prompt }, ...refs],
      response_format: { type: "image", mime_type: "image/png", aspect_ratio: "1:1", image_size: "1K" },
    }),
  });

  const text = await res.text();
  if (!res.ok) {
    const hint =
      res.status === 402 ? " (prepaid balance is used up — this is the $5 stop working)"
      : res.status === 429 ? " (rate limit or spend cap reached)"
      : res.status === 401 || res.status === 403 ? " (check GEMINI_API_KEY in .env.local)"
      : "";
    throw new Error(`Gemini returned HTTP ${res.status}${hint}: ${text.slice(0, 500)}`);
  }

  const body = JSON.parse(text);
  const images = (body.steps ?? [])
    .filter((s) => s.type === "model_output")
    .flatMap((s) => s.content ?? [])
    .filter((c) => c.type === "image" && c.data);
  const image = images.at(-1) ?? body.output_image;
  if (!image?.data) {
    const said = (body.steps ?? []).flatMap((s) => s.content ?? []).filter((c) => c.type === "text").map((c) => c.text).join(" ");
    throw new Error(`No image in the response.${said ? ` Gemini said: ${said.slice(0, 300)}` : ""}`);
  }
  return { buffer: Buffer.from(image.data, "base64"), usage: body.usage, id: body.id };
}

// ---------- commands ----------

async function confirm(question) {
  if (flag("yes")) return true;
  if (!process.stdin.isTTY) die("Not a terminal, so I can't ask. Re-run with --yes to confirm.");
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const answer = await rl.question(question);
  rl.close();
  return answer.trim().toLowerCase() === "yes";
}

async function runGenerate(spec) {
  const outDir = path.join(ROOT, "art", spec.id);
  const only = option("only")?.split(",").map((s) => s.trim());
  const redo = option("redo")?.split(",").map((s) => s.trim());
  const wanted = only ?? redo;
  if (wanted) {
    const unknown = wanted.filter((id) => !spec.cards.some((c) => c.id === id));
    if (unknown.length) die(`Not in the spec: ${unknown.join(", ")}`);
  }

  // Which cards to make: the named ones, else every card without an image yet.
  const todo = [];
  for (const card of spec.cards) {
    if (wanted && !wanted.includes(card.id)) continue;
    const done = await exists(path.join(outDir, `${card.id}.png`));
    if (done && !redo) continue;
    todo.push(card);
  }

  if (todo.length === 0) {
    console.log(`Nothing to generate: every card in "${spec.id}" already has art/${spec.id}/<id>.png. Use --redo <ids> to remake some.`);
    return;
  }

  const ledger = await readLedger();
  const runCost = todo.length * EST_USD_PER_IMAGE;
  console.log(`\nPack:        ${spec.name ?? spec.id}`);
  console.log(`Model:       ${MODEL} (1K, 1:1)`);
  console.log(`Images:      ${todo.length}  →  ${todo.map((c) => c.id).join(", ")}`);
  console.log(`Estimate:    ~$${runCost.toFixed(2)} this run (at ~$${EST_USD_PER_IMAGE}/image, a safe overestimate)`);
  console.log(`Spent so far: ~$${ledger.estimatedUsd.toFixed(2)} of the $${BUDGET_USD} budget (estimated, local ledger)\n`);

  if (flag("dry-run")) {
    console.log("--- Prompt for the first card (the others differ only in the last paragraph) ---\n");
    console.log(buildPrompt(spec, todo[0]));
    console.log(`\n+ style references: ${STYLE_REFERENCES.join(", ")}`);
    console.log("\nDry run: nothing was sent and nothing was charged.");
    return;
  }

  if (todo.length > MAX_PER_RUN) die(`That's ${todo.length} images; the per-run limit is ${MAX_PER_RUN}. Use --only to split it up.`);
  if (ledger.estimatedUsd + runCost > BUDGET_USD) {
    die(`This run would take the estimated total to $${(ledger.estimatedUsd + runCost).toFixed(2)}, past the $${BUDGET_USD} budget. Raise PACK_ART_BUDGET_USD only if you've added credit.`);
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) die("GEMINI_API_KEY isn't set. Add it to .env.local and run with node --env-file-if-exists=.env.local");

  if (!(await confirm(`Generate ${todo.length} image(s) for about $${runCost.toFixed(2)}? Type "yes": `))) {
    console.log("Cancelled. Nothing was sent.");
    return;
  }

  await mkdir(outDir, { recursive: true });
  const refs = await referenceInputs();
  let made = 0;
  for (const card of todo) {
    process.stdout.write(`  ${card.id} … `);
    let result;
    try {
      result = await generateImage(apiKey, buildPrompt(spec, card), refs);
    } catch (err) {
      console.log("failed");
      die(`${err.message}\n  Stopped after ${made} image(s). Nothing is retried automatically.`);
    }
    const file = path.join(outDir, `${card.id}.png`);
    if (await exists(file)) {
      // Keep the old version instead of overwriting it.
      let n = 1;
      while (await exists(path.join(outDir, `${card.id}.v${n}.png`))) n++;
      await rename(file, path.join(outDir, `${card.id}.v${n}.png`));
    }
    await writeFile(file, result.buffer);
    await addToLedger(ledger, { at: new Date().toISOString(), pack: spec.id, card: card.id, model: MODEL, interaction: result.id, usage: result.usage });
    made++;
    console.log(`saved art/${spec.id}/${card.id}.png`);
  }
  console.log(`\nDone: ${made} image(s). Estimated total so far: ~$${ledger.estimatedUsd.toFixed(2)} of $${BUDGET_USD}.`);
}

async function runPublish(spec) {
  let sharp;
  try {
    sharp = (await import("sharp")).default;
  } catch {
    die("sharp isn't loadable here. node_modules is Linux-native, so run --publish inside WSL.");
  }
  const srcDir = path.join(ROOT, "art", spec.id);
  const outDir = path.join(ROOT, "public", "boards", spec.id);
  await mkdir(outDir, { recursive: true });
  const have = new Set(await readdir(srcDir).catch(() => []));
  const missing = [];
  for (const card of spec.cards) {
    if (!have.has(`${card.id}.png`)) {
      missing.push(card.id);
      continue;
    }
    await sharp(path.join(srcDir, `${card.id}.png`))
      .resize(384, 384, { fit: "cover" })
      .webp({ quality: 82 })
      .toFile(path.join(outDir, `${card.id}.webp`));
    console.log(`  public/boards/${spec.id}/${card.id}.webp`);
  }
  if (missing.length) console.log(`\nNo art yet for: ${missing.join(", ")}`);
}

// ---------- main ----------

if (flag("spent")) {
  const ledger = await readLedger();
  console.log(`Estimated spend: ~$${ledger.estimatedUsd.toFixed(2)} of $${BUDGET_USD} across ${ledger.images} image(s).`);
  process.exit(0);
}
if (!packId) die("Usage: node scripts/pack-art.mjs <pack> [--dry-run | --only a,b | --redo a,b | --publish | --yes]");

const spec = await loadSpec(packId);
if (flag("publish")) await runPublish(spec);
else await runGenerate(spec);
