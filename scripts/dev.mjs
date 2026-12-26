import { spawn } from "node:child_process";

const apiPort = process.env.API_PORT ?? "8080";
const webPort = process.env.PORT ?? "5173";

const api = spawn(
  "pnpm",
  ["--filter", "@workspace/api-server", "run", "dev"],
  {
    stdio: "inherit",
    env: { ...process.env, PORT: apiPort, NODE_ENV: "development" },
  },
);

const web = spawn(
  "pnpm",
  ["--filter", "@workspace/pony-riding", "run", "dev"],
  {
    stdio: "inherit",
    env: {
      ...process.env,
      PORT: webPort,
      API_PROXY_TARGET: `http://127.0.0.1:${apiPort}`,
    },
  },
);

function shutdown() {
  api.kill("SIGTERM");
  web.kill("SIGTERM");
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

api.on("exit", (code) => {
  web.kill("SIGTERM");
  process.exit(code ?? 0);
});
web.on("exit", (code) => {
  api.kill("SIGTERM");
  process.exit(code ?? 0);
});
