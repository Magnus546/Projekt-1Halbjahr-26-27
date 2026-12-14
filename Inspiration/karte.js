/* ==========================================================================
   KARTE.JS — Umkreissuche "Beratung & Entzug in der Nähe"
   Datenschutz-Prinzip: Es passiert NICHTS automatisch. Standort wird nur
   abgefragt, wenn die Person aktiv auf den Button klickt (Opt-in), nichts
   wird auf einem eigenen Server gespeichert oder geloggt — die Anfrage geht
   direkt vom Browser an den öffentlichen OpenStreetMap-Dienst (Nominatim).
   ========================================================================== */

(function () {
  const container = document.getElementById("karte");
  if (!container) return; // Modul nur auf der Informatik-Seite aktiv

  const statusEl = document.getElementById("karte-status");
  const listEl = document.getElementById("karte-ergebnisse");
  const suchfeld = document.getElementById("karte-suchfeld");
  const ortenBtn = document.getElementById("karte-orten");
  const suchenBtn = document.getElementById("karte-suchen");

  const karte = L.map(container, { scrollWheelZoom: false }).setView([51.05, 10.2], 5.5); // Mitte Deutschland als neutraler Start

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 18,
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>-Mitwirkende',
  }).addTo(karte);

  let markerGruppe = L.layerGroup().addTo(karte);

  function setStatus(text) {
    if (statusEl) statusEl.textContent = text;
  }

  function markerSetzen(punkte, zentrum) {
    markerGruppe.clearLayers();
    listEl.innerHTML = "";

    if (zentrum) {
      L.circleMarker(zentrum, {
        radius: 7,
        color: "#8C3126",
        fillColor: "#8C3126",
        fillOpacity: 0.9,
      })
        .addTo(markerGruppe)
        .bindPopup("Ausgangspunkt der Suche");
    }

    if (!punkte.length) {
      listEl.innerHTML = '<li><span class="rname">Keine Einträge gefunden.</span><span class="rmeta">Versuche einen anderen Ort oder Suchbegriff, z. B. "Suchtberatung" + Stadtname.</span></li>';
      return;
    }

    const bounds = zentrum ? [zentrum] : [];
    punkte.forEach((p) => {
      const marker = L.marker([p.lat, p.lon]).addTo(markerGruppe);
      marker.bindPopup(`<strong>${p.name}</strong><br>${p.adresse || ""}`);
      bounds.push([p.lat, p.lon]);

      const li = document.createElement("li");
      li.innerHTML = `<span class="rname">${p.name}</span><span class="rmeta">${p.adresse || "Adresse nicht angegeben"}</span>`;
      listEl.appendChild(li);
    });

    if (bounds.length > 1) {
      karte.fitBounds(bounds, { padding: [30, 30], maxZoom: 13 });
    } else if (bounds.length === 1) {
      karte.setView(bounds[0], 12);
    }
  }

  async function nominatimSuche(query, viewbox) {
    const params = new URLSearchParams({
      q: query,
      format: "jsonv2",
      limit: "10",
      addressdetails: "1",
    });
    if (viewbox) {
      params.set("viewbox", viewbox);
      params.set("bounded", "0");
    }
    const url = `https://nominatim.openstreetmap.org/search?${params.toString()}`;
    const res = await fetch(url, {
      headers: { Accept: "application/json" },
    });
    if (!res.ok) throw new Error("Anfrage an OpenStreetMap fehlgeschlagen");
    return res.json();
  }

  function ergebnisseUmwandeln(rohdaten) {
    return rohdaten.map((r) => ({
      name: r.display_name.split(",")[0],
      adresse: r.display_name,
      lat: parseFloat(r.lat),
      lon: parseFloat(r.lon),
    }));
  }

  async function sucheAmOrt(ortText, zentrum) {
    setStatus("Suche läuft …");
    try {
      const viewbox = zentrum
        ? `${zentrum[1] - 0.6},${zentrum[0] + 0.6},${zentrum[1] + 0.6},${zentrum[0] - 0.6}`
        : null;
      const query = ortText ? `Suchtberatung ${ortText}` : "Suchtberatung Entzugsklinik";
      const rohdaten = await nominatimSuche(query, viewbox);
      const punkte = ergebnisseUmwandeln(rohdaten);
      markerSetzen(punkte, zentrum);
      setStatus(
        punkte.length
          ? `${punkte.length} Einträge über OpenStreetMap gefunden. Bitte Angaben (Adresse, Öffnungszeiten) vor Ort/telefonisch prüfen.`
          : "Keine Treffer. Andere Stadt oder Region versuchen."
      );
    } catch (err) {
      setStatus("Die Suche ist fehlgeschlagen — evtl. keine Internetverbindung zu OpenStreetMap.");
    }
  }

  ortenBtn.addEventListener("click", () => {
    if (!("geolocation" in navigator)) {
      setStatus("Standortabfrage wird von diesem Browser nicht unterstützt.");
      return;
    }
    setStatus("Standort wird nur nach deiner Bestätigung im Browser abgefragt …");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const zentrum = [pos.coords.latitude, pos.coords.longitude];
        karte.setView(zentrum, 11);
        sucheAmOrt("", zentrum);
      },
      () => {
        setStatus("Standort wurde nicht freigegeben. Du kannst stattdessen einen Ort eingeben.");
      },
      { enableHighAccuracy: false, timeout: 8000 }
    );
  });

  suchenBtn.addEventListener("click", () => {
    const wert = suchfeld.value.trim();
    if (!wert) {
      setStatus("Bitte einen Ort oder eine Region eingeben.");
      return;
    }
    sucheAmOrt(wert, null);
  });

  suchfeld.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      suchenBtn.click();
    }
  });

  setStatus("Bereit. Ort eingeben oder Standort freigeben, um Beratungsstellen in der Nähe zu suchen.");
})();
