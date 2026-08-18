/* ==========================================================================
   DOSSIER — gemeinsames Navigations-Skript
   Baut die Seitenleiste aus einer zentralen Datenquelle, damit alle
   Unterseiten dieselbe Struktur zeigen, ohne HTML zu duplizieren.
   ========================================================================== */

const AKTEN = [
  { code: "00", label: "Start", href: "index.html" },
  { code: "GEO", label: "Geografie", href: "geografie.html" },
  { code: "GES", label: "Geschichte", href: "geschichte.html" },
  { code: "WIP", label: "Wirtschaft &amp; Politik", href: "wirtschaft-politik.html" },
  { code: "SUG", label: "Sucht &amp; Gesundheit", href: "sucht-gesundheit.html" },
  { code: "BIO", label: "Biologie", href: "biologie.html" },
  { code: "CHE", label: "Chemie", href: "chemie.html" },
  { code: "INF", label: "Informatik &amp; Karte", href: "informatik.html" },
  { code: "ERF", label: "Erfahrungsberichte", href: "erfahrungsberichte.html" },
];

function aktuelleSeite() {
  const path = window.location.pathname.split("/").pop();
  return path === "" ? "index.html" : path;
}

function baueNavigation() {
  const railTarget = document.getElementById("rail-nav");
  if (!railTarget) return;
  const current = aktuelleSeite();

  const items = AKTEN.map((a) => {
    const isCurrent = a.href === current;
    return `<li><a href="${a.href}" ${isCurrent ? 'aria-current="page"' : ""}>
      <span class="code">${a.code}</span><span class="label">${a.label}</span>
    </a></li>`;
  }).join("");

  railTarget.innerHTML = `<ul>${items}</ul>`;
}

function baueMobileTopbar() {
  const body = document.body;
  const rail = document.querySelector(".rail");
  if (!rail) return;

  const topbar = document.createElement("div");
  topbar.className = "topbar";
  topbar.innerHTML = `
    <span class="brand">Akte&nbsp;Tabak</span>
    <button type="button" id="rail-toggle" aria-expanded="false" aria-controls="hauptnavigation">
      Fächer &#9776;
    </button>
  `;
  body.insertBefore(topbar, body.firstChild);

  const scrim = document.createElement("div");
  scrim.className = "rail-scrim";
  body.appendChild(scrim);

  const toggle = document.getElementById("rail-toggle");
  const close = () => {
    rail.classList.remove("open");
    scrim.classList.remove("show");
    toggle.setAttribute("aria-expanded", "false");
  };
  const open = () => {
    rail.classList.add("open");
    scrim.classList.add("show");
    toggle.setAttribute("aria-expanded", "true");
  };
  toggle.addEventListener("click", () => {
    rail.classList.contains("open") ? close() : open();
  });
  scrim.addEventListener("click", close);
  rail.querySelectorAll("a").forEach((a) => a.addEventListener("click", close));
}

document.addEventListener("DOMContentLoaded", () => {
  baueNavigation();
  baueMobileTopbar();
});
