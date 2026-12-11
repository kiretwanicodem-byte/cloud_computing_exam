const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const {
  DEFAULT_BULLETINS,
  CATALOG_ITEMS,
  queryBulletins,
  queryCatalog,
  validateHelpdeskRequest
} = require("../app/network.js");

const APP_DIR = path.join(__dirname, "..", "app");

test("queryBulletins filters by topic and search term", () => {
  assert.equal(queryBulletins(DEFAULT_BULLETINS, "all", "").length, DEFAULT_BULLETINS.length);
  const compliance = queryBulletins(DEFAULT_BULLETINS, "compliance", "");
  assert.equal(compliance.length, 1);
  const searched = queryBulletins(DEFAULT_BULLETINS, "all", "Curriculum");
  assert.equal(searched[0].bulletinId, "blt-3");
});

test("queryCatalog filters by kind and search term", () => {
  assert.equal(queryCatalog(CATALOG_ITEMS, "toolkit", "").length, 2);
  const res = queryCatalog(CATALOG_ITEMS, "all", "Safeguarding");
  assert.equal(res.length, 1);
});

test("validateHelpdeskRequest checks sender, email, and details", () => {
  assert.equal(
    validateHelpdeskRequest({
      sender: "Kiretwa Nicodem",
      email: "nicodem@example.org",
      details: "Requesting facilitator toolkit access."
    }).valid,
    true
  );
  assert.equal(validateHelpdeskRequest({ sender: "K", email: "nicodem@example.org", details: "Valid text here" }).valid, false);
  assert.equal(validateHelpdeskRequest({ sender: "Kiretwa", email: "invalid", details: "Valid text here" }).valid, false);
  assert.equal(validateHelpdeskRequest({ sender: "Kiretwa", email: "nicodem@example.org", details: "short" }).valid, false);
});

test("manifest.json and all HTML pages are valid", () => {
  const m = JSON.parse(fs.readFileSync(path.join(APP_DIR, "manifest.json"), "utf8"));
  assert.ok(m.version && m.build);
  for (const file of ["index.html", "bulletins.html", "catalog.html", "network.html", "helpdesk.html", "notfound.html"]) {
    const html = fs.readFileSync(path.join(APP_DIR, file), "utf8");
    assert.ok(html.includes("Lakeside"), `Missing Lakeside branding in ${file}`);
  }
});
