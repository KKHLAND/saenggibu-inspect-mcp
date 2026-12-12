// saenggibu-inspect-mcp 통합 테스트 (stdio 프로세스 + Streamable HTTP 엔드포인트)
import assert from "node:assert/strict";
import http from "node:http";
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { handleMcpHttp, LATEST_PROTOCOL_VERSION } from "../src/mcp-server.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");

async function testStdio() {
  const child = spawn(process.execPath, [path.join(root, "bin/stdio.mjs")], {
    stdio: ["pipe", "pipe", "pipe"],
  });

  let stderr = "";
  child.stderr.on("data", (d) => { stderr += d.toString("utf8"); });

  const responses = [];
  let buf = "";
  const waiters = [];
  child.stdout.on("data", (chunk) => {
    buf += chunk.toString("utf8");
    let idx;
    while ((idx = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, idx).trim();
      buf = buf.slice(idx + 1);
      if (!line) continue;
      const msg = JSON.parse(line);
      if (waiters.length) waiters.shift()(msg);
      else responses.push(msg);
    }
  });

  const nextResponse = () =>
    responses.length
      ? Promise.resolve(responses.shift())
      : new Promise((resolve, reject) => {
          const timer = setTimeout(() => reject(new Error(`stdio timeout (stderr: ${stderr})`)), 5000);
          waiters.push((m) => { clearTimeout(timer); resolve(m); });
        });

  const send = (obj) => child.stdin.write(JSON.stringify(obj) + "\n");

  send({
    jsonrpc: "2.0",
    id: 1,
    method: "initialize",
    params: { protocolVersion: LATEST_PROTOCOL_VERSION, capabilities: {}, clientInfo: { name: "test", version: "1.0" } },
  });
  const initRes = await nextResponse();
  assert.equal(initRes.result.serverInfo.name, "saenggibu-inspect-mcp");

  send({ jsonrpc: "2.0", method: "notifications/initialized" });

  send({ jsonrpc: "2.0", id: 2, method: "tools/list" });
  const toolsRes = await nextResponse();
  assert.equal(toolsRes.result.tools.length, 5);

  send({
    jsonrpc: "2.0",
    id: 3,
    method: "tools/call",
    params: {
      name: "inspect_saenggibu_text",
      arguments: {
        area: "세부능력및특기사항",
        subject: "통합과학",
        text: "과제형 수행평가로 R&E 보고서를 작성하고 ISBN을 등록함. YouTube와 Instagram을 활용함. 연락처 010-1234-5678.",
      },
    },
  });
  const inspectRes = await nextResponse();
  const cats = new Set(inspectRes.result.structuredContent.items.map((x) => x.category));
  assert.ok(cats.has("과제형 수행평가"));
  assert.ok(cats.has("소논문·연구보고서"));
  assert.ok(cats.has("논문·출판"));
  assert.ok(cats.has("상호·서비스명"));
  assert.ok(!inspectRes.result.content[0].text.includes("010-1234-5678"));

  send({
    jsonrpc: "2.0",
    id: 4,
    method: "tools/call",
    params: {
      name: "check_blind_violations",
      arguments: {
        area: "자율활동",
        text: "OO고 축제와 본교의 교훈인 '성실'을 실천하며 과학고 기자재로 남양주시 소재 하천을 조사하고 경기도교육청 주최 행사 및 OO대학교 특강에 참여함.",
      },
    },
  });
  const blindRes = await nextResponse();
  const blindCats = new Set(blindRes.result.structuredContent.items.map((x) => x.category));
  assert.ok(blindCats.has("학교명"));
  assert.ok(blindCats.has("고교 블라인드(교훈·상징)"));
  assert.ok(blindCats.has("고교 블라인드(학교 유형)"));
  assert.ok(blindCats.has("고교 블라인드(지역·지자체)"));
  assert.ok(blindCats.has("대학명"));

  send({
    jsonrpc: "2.0",
    id: 5,
    method: "tools/call",
    params: {
      name: "check_english_abbreviations",
      arguments: { text: "AI, DNA, LED, GPS, MRI, CEO, SNS, PPT, 10cm, 5m, 2kg 및 YouTube, CRISPR을 비교함." },
    },
  });
  const enRes = await nextResponse();
  const okSet = new Set(enRes.result.structuredContent.allowed.map((x) => x.token));
  for (const t of ["AI", "DNA", "LED", "GPS", "MRI", "CEO", "SNS", "PPT", "cm", "m", "kg"]) {
    assert.ok(okSet.has(t), `expected ${t} allowed`);
  }
  assert.ok(enRes.result.structuredContent.prohibited.some((x) => x.token === "YouTube"));
  assert.ok(enRes.result.structuredContent.caution.some((x) => x.token === "CRISPR"));

  send({
    jsonrpc: "2.0",
    id: 6,
    method: "tools/call",
    params: { name: "get_prohibited_rules", arguments: { topic: "blind_rules", query: "경기도교육청" } },
  });
  const rulesRes = await nextResponse();
  assert.ok(rulesRes.result.content[0].text.includes("경기도교육청"));

  send({
    jsonrpc: "2.0",
    id: 7,
    method: "tools/call",
    params: { name: "check_neis_bytes", arguments: { area: "행동특성및종합의견", text: "가".repeat(301) } },
  });
  const bytesRes = await nextResponse();
  assert.equal(bytesRes.result.structuredContent.exceeded, true);

  send({ jsonrpc: "2.0", id: 8, method: "resources/read", params: { uri: "saenggibu://rules/2026-guide" } });
  const rRead = await nextResponse();
  assert.ok(rRead.result.contents[0].text.includes("2026학년도"));

  send({ jsonrpc: "2.0", id: 9, method: "prompts/get", params: { name: "inspect_saenggibu_deep", arguments: { text: "OO고 탐구함." } } });
  const pGet = await nextResponse();
  assert.ok(pGet.result.messages[0].content.text.includes("OO고"));

  child.stdin.end();
  await new Promise((resolve) => child.on("close", resolve));
  assert.equal(stderr, "");
}

async function testHttp() {
  const server = http.createServer((req, res) => handleMcpHttp(req, res));
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}/api/mcp`;

  try {
    const opt = await fetch(baseUrl, { method: "OPTIONS" });
    assert.equal(opt.status, 204);

    const get = await fetch(baseUrl, { method: "GET" });
    assert.equal(get.status, 405);

    const call = await fetch(baseUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "tools/call",
        params: { name: "check_blind_violations", arguments: { text: "기숙사 생활을 하며 남양주시 소재 하천을 탐구함." } },
      }),
    });
    assert.equal(call.status, 200);
    const json = await call.json();
    assert.equal(json.result.structuredContent.summary.위반, 2);
  } finally {
    server.close();
  }
}

await testStdio();
await testHttp();
console.log("saenggibu-inspect-mcp test: PASS");
