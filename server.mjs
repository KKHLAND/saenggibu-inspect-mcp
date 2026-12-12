// 로컬 Streamable HTTP MCP 서버 (http://localhost:3333/api/mcp)
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { handleMcpHttp } from "./src/mcp-server.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3333);
const INDEX = path.join(here, "public/index.html");

const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");
  if (url.pathname === "/api/mcp" || url.pathname === "/mcp") {
    return handleMcpHttp(req, res);
  }
  if (url.pathname === "/" || url.pathname === "/index.html") {
    fs.readFile(INDEX, (err, data) => {
      if (err) { res.writeHead(404); return res.end("not found"); }
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-cache" });
      res.end(data);
    });
    return;
  }
  res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("not found");
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`saenggibu-inspect-mcp HTTP server → http://localhost:${PORT}/api/mcp`);
});
