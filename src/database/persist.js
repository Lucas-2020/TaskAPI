import { readFile, writeFile, access } from "node:fs/promises";
import { constants as fsConstants } from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const DB_FILE = path.resolve(process.cwd(), "db.json");

/**
 * Estrutura do db.json:
 * {
 *   "tasks": []
 * }
 */

async function ensureDbFile() {
    try {
        await access(DB_FILE, fsConstants.F_OK);
    } catch {
        const initial = { tasks: [] };
        await writeFile(DB_FILE, JSON.stringify(initial, null, 2), "utf-8");
    }
}

async function readDb() {
    await ensureDbFile();
    const raw = await readFile(DB_FILE, "utf-8");
    try {
        const data = JSON.parse(raw || "{}");
        if (!data.tasks || !Array.isArray(data.tasks)) data.tasks = [];
        return data;
    } catch {
        const reset = { tasks: [] };
        await writeFile(DB_FILE, JSON.stringify(reset, null, 2), "utf-8");
        return reset;
    }
}

async function writeDb(data) {
    await writeFile(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
}

function nowIso() {
    return new Date().toISOString();
}

function normalizeStr(v) {
    return String(v ?? "").trim();
}

/**
 * CREATE
 */
export async function createTask({ title, description }) {
    const db = await readDb();

    const task = {
        id: crypto.randomUUID(),
        title: normalizeStr(title),
        description: normalizeStr(description),
        completed_at: null,
        created_at: nowIso(),
        updated_at: nowIso(),
    };

    db.tasks.push(task);
    await writeDb(db);

    return task;
}

/**
 * READ (com filtros)
 * - search: busca em title e description
 * - title: busca em title
 * - description: busca em description
 */
export async function listTasks({ search, title, description } = {}) {
    const db = await readDb();
    const s = search ? normalizeStr(search).toLowerCase() : null;
    const t = title ? normalizeStr(title).toLowerCase() : null;
    const d = description ? normalizeStr(description).toLowerCase() : null;

    return db.tasks.filter((task) => {
        const titleLc = (task.title ?? "").toLowerCase();
        const descLc = (task.description ?? "").toLowerCase();

        if (s) {
            const ok = titleLc.includes(s) || descLc.includes(s);
            if (!ok) return false;
        }
        if (t && !titleLc.includes(t)) return false;
        if (d && !descLc.includes(d)) return false;

        return true;
    });
}

/**
 * UPDATE
 */
export async function updateTask(id, { title, description }) {
    const db = await readDb();
    const idx = db.tasks.findIndex((t) => t.id === id);
    if (idx === -1) return null;

    const current = db.tasks[idx];

    const updated = {
        ...current,
        ...(typeof title !== "undefined" ? { title: normalizeStr(title) } : {}),
        ...(typeof description !== "undefined"
            ? { description: normalizeStr(description) }
            : {}),
        updated_at: nowIso(),
    };

    db.tasks[idx] = updated;
    await writeDb(db);
    return updated;
}

/**
 * DELETE
 */
export async function deleteTask(id) {
    const db = await readDb();
    const before = db.tasks.length;
    db.tasks = db.tasks.filter((t) => t.id !== id);
    const changed = db.tasks.length !== before;
    if (changed) await writeDb(db);
    return changed;
}

/**
 * PATCH complete toggle
 */
export async function toggleTaskComplete(id) {
    const db = await readDb();
    const idx = db.tasks.findIndex((t) => t.id === id);
    if (idx === -1) return null;

    const current = db.tasks[idx];
    const toggled = {
        ...current,
        completed_at: current.completed_at ? null : nowIso(),
        updated_at: nowIso(),
    };

    db.tasks[idx] = toggled;
    await writeDb(db);
    return toggled;
}
