const GITHUB_URL = "https://github.com/LM4GR/lm4gr.github.io";
const CONTENT = "content/";
// Organisers shown on the home page, in this order.
// Set showEmail: true to display the email icon for that person.
const ORGANISERS = [
  { id: "nathan", showEmail: true },
  { id: "maayan", showEmail: false },
  { id: "rafael", showEmail: false },
  { id: "felipe", showEmail: false },
];
// Add new tabs here.
const TABS = [
  { label: "Home", href: "index.html" },
  { label: "Call for Papers", href: "call-for-papers.html" },
];

const GH_ICON = `<svg viewBox="0 0 16 16" width="24" height="24" aria-hidden="true"><path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg>`;

const MAIL_ICON = `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z"/></svg>`;

function buildHeader() {
  const page = location.pathname.split("/").pop() || "index.html";
  const links = TABS.map(t =>
    `<a href="${t.href}" class="${t.href === page ? "active" : ""}">${t.label}</a>`).join("");
  document.body.insertAdjacentHTML("afterbegin",
    `<header class="site-header"><div class="bar">
       <a class="brand" href="index.html">LM4GR <span>2027</span></a>
       <nav>${links}</nav>
       <a class="gh" href="${GITHUB_URL}" target="_blank" rel="noopener" aria-label="LM4GR on GitHub" title="GitHub">${GH_ICON}</a>
     </div></header>`);
}

async function fetchText(path) {
  const r = await fetch(path);
  if (!r.ok) throw new Error(`${path}: ${r.status}`);
  return r.text();
}

async function renderMarkdown(file, target) {
  try {
    target.innerHTML = marked.parse(await fetchText(CONTENT + file));
    target.querySelectorAll("a[href^='http']").forEach(a => { a.target = "_blank"; a.rel = "noopener"; });
  } catch (e) {
    target.textContent = "Could not load content. Serve this site over HTTP (see README).";
    console.error(e);
  }
}

function parseBio(md) {
  const [head, ...rest] = md.split(/^## Short bio\s*$/m);
  const items = [...head.matchAll(/^\*\s+(.*)$/gm)].map(m => m[1].trim());
  const o = { name: items[0], role: items[1], affiliation: items.slice(2, -2).join(", "), bio: (rest.join("") || "").trim() };
  for (const i of items) {
    if (i.startsWith("url:")) o.url = i.slice(4).trim();
    if (i.startsWith("email:")) o.email = i.slice(6).trim();
  }
  return o;
}

async function renderOrganisers(target) {
  const cards = await Promise.all(ORGANISERS.map(async ({ id, showEmail }) => {
    const o = parseBio(await fetchText(`${CONTENT}organisers/${id}/bio.md`));
    return `<article class="person">
      <img src="${CONTENT}organisers/${id}/photo.jpg" alt="${o.name}">
      <div><h3>${o.name}</h3>
      <p class="role">${o.role}, ${o.affiliation}</p>
      <p class="links">${o.url ? `<a href="${o.url}" target="_blank" rel="noopener">Homepage</a>` : ""}${showEmail && o.email ? `<a class="icon" href="mailto:${o.email}" aria-label="Email ${o.name}" title="${o.email}">${MAIL_ICON}</a>` : ""}</p>
      <div class="bio">${marked.parse(o.bio)}</div></div></article>`;
  }));
  target.innerHTML = cards.join("");
  target.querySelectorAll(".bio a").forEach(a => { a.target = "_blank"; a.rel = "noopener"; });
}

buildHeader();
