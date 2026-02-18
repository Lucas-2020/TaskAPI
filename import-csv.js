/**
 * Script de importação CSV -> POST /tasks
 *
 * Requisitos:
 *  - API rodando em http://localhost:3333
 *  - yarn add csv-parse
 *
 * Execute:
 *  node import-csv.js ./tasks.csv
 */

import { createReadStream } from "node:fs";
import { resolve } from "node:path";
import { parse } from "csv-parse";

const csvPath = resolve(process.cwd(), process.argv[2] || "tasks.csv");
const API_URL = "http://localhost:3333/tasks";

async function sleep(ms) {
    return new Promise((r) => setTimeout(r, ms));
}

async function run() {
    const parser = createReadStream(csvPath).pipe(
        parse({
            columns: true, // usa header: title,description
            skip_empty_lines: true,
            trim: true,
        })
    );

    let count = 0;

    for await (const record of parser) {
        const title = record.title?.toString()?.trim();
        const description = record.description?.toString()?.trim();

        if (!title || !description) {
            console.warn("Linha ignorada (title/description inválidos):", record);
            continue;
        }

        const resp = await fetch(API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title, description }),
        });

        if (!resp.ok) {
            const errText = await resp.text();
            console.error("Falha ao importar linha:", record, "->", resp.status, errText);
            continue;
        }

        count += 1;

        // opcional: pequena pausa a cada 50 registros
        if (count % 50 === 0) await sleep(50);
    }

    console.log(`Importação finalizada. Registros importados: ${count}`);
}

run().catch((e) => {
    console.error("Erro no import-csv:", e);
    process.exit(1);
});