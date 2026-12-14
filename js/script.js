/* ==========================================================================
   AKTE RAUSCHMITTEL — Top-Nav + Experimente
   Baut die obere Navigation aus einer zentralen Datenquelle.
   ========================================================================== */

const NAV_GROUPS = [
  {
    label: "Drogen",
    items: [
      { code: "D1", label: "Übersicht", href: "drogen.html" },
      { code: "D2", label: "Tabak", href: "droge-tabak.html" },
      { code: "D3", label: "Alkohol", href: "droge-alkohol.html" },
      { code: "D4", label: "Cannabis", href: "droge-cannabis.html" },
      { code: "D5", label: "Koffein", href: "droge-koffein.html" },
      { code: "D6", label: "Medikamente", href: "droge-medikamente.html" },
    ]
  },
  {
    label: "Service",
    items: [
      { code: "S1", label: "Anlaufstellen", href: "anlaufstellen.html" },
      { code: "S2", label: "Experimente", href: "experimente.html" },
      { code: "S3", label: "Impressum", href: "impressum.html" },
    ]
  }
];

function aktuelleSeite() {
  const path = window.location.pathname.split("/").pop();
  return path === "" ? "index.html" : path;
}

function baueTopNav() {
  const header = document.querySelector(".top-nav");
  if (!header) return;
  const current = aktuelleSeite();

  const groupsHtml = NAV_GROUPS.map((group, idx) => {
    const itemsHtml = group.items.map((item) => {
      const isCurrent = item.href === current;
      return `<a href="${item.href}" ${isCurrent ? 'aria-current="page"' : ""}>
        <span class="code">${item.code}</span>
        <span class="label">${item.label}</span>
      </a>`;
    }).join("");

    const sep = idx < NAV_GROUPS.length - 1 ? '<span class="nav-sep" aria-hidden="true"></span>' : '';
    return `<div class="nav-group">
      <span class="nav-group-label">${group.label}</span>
      ${itemsHtml}
    </div>${sep}`;
  }).join("");

  header.innerHTML = `
    <a href="index.html" class="brand" aria-label="Startseite">
      <span class="stamp-mini">Informationsportal</span>
      <span class="brand-title">Akte Rauschmittel</span>
    </a>
    <button type="button" class="menu-toggle" aria-expanded="false" aria-controls="main-nav">
      Menü &#9776;
    </button>
    <nav id="main-nav" class="main-nav" aria-label="Hauptnavigation">
      ${groupsHtml}
    </nav>
  `;

  /* Mobile Toggle */
  const toggle = header.querySelector('.menu-toggle');
  const nav = header.querySelector('.main-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(isOpen));
    });
    // Link-Klick schließt Menü (mobile)
    nav.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        if (nav.classList.contains('open')) {
          nav.classList.remove('open');
          toggle.setAttribute('aria-expanded', 'false');
        }
      });
    });
  }
}

document.addEventListener("DOMContentLoaded", baueTopNav);