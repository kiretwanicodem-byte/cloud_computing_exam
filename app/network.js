const DEFAULT_BULLETINS = [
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

const CATALOG_ITEMS = [
  {
    itemId: "cat-1",
    name: "Facilitator Outreach Toolkit (2026)",
    kind: "toolkit",
    size: "PDF • 1.8 MB",
    notes: "Workshop slides, attendance sheets, and offline lab exercises for community facilitators."
  },
  {
    itemId: "cat-2",
    name: "Member Safeguarding & Data Policy",
    kind: "policy",
    size: "PDF • 540 KB",
    notes: "Mandatory governance standards for handling community member data across partner hubs."
  },
  {
    itemId: "cat-3",
    name: "2026 Regional Reach & Impact Report",
    kind: "report",
    size: "PDF • 2.1 MB",
    notes: "Annual metrics covering training completions, hub uptime, and partner engagement."
  },
  {
    itemId: "cat-4",
    name: "Cloud Deployment & CI/CD Runbook",
    kind: "toolkit",
    size: "MD • 65 KB",
    notes: "Technical handbook for contributors submitting pull requests to the Lakeside Network portal."
  }
];

function queryBulletins(items, topic = "all", term = "") {
  const t = String(topic || "all").toLowerCase().trim();
  const q = String(term || "").toLowerCase().trim();
  return items.filter((b) => {
    const okTopic = t === "all" || String(b.topic).toLowerCase() === t;
    const okTerm =
      !q ||
      String(b.subject).toLowerCase().includes(q) ||
      String(b.content).toLowerCase().includes(q);
    return okTopic && okTerm;
  });
}

function queryCatalog(items, kind = "all", term = "") {
  const k = String(kind || "all").toLowerCase().trim();
  const q = String(term || "").toLowerCase().trim();
  return items.filter((c) => {
    const okKind = k === "all" || String(c.kind).toLowerCase() === k;
    const okTerm =
      !q ||
      String(c.name).toLowerCase().includes(q) ||
      String(c.notes).toLowerCase().includes(q);
    return okKind && okTerm;
  });
}

function validateHelpdeskRequest({ sender, email, details }) {
  const s = String(sender || "").trim();
  const e = String(email || "").trim();
  const d = String(details || "").trim();
  if (s.length < 2) return { valid: false, message: "Enter your full name (2+ characters)." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) return { valid: false, message: "Enter a valid email address." };
  if (d.length < 10) return { valid: false, message: "Provide at least 10 characters of details." };
  return { valid: true, message: null };
}

function safe(v) {
  return String(v)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function getEndpoint() {
  if (typeof window !== "undefined" && window.LAKESIDE_CFG && window.LAKESIDE_CFG.apiEndpoint) {
    return String(window.LAKESIDE_CFG.apiEndpoint).replace(/\/$/, "");
  }
  return "";
}

async function fetchApi(path, opts = {}) {
  const base = getEndpoint();
  if (!base || typeof fetch !== "function") return null;
  const res = await fetch(`${base}${path}`, {
    headers: { "Content-Type": "application/json", ...(opts.headers || {}) },
    ...opts
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

function startNetworkApp() {
  if (typeof document === "undefined") return;

  const burger = document.getElementById("burger-btn");
  const navList = document.getElementById("nav-list");
  if (burger && navList) {
    burger.addEventListener("click", () => {
      const open = navList.classList.toggle("open");
      burger.setAttribute("aria-expanded", String(open));
    });
  }

  let bulletins = [...DEFAULT_BULLETINS];

  function drawHome() {
    const homeCards = document.getElementById("home-bulletins");
    if (homeCards) {
      homeCards.innerHTML = bulletins
        .slice(0, 3)
        .map(
          (b) => `
          <article class="tile">
            <div class="tile-top"><span class="chip">${safe(b.topic)}</span><span>${safe(b.postedOn)}</span></div>
            <h3>${safe(b.subject)}</h3>
            <p>${safe(b.content)}</p>
          </article>`
        )
        .join("");
    }
    const cB = document.getElementById("cnt-bulletins");
    const cC = document.getElementById("cnt-catalog");
    if (cB) cB.textContent = String(bulletins.length);
    if (cC) cC.textContent = String(CATALOG_ITEMS.length);
  }

  let activeTopic = "all";
  const bGrid = document.getElementById("bulletins-grid");
  const bEmpty = document.getElementById("bulletins-empty");
  const bSearch = document.getElementById("bulletin-search");

  function drawBulletins() {
    if (!bGrid) return;
    const rows = queryBulletins(bulletins, activeTopic, bSearch ? bSearch.value : "");
    if (rows.length === 0) {
      bGrid.innerHTML = "";
      if (bEmpty) bEmpty.hidden = false;
      return;
    }
    if (bEmpty) bEmpty.hidden = true;
    bGrid.innerHTML = rows
      .map(
        (b) => `
        <article class="tile">
          <div class="tile-top"><span class="chip">${safe(b.topic)}</span><span>${safe(b.postedOn)}</span></div>
          <h3>${safe(b.subject)}</h3>
          <p>${safe(b.content)}</p>
        </article>`
      )
      .join("");
  }

  document.querySelectorAll("[data-topic]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-topic]").forEach((x) => x.classList.remove("active"));
      btn.classList.add("active");
      activeTopic = btn.getAttribute("data-topic") || "all";
      drawBulletins();
    });
  });

  if (bSearch) bSearch.addEventListener("input", drawBulletins);

  const bForm = document.getElementById("bulletin-form");
  const bMsg = document.getElementById("bulletin-msg");
  if (bForm && bMsg) {
    bForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const subject = document.getElementById("b-subject").value.trim();
      const topic = document.getElementById("b-topic").value;
      const content = document.getElementById("b-content").value.trim();

      bMsg.classList.remove("ok", "bad");
      if (subject.length < 4 || content.length < 10) {
        bMsg.textContent = "Subject (4+ chars) and content (10+ chars) required.";
        bMsg.classList.add("bad");
        return;
      }
      try {
        const res = await fetchApi("/v1/bulletins", {
          method: "POST",
          body: JSON.stringify({ subject, topic, content })
        });
        const item = res?.item || {
          bulletinId: `loc-${Date.now()}`,
          subject,
          topic,
          content,
          postedOn: new Date().toISOString().slice(0, 10)
        };
        bulletins.unshift(item);
        bMsg.textContent = res?.item ? "Bulletin saved to DynamoDB." : "Bulletin added locally.";
        bMsg.classList.add("ok");
        bForm.reset();
        drawBulletins();
        drawHome();
      } catch (err) {
        bMsg.textContent = err.message;
        bMsg.classList.add("bad");
      }
    });
  }

  let activeKind = "all";
  let pickedItem = null;
  const cGrid = document.getElementById("catalog-grid");
  const cSearch = document.getElementById("catalog-search");
  const modalBg = document.getElementById("item-modal");
  const dlBtn = document.getElementById("item-download");

  function drawCatalog() {
    if (!cGrid) return;
    const rows = queryCatalog(CATALOG_ITEMS, activeKind, cSearch ? cSearch.value : "");
    cGrid.innerHTML = rows
      .map(
        (c) => `
        <article class="tile">
          <div class="tile-top"><span class="chip">${safe(c.kind)}</span><span>${safe(c.size)}</span></div>
          <h3>${safe(c.name)}</h3>
          <p>${safe(c.notes)}</p>
          <button type="button" class="btn btn-light" data-item-id="${safe(c.itemId)}">Preview Resource</button>
        </article>`
      )
      .join("");
  }

  document.querySelectorAll("[data-kind]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-kind]").forEach((x) => x.classList.remove("active"));
      btn.classList.add("active");
      activeKind = btn.getAttribute("data-kind") || "all";
      drawCatalog();
    });
  });

  if (cSearch) cSearch.addEventListener("input", drawCatalog);

  if (cGrid && modalBg) {
    cGrid.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-item-id]");
      if (!btn) return;
      const item = CATALOG_ITEMS.find((x) => x.itemId === btn.getAttribute("data-item-id"));
      if (!item) return;
      pickedItem = item;
      document.getElementById("m-kind").textContent = item.kind;
      document.getElementById("m-name").textContent = item.name;
      document.getElementById("m-notes").textContent = item.notes;
      document.getElementById("m-size").textContent = `Format: ${item.size}`;
      modalBg.hidden = false;
    });
    modalBg.querySelectorAll("[data-close-m]").forEach((el) => {
      el.addEventListener("click", () => { modalBg.hidden = true; });
    });
    if (dlBtn) {
      dlBtn.addEventListener("click", () => {
        if (!pickedItem) return;
        const blob = new Blob([`${pickedItem.name}\n${pickedItem.size}\n\n${pickedItem.notes}\n`], {
          type: "text/plain;charset=utf-8"
        });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `${pickedItem.itemId}.txt`;
        document.body.appendChild(a);
        a.click();
        a.remove();
      });
    }
  }

  const hForm = document.getElementById("helpdesk-form");
  const hMsg = document.getElementById("helpdesk-msg");
  const hList = document.getElementById("request-log");

  function drawRequests(items) {
    if (!hList || !Array.isArray(items)) return;
    hList.innerHTML = items
      .slice(0, 6)
      .map((r) => `<li><strong>${safe(r.category)}</strong> — ${safe(r.sender)} (${safe(r.createdDate)})</li>`)
      .join("");
  }

  if (hForm && hMsg) {
    hForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const sender = document.getElementById("h-name").value;
      const email = document.getElementById("h-email").value;
      const category = document.getElementById("h-cat").value;
      const details = document.getElementById("h-details").value;
      const check = validateHelpdeskRequest({ sender, email, details });

      hMsg.classList.remove("ok", "bad");
      if (!check.valid) {
        hMsg.textContent = check.message;
        hMsg.classList.add("bad");
        return;
      }
      try {
        const res = await fetchApi("/v1/requests", {
          method: "POST",
          body: JSON.stringify({ sender, email, category, details })
        });
        hMsg.textContent = res?.item ? "Request saved to DynamoDB." : "Request recorded locally.";
        hMsg.classList.add("ok");
        hForm.reset();
        const latest = await fetchApi("/v1/requests");
        if (latest?.items) drawRequests(latest.items);
      } catch (err) {
        hMsg.textContent = err.message;
        hMsg.classList.add("bad");
      }
    });
  }

  fetchApi("/v1/bulletins")
    .then((d) => {
      if (d?.items?.length) {
        bulletins = d.items;
        drawHome();
        drawBulletins();
      }
    })
    .catch(() => {});

  if (hList) {
    fetchApi("/v1/requests")
      .then((d) => { if (d?.items) drawRequests(d.items); })
      .catch(() => {});
  }

  if (typeof fetch === "function") {
    fetch("manifest.json", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((m) => {
        if (!m) return;
        const v1 = document.getElementById("net-ver");
        const b1 = document.getElementById("net-build");
        const v2 = document.getElementById("foot-ver");
        const b2 = document.getElementById("foot-build");
        if (v1) v1.textContent = `v${m.version}`;
        if (b1) b1.textContent = m.build;
        if (v2) v2.textContent = `v${m.version}`;
        if (b2) b2.textContent = m.build;
      })
      .catch(() => {});
  }

  drawHome();
  drawBulletins();
  drawCatalog();
}

if (typeof document !== "undefined") {
  document.addEventListener("DOMContentLoaded", startNetworkApp);
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    DEFAULT_BULLETINS,
    CATALOG_ITEMS,
    queryBulletins,
    queryCatalog,
    validateHelpdeskRequest
  };
}
