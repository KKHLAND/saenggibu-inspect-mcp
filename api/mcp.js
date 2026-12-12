// Vercel 서버리스 함수: /api/mcp (Streamable HTTP MCP 엔드포인트)
import { handleMcpHttp } from "../src/mcp-server.mjs";

export default function handler(req, res) {
  return handleMcpHttp(req, res);
}
