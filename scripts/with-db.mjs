import fs from "node:fs";
import path from "node:path";
import net from "node:net";
import { spawn } from "node:child_process";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";

function loadEnv() {
  const envPath = path.resolve(process.cwd(), ".env");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIndex = line.indexOf("=");
    if (eqIndex === -1) continue;
    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

function isPortOpen(host, port, timeoutMs = 600) {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    let done = false;
    const finish = (result) => {
      if (done) return;
      done = true;
      socket.destroy();
      resolve(result);
    };
    socket.setTimeout(timeoutMs);
    socket.once("connect", () => finish(true));
    socket.once("timeout", () => finish(false));
    socket.once("error", () => finish(false));
    socket.connect(port, host);
  });
}

async function main() {
  loadEnv();
  const args = process.argv.slice(2);
  if (args.length === 0) {
    console.error("Usage: node scripts/with-db.mjs <command> [...args]");
    process.exit(1);
  }

  const dbUrl =
    process.env.DATABASE_URL ||
    "postgresql://postgres:postgres@127.0.0.1:5432/postgres?sslmode=disable";
  const parsed = new URL(dbUrl);
  const host = parsed.hostname || "127.0.0.1";
  const port = parsed.port ? parseInt(parsed.port, 10) : 5432;
  const isLocal = host === "127.0.0.1" || host === "localhost";

  let server = null;
  let db = null;

  const alreadyRunning = await isPortOpen(host, port);

  if (!alreadyRunning && isLocal) {
    const dataDir = path.resolve(process.cwd(), "prisma", "pgdata");
    fs.mkdirSync(dataDir, { recursive: true });
    db = new PGlite(dataDir);
    await db.waitReady;
    server = new PGLiteSocketServer({
      db,
      host: "127.0.0.1",
      port,
      maxConnections: 20,
    });
    await server.start();
    console.log(`[db] Local PostgreSQL (PGlite) ready on 127.0.0.1:${port}`);
  } else {
    console.log(`[db] Using PostgreSQL at ${host}:${port}`);
  }

  const command = args.join(" ");
  const child = spawn(command, {
    stdio: "inherit",
    shell: true,
    env: {
      ...process.env,
      DATABASE_URL: dbUrl,
    },
  });

  const cleanup = async (code = 0) => {
    if (server) {
      await server.stop().catch(() => {});
    }
    if (db) {
      await db.close().catch(() => {});
    }
    process.exit(code);
  };

  process.on("SIGINT", () => {
    child.kill("SIGINT");
  });
  process.on("SIGTERM", () => {
    child.kill("SIGTERM");
  });

  child.on("close", (code) => {
    cleanup(code ?? 0);
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
