const crypto = require("node:crypto");

const SEED_BULLETINS = [
  {
    bulletinId: "blt-1",
    subject: "December Digital Outreach Literacy Camp",
    topic: "outreach",
    postedOn: "2026-12-09",
    content: "Volunteers will host community workshops on cloud tools, email hygiene, and open educational resources."
  },
  {
    bulletinId: "blt-2",
    subject: "Annual Network Compliance & Data Policy",
    topic: "compliance",
    postedOn: "2026-12-06",
    content: "All partner learning centres must review the 2026 member privacy and asset stewardship charter."
  },
  {
    bulletinId: "blt-3",
    subject: "Curriculum Toolkit v2026.4 Released",
    topic: "education",
    postedOn: "2026-12-10",
    content: "Updated facilitator guides and lab worksheets are now available in the Resource Catalog."
  },
  {
    bulletinId: "blt-4",
    subject: "Lakeside Serverless Platform Live on AWS",
    topic: "outreach",
    postedOn: "2026-12-11",
    content: "Automated CI/CD via GitHub Actions OIDC now deploys Lakeside Network updates to Amazon S3 and DynamoDB."
  }
];

function jsonOut(statusCode, data) {
  return {
    statusCode,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    },
    body: JSON.stringify(data)
  };
}

function resolveDb(deps) {
  if (deps.docClient) return deps.docClient;
  const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
  const { DynamoDBDocumentClient } = require("@aws-sdk/lib-dynamodb");
  return DynamoDBDocumentClient.from(new DynamoDBClient({ region: process.env.AWS_REGION || "eu-north-1" }));
}

function createService(deps = {}) {
  const bulletinsTable = deps.bulletinsTable || process.env.BULLETINS_TABLE || "lakeside-bulletins";
  const requestsTable = deps.requestsTable || process.env.REQUESTS_TABLE || "lakeside-requests";

  return async function handler(event) {
    const method = (event.requestContext?.http?.method || event.httpMethod || "GET").toUpperCase();
    const route = event.rawPath || event.path || "/";

    if (method === "OPTIONS") return jsonOut(204, {});

    const db = resolveDb(deps);
    const { ScanCommand, PutCommand } = deps.commands || require("@aws-sdk/lib-dynamodb");

    try {
      if (method === "GET" && route === "/v1/ping") {
        return jsonOut(200, { status: "healthy", network: "lakeside-net", ts: new Date().toISOString() });
      }

      if (method === "GET" && route === "/v1/bulletins") {
        const res = await db.send(new ScanCommand({ TableName: bulletinsTable }));
        let items = res.Items || [];
        if (items.length === 0) {
          for (const seed of SEED_BULLETINS) {
            await db.send(new PutCommand({ TableName: bulletinsTable, Item: seed }));
          }
          items = [...SEED_BULLETINS];
        }
        items.sort((a, b) => String(b.postedOn).localeCompare(String(a.postedOn)));
        return jsonOut(200, { items });
      }

      if (method === "POST" && route === "/v1/bulletins") {
        const body = JSON.parse(event.body || "{}");
        const subject = String(body.subject || "").trim();
        const topic = String(body.topic || "education").trim().toLowerCase();
        const content = String(body.content || "").trim();

        if (subject.length < 4 || content.length < 10) {
          return jsonOut(400, { error: "Subject (4+ chars) and content (10+ chars) required." });
        }
        if (!["education", "outreach", "compliance"].includes(topic)) {
          return jsonOut(400, { error: "Invalid topic." });
        }

        const item = {
          bulletinId: `blt-${crypto.randomUUID().slice(0, 8)}`,
          subject,
          topic,
          content,
          postedOn: new Date().toISOString().slice(0, 10),
          createdAt: new Date().toISOString()
        };
        await db.send(new PutCommand({ TableName: bulletinsTable, Item: item }));
        return jsonOut(201, { item });
      }

      if (method === "GET" && route === "/v1/requests") {
        const res = await db.send(new ScanCommand({ TableName: requestsTable }));
        const items = (res.Items || []).sort((a, b) =>
          String(b.createdAt || "").localeCompare(String(a.createdAt || ""))
        );
        return jsonOut(200, { items: items.slice(0, 10) });
      }

      if (method === "POST" && route === "/v1/requests") {
        const body = JSON.parse(event.body || "{}");
        const sender = String(body.sender || "").trim();
        const email = String(body.email || "").trim();
        const category = String(body.category || "education").trim();
        const details = String(body.details || "").trim();

        if (sender.length < 2) return jsonOut(400, { error: "Name must be 2+ chars." });
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return jsonOut(400, { error: "Invalid email." });
        if (details.length < 10) return jsonOut(400, { error: "Details must be 10+ chars." });

        const item = {
          requestId: `req-${crypto.randomUUID().slice(0, 8)}`,
          sender,
          email,
          category,
          details,
          createdDate: new Date().toISOString().slice(0, 10),
          createdAt: new Date().toISOString()
        };
        await db.send(new PutCommand({ TableName: requestsTable, Item: item }));
        return jsonOut(201, { item });
      }

      return jsonOut(404, { error: "Route not found" });
    } catch (err) {
      return jsonOut(500, { error: err.message || "Internal error" });
    }
  };
}

exports.createService = createService;
exports.handler = createService();
