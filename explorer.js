(() => {
  const BASE = "site 1/explorer/";
  const IDLE_MS = 90000;
  const TOUR_MS = 10000;
  const NS = "http://www.w3.org/2000/svg";

  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];

  const el = {
    app: $("#app"),
    toolbar: $("#site-toolbar"),
    tabs: $$("[data-xtab]"),
    tabRegion: $("#xtab-region"),
    tabTour: $("#xtab-tour"),
    kioskBtn: $("#site-kiosk"),
    plotView: $("#xview-plot"),
    regionView: $("#xview-region"),
    tourView: $("#xview-tour"),
    detail: $("#site-detail"),
    rimg: $("#rimg"),
    rpins: $("#rpins"),
    rinfo: $("#rinfo"),
    tourScreen: $("#tour-screen"),
    tourCap: $("#tour-cap"),
    tourCount: $("#tour-count"),
    tourPlay: $("#tour-play"),
    tourPrev: $("#tour-prev"),
    tourNext: $("#tour-next"),
    attract: $("#attract"),
  };

  let manifest = null;
  let loadPromise = null;
  let enabled = false;
  let fullExplorer = false;
  let tabName = "plot";
  let regionMode = "marks";
  let kiosk = false;
  let idleTimer = null;
  let tourAt = 0;
  let tourTimer = null;
  let frames = [];
  let tourReady = false;
  let wired = false;
  let artCache = {};

  function asset(rel) {
    if (!rel) return "";
    if (/^(data:|https?:|blob:)/i.test(rel)) return rel;
    return BASE + rel.replace(/^\.\//, "");
  }

  function press(list, btn) {
    list.forEach((b) => b.setAttribute("aria-pressed", b === btn ? "true" : "false"));
  }

  function row(k, v, wait) {
    return `<dt>${k}</dt><dd${wait ? ' class="wait"' : ""}>${v}</dd>`;
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function svgEl(tag, attrs) {
    const node = document.createElementNS(NS, tag);
    for (const k in attrs) node.setAttribute(k, attrs[k]);
    return node;
  }

  async function ensureManifest() {
    if (manifest) return manifest;
    if (loadPromise) return loadPromise;
    loadPromise = fetch(asset("manifest.json"))
      .then((r) => {
        if (!r.ok) throw new Error(`manifest ${r.status}`);
        return r.json();
      })
      .then((data) => {
        manifest = data;
        return data;
      })
      .catch((err) => {
        console.warn("SiteExplorer: failed to load manifest", err);
        loadPromise = null;
        return null;
      });
    return loadPromise;
  }

  async function artHtml(key) {
    if (!key || !manifest?.art?.[key]) return "";
    const rel = manifest.art[key];
    if (artCache[key]) return artCache[key];
    const url = asset(rel);
    try {
      const res = await fetch(url);
      if (res.ok) {
        const text = await res.text();
        if (text.includes("<svg")) {
          artCache[key] = `<div class="art">${text}</div>`;
          return artCache[key];
        }
      }
    } catch (_) {
      /* fall through to img */
    }
    artCache[key] = `<div class="art"><img src="${escapeHtml(url)}" alt=""></div>`;
    return artCache[key];
  }

  function closeUpUrl(key) {
    if (!fullExplorer || !manifest?.close?.[key]) return null;
    return asset(manifest.close[key]);
  }

  function getPlotMeta(plotNo) {
    if (!fullExplorer || !manifest) return null;
    const k = String(plotNo);
    return manifest.plots?.[k] || null;
  }

  function getParcel(key) {
    if (!fullExplorer || !manifest) return null;
    return manifest.parcels?.[key] || null;
  }

  function parcelKeyFromFeature(feature) {
    if (!fullExplorer || !feature) return null;
    const p = feature.properties || {};
    const cat = p.category;
    if (cat === "amenity") return "amen";
    if (cat === "open_space") return "open";
    const name = String(p.name || p.description || "").toLowerCase();
    if (name.includes("gat") && name.includes("46")) return "g46";
    if (name.includes("gat") && name.includes("118")) return "g118";
    if (name.includes("6/6") || name.includes("g.no. 6")) return "g6";
    return null;
  }

  function setViewsHidden(hidden) {
    if (el.plotView) el.plotView.hidden = hidden;
    if (el.regionView) el.regionView.hidden = hidden || !fullExplorer;
    if (el.tourView) el.tourView.hidden = hidden || !fullExplorer;
  }

  function applyTabChrome() {
    if (!el.app) return;
    el.app.classList.remove("xtab-plot", "xtab-region", "xtab-tour");
    if (!enabled) return;
    el.app.classList.add(`xtab-${tabName}`);
    const activeBtn = $(`[data-xtab="${tabName}"]`);
    if (activeBtn) press(el.tabs, activeBtn);
  }

  function setTab(name) {
    if (!enabled) return;
    if (!fullExplorer && name !== "plot") name = "plot";
    tabName = name;
    applyTabChrome();
    playing(name === "tour");
    if (name === "tour") frame(0);
    try {
      history.replaceState(null, "", name === "plot" ? location.pathname + location.search : `#${name}`);
    } catch (_) {
      /* ignore */
    }
  }

  async function place(i) {
    if (!manifest) return;
    const list = manifest.places?.[regionMode] || [];
    const v = list[i];
    if (!v || !el.rinfo) return;
    $$("#rpins .pin").forEach((g, j) => g.classList.toggle("sel", i === j));
    const art = await artHtml(v.k);
    el.rinfo.innerHTML = `
      <div class="site-pinfo">
        <h2>${escapeHtml(v.t)}</h2>
        ${art}
        <dl>
          ${row("Type", escapeHtml(v.type))}
          ${
            v.km
              ? row("Distance from site", `${escapeHtml(v.km)} km`)
              : row("Distance from site", "not on your map", true)
          }
        </dl>
        <p class="note">${
          v.k && manifest.art?.[v.k]
            ? "The drawing is an illustration, not the actual place. "
            : ""
        }Position and distance are as shown on your location map. Road or straight-line distance is to be confirmed.</p>
      </div>`;
  }

  function regionMap(mode) {
    if (!manifest || !el.rimg || !el.rpins) return;
    regionMode = mode;
    const imgRel = manifest.img?.[mode];
    if (imgRel) el.rimg.setAttribute("href", asset(imgRel));
    el.rpins.textContent = "";
    const list = manifest.places?.[mode] || [];
    list.forEach((v, i) => {
      const g = svgEl("g", {
        class: "pin",
        tabindex: "0",
        role: "button",
        "aria-label": v.t,
      });
      g.appendChild(svgEl("circle", { cx: v.x, cy: v.y, r: 40 }));
      g.addEventListener("click", () => place(i));
      g.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          place(i);
        }
      });
      el.rpins.appendChild(g);
    });
    place(0);
  }

  function ensureTourFrames() {
    if (tourReady || !manifest || !el.tourScreen || !el.tourCap) return;
    const tour = manifest.tour || [];
    frames = tour.map((f) => {
      const img = new Image();
      img.src = asset(manifest.img?.[f[0]]);
      img.alt = f[1] || "";
      el.tourScreen.insertBefore(img, el.tourCap);
      return img;
    });
    tourReady = true;
  }

  function frame(n) {
    if (!frames.length) return;
    tourAt = (n + frames.length) % frames.length;
    frames.forEach((f, i) => f.classList.toggle("on", i === tourAt));
    if (el.tourCap) el.tourCap.textContent = (manifest.tour[tourAt] && manifest.tour[tourAt][1]) || "";
    if (el.tourCount) {
      el.tourCount.textContent = `Scene ${tourAt + 1} of ${frames.length}`;
    }
  }

  function playing(on) {
    clearInterval(tourTimer);
    tourTimer = null;
    if (on) tourTimer = setInterval(() => frame(tourAt + 1), TOUR_MS);
    if (el.tourPlay) {
      el.tourPlay.textContent = on ? "Pause" : "Play";
      el.tourPlay.setAttribute("aria-pressed", on ? "true" : "false");
    }
  }

  function wake() {
    clearTimeout(idleTimer);
    idleTimer = null;
    if (!kiosk || !enabled) return;
    idleTimer = setTimeout(() => {
      playing(false);
      if (el.attract) el.attract.classList.add("on");
    }, IDLE_MS);
  }

  function dismissAttract() {
    if (el.attract) el.attract.classList.remove("on");
    setTab("plot");
    if (typeof window.__map3d?.showPlot === "function") {
      const plots = window.__map3d?.state?.sitePlotIndex || [];
      const prefer = plots.includes("28")
        ? "28"
        : plots.includes("6")
          ? "6"
          : plots[0];
      if (prefer) window.__map3d.showPlot(prefer, { fly: false });
    }
    wake();
  }

  function setKiosk(on) {
    kiosk = !!on;
    if (el.kioskBtn) el.kioskBtn.setAttribute("aria-pressed", kiosk ? "true" : "false");
    try {
      const root = document.documentElement;
      if (kiosk) {
        const r = root.requestFullscreen?.();
        r && r.catch(() => {});
      } else if (document.fullscreenElement) {
        const r = document.exitFullscreen?.();
        r && r.catch(() => {});
      }
    } catch (_) {
      /* ignore */
    }
    if (kiosk && el.attract) el.attract.classList.add("on");
    else if (!kiosk && el.attract) el.attract.classList.remove("on");
    wake();
  }

  function syncExplorerTabs() {
    const showExtra = enabled && fullExplorer;
    if (el.tabRegion) el.tabRegion.hidden = !showExtra;
    if (el.tabTour) el.tabTour.hidden = !showExtra;
    // Kiosk works for both sites
    if (el.kioskBtn) el.kioskBtn.hidden = !enabled;
  }

  function setAttractCopy(title) {
    if (!el.attract) return;
    const h2 = el.attract.querySelector("h2");
    if (h2) h2.textContent = title || "Subhadra Estates";
  }

  async function setEnabled(on, opts = {}) {
    enabled = !!on;
    fullExplorer = !!(on && opts.fullExplorer);
    syncExplorerTabs();
    setViewsHidden(!on);

    if (!on) {
      tabName = "plot";
      applyTabChrome();
      playing(false);
      setKiosk(false);
      clearTimeout(idleTimer);
      if (el.attract) el.attract.classList.remove("on");
      try {
        if (location.hash) history.replaceState(null, "", location.pathname + location.search);
      } catch (_) {
        /* ignore */
      }
      return;
    }

    setAttractCopy(opts.title || "Subhadra Estates");

    if (fullExplorer) {
      await ensureManifest();
      if (manifest) {
        ensureTourFrames();
        regionMap("marks");
        frame(0);
        if (el.attract && manifest.img?.hero) {
          el.attract.style.backgroundImage = `url(${asset(manifest.img.hero)})`;
        }
        const marksBtn = $('[data-rmap="marks"]');
        const distBtn = $('[data-rmap="dist"]');
        if (marksBtn && distBtn) press([marksBtn, distBtn], marksBtn);
      }
    } else if (el.attract) {
      el.attract.style.backgroundImage = "";
      el.attract.style.backgroundColor = "#1a2a32";
    }

    const start = (location.hash || "").slice(1);
    if (fullExplorer && (start === "region" || start === "tour")) {
      setTab(start);
    } else {
      setTab("plot");
    }
  }

  function wire() {
    if (wired) return;
    wired = true;

    el.tabs.forEach((btn) => {
      btn.addEventListener("click", () => setTab(btn.getAttribute("data-xtab")));
    });

    $$("[data-rmap]").forEach((btn) => {
      btn.addEventListener("click", () => {
        press($$("[data-rmap]"), btn);
        regionMap(btn.getAttribute("data-rmap"));
      });
    });

    if (el.tourPlay) {
      el.tourPlay.addEventListener("click", () => playing(!tourTimer));
    }
    if (el.tourPrev) el.tourPrev.addEventListener("click", () => frame(tourAt - 1));
    if (el.tourNext) el.tourNext.addEventListener("click", () => frame(tourAt + 1));

    if (el.kioskBtn) {
      el.kioskBtn.addEventListener("click", () => setKiosk(!kiosk));
    }

    if (el.attract) {
      el.attract.addEventListener("click", dismissAttract);
      el.attract.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          dismissAttract();
        }
      });
    }

    ["pointerdown", "keydown"].forEach((t) => {
      window.addEventListener(t, wake, { passive: true });
    });

    document.addEventListener("fullscreenchange", () => {
      if (!document.fullscreenElement && kiosk) {
        kiosk = false;
        if (el.kioskBtn) el.kioskBtn.setAttribute("aria-pressed", "false");
        if (el.attract) el.attract.classList.remove("on");
        clearTimeout(idleTimer);
      }
    });
  }

  function init() {
    wire();
    ensureManifest();
  }

  window.SiteExplorer = {
    init,
    setEnabled,
    setTab,
    closeUpUrl,
    getPlotMeta,
    getParcel,
    parcelKeyFromFeature,
    wake,
    ensureManifest,
  };
})();
