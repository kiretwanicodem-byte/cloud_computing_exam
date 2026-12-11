const test = require("node:test");
const assert = require("node:assert/strict");
const { createService } = require("../backend/service.js");

function cmds() {
  return {
    ScanCommand: class ScanCommand { constructor(input) { this.input = input; } },
    PutCommand: class PutCommand { constructor(input) { this.input = input; } }
  };
}

function fakeDb() {
  const data = { bulletins: [], requests: [] };
  return {
    data,
    async send(cmd) {
      const k = cmd.input.TableName.includes("requests") ? "requests" : "bulletins";
      if (cmd.constructor.name === "ScanCommand") return { Items: data[k] };
      if (cmd.constructor.name === "PutCommand") {
        data[k].push(cmd.input.Item);
        return {};
      }
      throw new Error("Unknown command");
    }
  };
}

test("GET /v1/ping returns healthy", async () => {
  const fn = createService({ docClient: fakeDb(), commands: cmds() });
  const res = await fn({ requestContext: { http: { method: "GET" } }, rawPath: "/v1/ping" });
  assert.equal(res.statusCode, 200);
  assert.equal(JSON.parse(res.body).status, "healthy");
});

test("GET /v1/bulletins seeds initial bulletins when empty", async () => {
  const db = fakeDb();
  const fn = createService({ docClient: db, commands: cmds() });
  const res = await fn({ requestContext: { http: { method: "GET" } }, rawPath: "/v1/bulletins" });
  assert.equal(res.statusCode, 200);
  assert.equal(JSON.parse(res.body).items.length, 4);
  assert.equal(db.data.bulletins.length, 4);
});

test("POST /v1/bulletins validates and stores bulletin", async () => {
  const db = fakeDb();
  const fn = createService({ docClient: db, commands: cmds() });
  const bad = await fn({
    requestContext: { http: { method: "POST" } },
    rawPath: "/v1/bulletins",
    body: JSON.stringify({ subject: "Hi", content: "Short" })
  });
  assert.equal(bad.statusCode, 400);

  const ok = await fn({
    requestContext: { http: { method: "POST" } },
    rawPath: "/v1/bulletins",
    body: JSON.stringify({
      subject: "Q1 Outreach Planning",
      topic: "outreach",
      content: "Partner centres will coordinate regional literacy camps."
    })
  });
  assert.equal(ok.statusCode, 201);
  assert.equal(db.data.bulletins.length, 1);
});

test("POST /v1/requests validates and stores helpdesk request", async () => {
  const db = fakeDb();
  const fn = createService({ docClient: db, commands: cmds() });
  const ok = await fn({
    requestContext: { http: { method: "POST" } },
    rawPath: "/v1/requests",
    body: JSON.stringify({
      sender: "Kiretwa Nicodem",
      email: "nicodem@example.org",
      category: "education",
      details: "Requesting access to the facilitator outreach toolkit."
    })
  });
  assert.equal(ok.statusCode, 201);
  assert.equal(db.data.requests.length, 1);
});
