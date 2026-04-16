import fs from "fs";
import path from "path";

const dataDir = path.join(process.cwd(), "data");

function ensureDataDir() {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
}

function filePath(name: string) {
  ensureDataDir();
  return path.join(dataDir, name);
}

export function loadJsonFile<T>(name: string, fallback: T): T {
  const full = filePath(name);
  if (!fs.existsSync(full)) return fallback;
  try {
    const text = fs.readFileSync(full, "utf-8");
    return JSON.parse(text) as T;
  } catch {
    return fallback;
  }
}

export function saveJsonFile(name: string, data: unknown) {
  const full = filePath(name);
  const tmp = `${full}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), "utf-8");
  fs.renameSync(tmp, full);
}
