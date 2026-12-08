(() => {
  const STYLE_URL = "https://tiles.openfreemap.org/styles/liberty";
  const TERRAIN_SOURCE = "terrain-dem";
  const SATELLITE_SOURCE = "esri-satellite";
  const SATELLITE_LAYER = "esri-satellite-layer";
  const LULC_SOURCE = "esri-lulc";
  const LULC_LAYER = "esri-lulc-layer";
  const PLOTS_SOURCE = "bhilmal-plots";
  const PLOTS_LINE_SOURCE = "bhilmal-plots-lines";
  const PLOTS_FILL = "bhilmal-plots-fill";
  const PLOTS_LINE_CASING = "bhilmal-plots-line-casing";
  const PLOTS_LINE = "bhilmal-plots-line";
  const BUILDINGS_LAYER = "custom-3d-buildings";
  const BUILDINGS_GLASS_LAYER = "custom-3d-buildings-glass";
  // Load the village KML directly when Plots is turned on
  const PLOTS_KML_URL = "Bhilmal_full_village_plots_owners.kml";
  // White boundaries (matches KML) + dark casing so they read on light/sat basemaps
  const PLOTS_COLOR = "#ffffff";
  const PLOTS_CASING = "#0b3d4a";
  const PLOTS_FILL_COLOR = "#26c6da";

  const LULC_MOSAIC = encodeURIComponent(
    JSON.stringify({
      mosaicMethod: "esriMosaicAttribute",
      where: "Year=2023",
    })
  );
  const LULC_RENDER = encodeURIComponent(
    JSON.stringify({
      rasterFunction: "Cartographic Renderer for Visualization and Analysis",
    })
  );
  const LULC_TILE_URL =
    "https://ic.imagery1.arcgis.com/arcgis/rest/services/Sentinel2_10m_LandCover/ImageServer/exportImage" +
    `?bbox={bbox-epsg-3857}&bboxSR=3857&imageSR=3857&size=256,256&format=png32&transparent=true&f=image` +
    `&mosaicRule=${LULC_MOSAIC}&renderingRule=${LULC_RENDER}`;

  const FACADE_PALETTE = [
    "#c9b8a4",
    "#b79f8c",
    "#d6c5b2",
    "#a88f7c",
    "#cfc0ae",
    "#b5a08d",
    "#dbc8b8",
    "#9d8876",
    "#c4a994",
    "#d9cbb8",
    "#b8a38f",
    "#cab9a6",
  ];

  // Subhadra AOI from "Subhadra  1.kml" (lng, lat)
  const AOI_RING = [
    [73.54480609523283, 19.90610401392804],
    [73.54480481151755, 19.90612332131144],
    [73.54480627412543, 19.9062558255013],
    [73.54488338789007, 19.90644700436534],
    [73.5449170857769, 19.90658462944507],
    [73.54512554599434, 19.90662473620144],
    [73.54564016763246, 19.90649197003793],
    [73.54581612082434, 19.90647146855394],
    [73.54590915086422, 19.90659172730411],
    [73.54600077957764, 19.90672759822925],
    [73.54600734920557, 19.90674210255362],
    [73.54601650692625, 19.90675373971544],
    [73.54602089167871, 19.90677630071804],
    [73.54603247279277, 19.90686328221747],
    [73.54590036262405, 19.90700941110292],
    [73.54576234002856, 19.90721564065284],
    [73.54558808415757, 19.9077482793136],
    [73.54559371921772, 19.90790078216062],
    [73.54578897007872, 19.90787672692973],
    [73.54582386391812, 19.90787235498147],
    [73.54604208857083, 19.90795961886635],
    [73.54608010317715, 19.90796309578686],
    [73.54612528592352, 19.90805493119266],
    [73.54613021095466, 19.9080764624177],
    [73.54612502930922, 19.90809099042728],
    [73.54613089445253, 19.90825769039968],
    [73.5461314381095, 19.90826427848173],
    [73.54609276154295, 19.90842549941644],
    [73.54608983707138, 19.90842980421874],
    [73.54608170871992, 19.90844926764263],
    [73.54598945487113, 19.90859295216823],
    [73.5459772129871, 19.90861102493405],
    [73.54581433283718, 19.90877865424065],
    [73.54551707859346, 19.9088085583986],
    [73.5454989835729, 19.90880228505404],
    [73.54534673675728, 19.90872988009249],
    [73.54505712470367, 19.90901126933491],
    [73.54504234870693, 19.90903056093748],
    [73.54337912352679, 19.90884521212183],
    [73.54305730423351, 19.90781114893931],
    [73.54324061757154, 19.90749323635234],
    [73.54362589003455, 19.90715535520079],
    [73.54449615839883, 19.90635566563959],
    [73.54480609523283, 19.90610401392804],
  ];

  const AOI_BOUNDS = AOI_RING.reduce(
    (b, [lng, lat]) => [
      Math.min(b[0], lng),
      Math.min(b[1], lat),
      Math.max(b[2], lng),
      Math.max(b[3], lat),
    ],
    [Infinity, Infinity, -Infinity, -Infinity]
  );

  const DEFAULT_CENTER = [
    (AOI_BOUNDS[0] + AOI_BOUNDS[2]) / 2,
    (AOI_BOUNDS[1] + AOI_BOUNDS[3]) / 2,
  ];
  const DEFAULT_ZOOM_2D = 17;
  const VIEW_3D = {
    pitch: 59,
    bearing: -19,
  };
  const AOI_FIT_PADDING = { top: 72, bottom: 120, left: 48, right: 48 };

  const state = {
    mode: "2d",
    terrainOn: true,
    satelliteOn: false,
    lulcOn: false,
    plotsOn: false,
    plotsBounds: null,
    plotsLoading: false,
    plotsLoaded: false,
    firstOverlayId: null,
    satelliteBeforeId: null,
    buildingSourceId: null,
    buildingSourceLayer: "building",
    saved2dCamera: null,
    buildingsReady: false,
    satFadeRaf: 0,
    satOpacity: 0,
    lulcFadeRaf: 0,
    lulcOpacity: 0,
  };

  const el = {
    map: document.getElementById("map"),
    btnBack: document.getElementById("btn-back"),
    btnEnter: document.getElementById("btn-enter-3d"),
    panel: document.getElementById("panel"),
    chkTerrain: document.getElementById("chk-terrain"),
    chkSatellite: document.getElementById("chk-satellite"),
    chkLulc: document.getElementById("chk-lulc"),
    chkPlots: document.getElementById("chk-plots"),
    plotsStatus: document.getElementById("plots-status"),
    lulcLegend: document.getElementById("lulc-legend"),
    buildingsStatus: document.getElementById("buildings-status"),
    buildingsSpinner: document.getElementById("buildings-spinner"),
  };

  const map = new maplibregl.Map({
    container: el.map,
    style: STYLE_URL,
    center: DEFAULT_CENTER,
    zoom: DEFAULT_ZOOM_2D,
    pitch: 0,
    bearing: 0,
    maxPitch: 85,
    attributionControl: false,
    hash: false,
  });

  map.addControl(
    new maplibregl.NavigationControl({ visualizePitch: true }),
    "top-right"
  );

  map.addControl(
    new maplibregl.AttributionControl({
      compact: true,
      customAttribution: [
        '<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OSM</a>',
        '<a href="https://openfreemap.org" target="_blank" rel="noopener">© OpenFreeMap</a>',
        "Terrain: AWS Terrain Tiles",
        "Satellite: Esri",
        "LULC: Esri / Impact Observatory / Microsoft",
        "Buildings: OSM / OpenFreeMap",
      ].join(" · "),
    }),
    "bottom-right"
  );

  function facadeColorExpression() {
    // Stable palette pick from building id / osm_id hash approximated via match buckets.
    // MapLibre can't run arbitrary JS hash in expressions, so use a modulo on
    // coalesce(id, osm_id, render_height) when numeric, else cycle by height.
    return [
      "match",
      [
        "%",
        [
          "to-number",
          [
            "coalesce",
            ["get", "osm_id"],
            ["get", "id"],
            ["get", "render_height"],
            ["get", "height"],
            0,
          ],
        ],
        FACADE_PALETTE.length,
      ],
      ...FACADE_PALETTE.flatMap((color, i) => [i, color]),
      FACADE_PALETTE[0],
    ];
  }

  function heightExpression() {
    return [
      "case",
      ["has", "render_height"],
      ["to-number", ["get", "render_height"]],
      ["has", "height"],
      ["to-number", ["get", "height"]],
      ["has", "levels"],
      ["*", ["to-number", ["get", "levels"]], 3],
      ["has", "num_floors"],
      ["*", ["to-number", ["get", "num_floors"]], 3],
      4,
    ];
  }

  function minHeightExpression() {
    return [
      "case",
      ["has", "render_min_height"],
      ["to-number", ["get", "render_min_height"]],
      ["has", "min_height"],
      ["to-number", ["get", "min_height"]],
      ["has", "min_floor"],
      ["*", ["to-number", ["get", "min_floor"]], 3],
      0,
    ];
  }

  function findLayerAnchors() {
    const layers = map.getStyle()?.layers || [];
    let firstSymbol = null;
    let firstLine = null;
    let firstRoad = null;

    for (const layer of layers) {
      const id = layer.id.toLowerCase();

      if (
        !firstRoad &&
        (id.includes("tunnel") ||
          id.includes("bridge") ||
          id.includes("road") ||
          id.includes("highway") ||
          id.includes("street") ||
          id.includes("path") ||
          id.includes("rail") ||
          id.includes("transit") ||
          id.includes("aeroway"))
      ) {
        firstRoad = layer.id;
      }

      if (!firstSymbol && layer.type === "symbol") firstSymbol = layer.id;
      if (!firstLine && layer.type === "line") firstLine = layer.id;
    }

    // Buildings / labels anchor: under symbols
    state.firstOverlayId = firstSymbol || firstLine || firstRoad;
    // Satellite covers land fills underneath; roads stay above
    state.satelliteBeforeId = firstRoad || firstSymbol || firstLine;
  }

  function hideBasemapBuildings() {
    const layers = map.getStyle()?.layers || [];
    for (const layer of layers) {
      const id = layer.id.toLowerCase();
      const sourceLayer = (layer["source-layer"] || "").toLowerCase();
      const isBuilding =
        sourceLayer === "building" ||
        id.includes("building") ||
        id.includes("housenumber");

      if (!isBuilding) continue;

      // Keep labels that are not building fills; hide fill / extrusion that z-fight.
      if (layer.type === "fill" || layer.type === "fill-extrusion") {
        try {
          map.setLayoutProperty(layer.id, "visibility", "none");
        } catch (_) {
          /* ignore */
        }
      }
    }
  }

  function detectBuildingSource() {
    const style = map.getStyle();
    if (!style) return;

    // Prefer a vector source that actually has a building source-layer in use.
    for (const layer of style.layers || []) {
      if ((layer["source-layer"] || "").toLowerCase() === "building") {
        state.buildingSourceId = layer.source;
        state.buildingSourceLayer = layer["source-layer"];
        return;
      }
    }

    // Fallback: first vector source
    for (const [id, src] of Object.entries(style.sources || {})) {
      if (src.type === "vector") {
        state.buildingSourceId = id;
        state.buildingSourceLayer = "building";
        return;
      }
    }
  }

  function setMapAtmosphere() {
    try {
      map.setLight({
        anchor: "viewport",
        color: "#ffffff",
        intensity: 0.35,
        position: [1.15, 210, 30],
      });
    } catch (_) {
      /* older builds */
    }

    try {
      if (map.getLayer("sky")) {
        map.removeLayer("sky");
      }
      map.addLayer({
        id: "sky",
        type: "sky",
        paint: {
          "sky-type": "atmosphere",
          "sky-atmosphere-color": "#7eb6e8",
          "sky-atmosphere-sun": [0.0, 75.0],
          "sky-atmosphere-sun-intensity": 8,
          "sky-opacity": 0.85,
        },
      });
    } catch (_) {
      // Sky not supported — ignore
    }
  }

  function ensureTerrainSource() {
    if (map.getSource(TERRAIN_SOURCE)) return;
    map.addSource(TERRAIN_SOURCE, {
      type: "raster-dem",
      tiles: [
        "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png",
      ],
      encoding: "terrarium",
      tileSize: 256,
      maxzoom: 15,
    });
  }

  function fitToAoi(options = {}) {
    map.fitBounds(
      [
        [AOI_BOUNDS[0], AOI_BOUNDS[1]],
        [AOI_BOUNDS[2], AOI_BOUNDS[3]],
      ],
      {
        padding: AOI_FIT_PADDING,
        duration: options.duration ?? 0,
        pitch: options.pitch ?? map.getPitch(),
        bearing: options.bearing ?? map.getBearing(),
        essential: true,
        maxZoom: options.maxZoom ?? 18.5,
      }
    );
  }

  function addAoiLayers() {
    if (map.getSource("aoi-subhadra")) return;

    map.addSource("aoi-subhadra", {
      type: "geojson",
      data: {
        type: "Feature",
        properties: { name: "Subhadra" },
        geometry: {
          type: "Polygon",
          coordinates: [AOI_RING],
        },
      },
    });

    map.addLayer({
      id: "aoi-subhadra-fill",
      type: "fill",
      source: "aoi-subhadra",
      paint: {
        "fill-color": "#2ec4d6",
        "fill-opacity": 0.08,
      },
    });

    map.addLayer({
      id: "aoi-subhadra-outline",
      type: "line",
      source: "aoi-subhadra",
      paint: {
        "line-color": "#2ec4d6",
        "line-width": 2,
        "line-opacity": 0.9,
      },
    });
  }

  function setPlotsStatus(text) {
    if (el.plotsStatus) el.plotsStatus.textContent = text;
  }

  function applyPlots() {
    const vis = state.plotsOn ? "visible" : "none";
    for (const id of [PLOTS_FILL, PLOTS_LINE_CASING, PLOTS_LINE]) {
      if (map.getLayer(id)) map.setLayoutProperty(id, "visibility", vis);
    }
  }

  function bringPlotsToFront() {
    for (const id of [PLOTS_FILL, PLOTS_LINE_CASING, PLOTS_LINE]) {
      if (!map.getLayer(id)) continue;
      try {
        map.moveLayer(id);
      } catch (_) {
        /* ignore */
      }
    }
  }

  function polygonsToLineCollection(fc) {
    const features = [];
    for (const f of fc.features || []) {
      const geom = f.geometry;
      if (!geom) continue;

      const rings = [];
      if (geom.type === "Polygon") {
        rings.push(...geom.coordinates);
      } else if (geom.type === "MultiPolygon") {
        for (const poly of geom.coordinates) rings.push(...poly);
      }

      for (const ring of rings) {
        if (!ring || ring.length < 2) continue;
        features.push({
          type: "Feature",
          properties: f.properties || {},
          geometry: { type: "LineString", coordinates: ring },
        });
      }
    }
    return { type: "FeatureCollection", features };
  }

  function computePlotsBounds(fc) {
    let minLng = Infinity;
    let minLat = Infinity;
    let maxLng = -Infinity;
    let maxLat = -Infinity;

    const walk = (coords) => {
      if (!Array.isArray(coords) || !coords.length) return;
      if (typeof coords[0] === "number") {
        minLng = Math.min(minLng, coords[0]);
        minLat = Math.min(minLat, coords[1]);
        maxLng = Math.max(maxLng, coords[0]);
        maxLat = Math.max(maxLat, coords[1]);
        return;
      }
      for (const c of coords) walk(c);
    };

    for (const f of fc.features || []) walk(f.geometry?.coordinates);
    if (!Number.isFinite(minLng)) return null;
    return [
      [minLng, minLat],
      [maxLng, maxLat],
    ];
  }

  function enrichPlotProperties(fc) {
    for (const f of fc.features || []) {
      const p = f.properties || (f.properties = {});
      // togeojson puts ExtendedData / description into properties
      if (!p.plotNo && p.name) {
        const m = String(p.name).match(/Plot\s+(\d+)/i);
        if (m) p.plotNo = m[1];
      }
      if (!p.owner && p.name && String(p.name).includes("—")) {
        p.owner = String(p.name).split("—").slice(1).join("—").trim();
      }
      if (!p.surveyNo) p.surveyNo = p.plotNo || "";
    }
    return fc;
  }

  function parseKmlToGeoJson(kmlText) {
    const dom = new DOMParser().parseFromString(kmlText, "text/xml");
    const parseErr = dom.querySelector("parsererror");
    if (parseErr) throw new Error("Invalid KML XML");

    // Prefer @tmcw/togeojson when available
    const api = window.toGeoJSON || window.togeojson || window.ToGeoJSON;
    if (api && typeof api.kml === "function") {
      return enrichPlotProperties(api.kml(dom));
    }

    // Fallback: lightweight placemark parser
    const placemarks = [...dom.getElementsByTagName("Placemark")];
    const features = [];
    for (const pm of placemarks) {
      const name = pm.getElementsByTagName("name")[0]?.textContent?.trim() || "";
      const plotNo =
        [...pm.getElementsByTagName("Data")]
          .find((d) => d.getAttribute("name") === "plotNo")
          ?.getElementsByTagName("value")[0]?.textContent || "";
      const coordNodes = pm.getElementsByTagName("coordinates");
      if (!coordNodes.length) continue;

      // First <coordinates> in outer boundary
      const outerText = coordNodes[0].textContent.trim();
      const outer = outerText
        .split(/\s+/)
        .filter(Boolean)
        .map((pair) => {
          const [lng, lat] = pair.split(",").map(Number);
          return [lng, lat];
        })
        .filter((c) => Number.isFinite(c[0]) && Number.isFinite(c[1]));
      if (outer.length < 3) continue;

      const inners = [];
      const polys = pm.getElementsByTagName("Polygon");
      if (polys[0]) {
        const innersNodes = polys[0].getElementsByTagName("innerBoundaryIs");
        for (const ib of innersNodes) {
          const c = ib.getElementsByTagName("coordinates")[0]?.textContent || "";
          const ring = c
            .trim()
            .split(/\s+/)
            .filter(Boolean)
            .map((pair) => {
              const [lng, lat] = pair.split(",").map(Number);
              return [lng, lat];
            })
            .filter((pt) => Number.isFinite(pt[0]) && Number.isFinite(pt[1]));
          if (ring.length >= 3) inners.push(ring);
        }
      }

      features.push({
        type: "Feature",
        properties: {
          name,
          plotNo,
          surveyNo: plotNo,
          owner: name.includes("—")
            ? name.split("—").slice(1).join("—").trim()
            : "",
        },
        geometry: {
          type: "Polygon",
          coordinates: [outer, ...inners],
        },
      });
    }
    return { type: "FeatureCollection", features };
  }

  function ensurePlotLayers(data) {
    if (!map.getSource(PLOTS_SOURCE)) {
      map.addSource(PLOTS_SOURCE, { type: "geojson", data });
    } else {
      map.getSource(PLOTS_SOURCE).setData(data);
    }

    if (!map.getSource(PLOTS_LINE_SOURCE)) {
      map.addSource(PLOTS_LINE_SOURCE, {
        type: "geojson",
        data: polygonsToLineCollection(data),
      });
    } else {
      map.getSource(PLOTS_LINE_SOURCE).setData(polygonsToLineCollection(data));
    }

    if (!map.getLayer(PLOTS_FILL)) {
      map.addLayer({
        id: PLOTS_FILL,
        type: "fill",
        source: PLOTS_SOURCE,
        layout: { visibility: "none" },
        paint: {
          "fill-color": PLOTS_FILL_COLOR,
          "fill-opacity": 0.18,
        },
      });

      map.on("mouseenter", PLOTS_FILL, () => {
        map.getCanvas().style.cursor = "pointer";
      });
      map.on("mouseleave", PLOTS_FILL, () => {
        map.getCanvas().style.cursor = "";
      });
      map.on("click", PLOTS_FILL, (e) => {
        const f = e.features && e.features[0];
        if (!f) return;
        const p = f.properties || {};
        const html = `
          <div class="building-popup">
            <strong>Plot ${escapeHtml(p.plotNo || p.surveyNo || "")}</strong>
            <div class="meta">
              ${p.owner ? `Owner: ${escapeHtml(p.owner)}<br/>` : ""}
              ${p.surveyNo ? `Survey No.: ${escapeHtml(p.surveyNo)}<br/>` : ""}
              ${p.khataNo ? `Khata No.: ${escapeHtml(p.khataNo)}<br/>` : ""}
              ${p.totalArea ? `Total Area: ${escapeHtml(p.totalArea)}<br/>` : ""}
              ${p.potKharaba ? `Pot kharaba: ${escapeHtml(p.potKharaba)}` : ""}
            </div>
          </div>
        `;
        new maplibregl.Popup({ offset: 10, maxWidth: "280px" })
          .setLngLat(e.lngLat)
          .setHTML(html)
          .addTo(map);
      });
    }

    if (!map.getLayer(PLOTS_LINE_CASING)) {
      map.addLayer({
        id: PLOTS_LINE_CASING,
        type: "line",
        source: PLOTS_LINE_SOURCE,
        layout: {
          visibility: "none",
          "line-cap": "round",
          "line-join": "round",
        },
        paint: {
          "line-color": PLOTS_CASING,
          "line-width": [
            "interpolate",
            ["linear"],
            ["zoom"],
            11,
            2.5,
            14,
            4,
            16,
            6,
            18,
            9,
          ],
          "line-opacity": 0.95,
        },
      });
    }

    if (!map.getLayer(PLOTS_LINE)) {
      map.addLayer({
        id: PLOTS_LINE,
        type: "line",
        source: PLOTS_LINE_SOURCE,
        layout: {
          visibility: "none",
          "line-cap": "round",
          "line-join": "round",
        },
        paint: {
          "line-color": PLOTS_COLOR,
          "line-width": [
            "interpolate",
            ["linear"],
            ["zoom"],
            11,
            1.2,
            14,
            2.2,
            16,
            3.2,
            18,
            5,
          ],
          "line-opacity": 1,
        },
      });
    }
  }

  async function loadPlotsFromKml() {
    if (state.plotsLoaded && map.getSource(PLOTS_SOURCE)) {
      return true;
    }
    if (state.plotsLoading) return false;

    state.plotsLoading = true;
    setPlotsStatus("Loading…");

    try {
      const res = await fetch(PLOTS_KML_URL);
      if (!res.ok) throw new Error(`KML HTTP ${res.status}`);
      const kmlText = await res.text();
      const data = parseKmlToGeoJson(kmlText);
      const count = data.features?.length || 0;
      if (!count) throw new Error("No plot polygons found in KML");

      state.plotsBounds = computePlotsBounds(data);
      ensurePlotLayers(data);
      state.plotsLoaded = true;
      setPlotsStatus(`${count} plots`);
      return true;
    } catch (err) {
      console.error("Failed to load plots KML", err);
      setPlotsStatus("Failed");
      return false;
    } finally {
      state.plotsLoading = false;
    }
  }

  async function setPlotsVisible(on) {
    state.plotsOn = on;
    if (!on) {
      applyPlots();
      setPlotsStatus(state.plotsLoaded ? "Hidden" : "Off");
      return;
    }

    const ok = await loadPlotsFromKml();
    if (!ok) {
      el.chkPlots.checked = false;
      state.plotsOn = false;
      return;
    }

    applyPlots();
    bringPlotsToFront();
    fitToPlots({
      duration: 900,
      pitch: map.getPitch(),
      bearing: map.getBearing(),
      maxZoom: 15.8,
    });
  }

  function fitToPlots(options = {}) {
    if (!state.plotsBounds) return;
    map.fitBounds(state.plotsBounds, {
      padding: AOI_FIT_PADDING,
      duration: options.duration ?? 800,
      pitch: options.pitch ?? map.getPitch(),
      bearing: options.bearing ?? map.getBearing(),
      essential: true,
      maxZoom: options.maxZoom ?? 15.5,
    });
  }

  function applyTerrain() {
    ensureTerrainSource();
    if (state.terrainOn) {
      map.setTerrain({ source: TERRAIN_SOURCE, exaggeration: 1.2 });
    } else {
      map.setTerrain(null);
    }
  }

  function ensureSatellite() {
    if (!map.getSource(SATELLITE_SOURCE)) {
      map.addSource(SATELLITE_SOURCE, {
        type: "raster",
        tiles: [
          "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        ],
        tileSize: 256,
        // Keep a few extra zoom levels cached for smoother pan/zoom
        maxzoom: 19,
        attribution: "Esri World Imagery",
      });
    }

    if (!map.getLayer(SATELLITE_LAYER)) {
      // Keep satellite under LULC when both exist
      const beforeId = map.getLayer(LULC_LAYER)
        ? LULC_LAYER
        : state.satelliteBeforeId && map.getLayer(state.satelliteBeforeId)
          ? state.satelliteBeforeId
          : state.firstOverlayId && map.getLayer(state.firstOverlayId)
            ? state.firstOverlayId
            : undefined;

      // Keep visible at opacity 0 so tiles preload while user pans
      map.addLayer(
        {
          id: SATELLITE_LAYER,
          type: "raster",
          source: SATELLITE_SOURCE,
          layout: { visibility: "visible" },
          paint: {
            "raster-opacity": 0,
            "raster-fade-duration": 0,
          },
        },
        beforeId
      );
      state.satOpacity = 0;
    }
  }

  function setSatelliteOpacity(opacity) {
    if (!map.getLayer(SATELLITE_LAYER)) return;
    state.satOpacity = opacity;
    map.setPaintProperty(SATELLITE_LAYER, "raster-opacity", opacity);
  }

  function fadeSatellite(toVisible) {
    ensureSatellite();
    if (state.satFadeRaf) cancelAnimationFrame(state.satFadeRaf);

    const target = toVisible ? 1 : 0;
    const start = state.satOpacity;
    if (Math.abs(start - target) < 0.01) {
      setSatelliteOpacity(target);
      return;
    }

    const duration = 220;
    const t0 = performance.now();

    const step = (now) => {
      const t = Math.min(1, (now - t0) / duration);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - t, 3);
      setSatelliteOpacity(start + (target - start) * eased);
      if (t < 1) {
        state.satFadeRaf = requestAnimationFrame(step);
      } else {
        state.satFadeRaf = 0;
        setSatelliteOpacity(target);
      }
    };

    state.satFadeRaf = requestAnimationFrame(step);
  }

  function applySatellite() {
    // Opacity-only toggle: no mass layer hide/show (that was the lag)
    fadeSatellite(state.satelliteOn);
  }

  function ensureLulc() {
    if (!map.getSource(LULC_SOURCE)) {
      map.addSource(LULC_SOURCE, {
        type: "raster",
        tiles: [LULC_TILE_URL],
        tileSize: 256,
        maxzoom: 18,
        attribution: "Esri 10m Land Cover (Impact Observatory, Microsoft)",
      });
    }

    if (!map.getLayer(LULC_LAYER)) {
      const beforeId =
        state.satelliteBeforeId && map.getLayer(state.satelliteBeforeId)
          ? state.satelliteBeforeId
          : state.firstOverlayId && map.getLayer(state.firstOverlayId)
            ? state.firstOverlayId
            : undefined;

      map.addLayer(
        {
          id: LULC_LAYER,
          type: "raster",
          source: LULC_SOURCE,
          layout: { visibility: "visible" },
          paint: {
            "raster-opacity": 0,
            "raster-fade-duration": 0,
          },
        },
        beforeId
      );
      state.lulcOpacity = 0;

      // Ensure LULC stacks above satellite, under roads
      if (map.getLayer(SATELLITE_LAYER) && beforeId) {
        try {
          map.moveLayer(SATELLITE_LAYER, LULC_LAYER);
        } catch (_) {
          /* ignore */
        }
      }
    }
  }

  function setLulcOpacity(opacity) {
    if (!map.getLayer(LULC_LAYER)) return;
    state.lulcOpacity = opacity;
    map.setPaintProperty(LULC_LAYER, "raster-opacity", opacity);
  }

  function fadeLulc(toVisible) {
    ensureLulc();
    if (state.lulcFadeRaf) cancelAnimationFrame(state.lulcFadeRaf);

    const target = toVisible ? 0.88 : 0;
    const start = state.lulcOpacity;
    if (Math.abs(start - target) < 0.01) {
      setLulcOpacity(target);
      return;
    }

    const duration = 220;
    const t0 = performance.now();

    const step = (now) => {
      const t = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setLulcOpacity(start + (target - start) * eased);
      if (t < 1) {
        state.lulcFadeRaf = requestAnimationFrame(step);
      } else {
        state.lulcFadeRaf = 0;
        setLulcOpacity(target);
      }
    };

    state.lulcFadeRaf = requestAnimationFrame(step);
  }

  function applyLulc() {
    fadeLulc(state.lulcOn);
    if (el.lulcLegend) {
      el.lulcLegend.hidden = !state.lulcOn;
    }
  }

  function setBuildingLayersVisible(visible) {
    const value = visible ? "visible" : "none";
    for (const id of [BUILDINGS_LAYER, BUILDINGS_GLASS_LAYER]) {
      if (map.getLayer(id)) {
        map.setLayoutProperty(id, "visibility", value);
      }
    }
  }

  function addBuildingLayers() {
    if (!state.buildingSourceId) {
      setBuildingsStatus("Unavailable");
      return;
    }

    if (map.getLayer(BUILDINGS_LAYER)) {
      setBuildingLayersVisible(true);
      state.buildingsReady = true;
      setBuildingsStatus("Ready");
      return;
    }

    const height = heightExpression();
    const minHeight = minHeightExpression();
    const color = facadeColorExpression();

    const beforeId =
      state.firstOverlayId && map.getLayer(state.firstOverlayId)
        ? state.firstOverlayId
        : undefined;

    map.addLayer(
      {
        id: BUILDINGS_LAYER,
        type: "fill-extrusion",
        source: state.buildingSourceId,
        "source-layer": state.buildingSourceLayer,
        minzoom: 13,
        paint: {
          "fill-extrusion-color": color,
          "fill-extrusion-height": height,
          "fill-extrusion-base": minHeight,
          "fill-extrusion-opacity": 0.92,
          "fill-extrusion-vertical-gradient": true,
        },
      },
      beforeId
    );

    // Glass upper volume for taller buildings (≥ ~7m), from zoom 15
    map.addLayer(
      {
        id: BUILDINGS_GLASS_LAYER,
        type: "fill-extrusion",
        source: state.buildingSourceId,
        "source-layer": state.buildingSourceLayer,
        minzoom: 15,
        filter: [">=", height, 7],
        paint: {
          "fill-extrusion-color": "#9eb7c8",
          "fill-extrusion-height": height,
          "fill-extrusion-base": ["max", minHeight, ["*", height, 0.55]],
          "fill-extrusion-opacity": 0.35,
          "fill-extrusion-vertical-gradient": true,
        },
      },
      beforeId
    );

    map.on("mouseenter", BUILDINGS_LAYER, () => {
      map.getCanvas().style.cursor = "pointer";
    });
    map.on("mouseleave", BUILDINGS_LAYER, () => {
      map.getCanvas().style.cursor = "";
    });

    map.on("click", BUILDINGS_LAYER, (e) => {
      const f = e.features && e.features[0];
      if (!f) return;
      const p = f.properties || {};
      const h =
        Number(p.render_height ?? p.height) ||
        (p.levels ? Number(p.levels) * 3 : null) ||
        (p.num_floors ? Number(p.num_floors) * 3 : null);
      const floors =
        p.levels ||
        p.num_floors ||
        (h ? Math.max(1, Math.round(h / 3)) : null);
      const name = p.name || p["name:en"] || "Building";

      const html = `
        <div class="building-popup">
          <strong>${escapeHtml(name)}</strong>
          <div class="meta">
            ${h != null ? `Height: ~${Math.round(h)} m<br/>` : ""}
            ${floors != null ? `Floors: ~${floors}<br/>` : ""}
            Source: OSM / OpenFreeMap
          </div>
        </div>
      `;

      new maplibregl.Popup({ offset: 12, maxWidth: "240px" })
        .setLngLat(e.lngLat)
        .setHTML(html)
        .addTo(map);
    });

    state.buildingsReady = true;
    setBuildingsStatus("Ready");
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function setBuildingsStatus(text) {
    el.buildingsStatus.textContent = text;
    const loading = text === "Loading…";
    el.buildingsSpinner.classList.toggle("active", loading);
  }

  function enter3D() {
    state.saved2dCamera = {
      center: map.getCenter().toArray(),
      zoom: map.getZoom(),
      bearing: map.getBearing(),
      pitch: map.getPitch(),
    };

    state.mode = "3d";
    el.btnEnter.classList.add("hidden");
    el.btnBack.classList.add("visible");

    setBuildingsStatus("Loading…");
    hideBasemapBuildings();
    setMapAtmosphere();
    applyTerrain();
    // Preload satellite under the basemap (opacity 0) for instant toggle
    ensureSatellite();
    if (state.satelliteOn) fadeSatellite(true);
    else setSatelliteOpacity(0);
    ensureLulc();
    if (state.lulcOn) fadeLulc(true);
    addBuildingLayers();
    if (state.plotsOn) {
      bringPlotsToFront();
      applyPlots();
    }

    if (state.plotsOn && state.plotsBounds) {
      fitToPlots({
        duration: 1200,
        pitch: VIEW_3D.pitch,
        bearing: VIEW_3D.bearing,
        maxZoom: 16,
      });
    } else {
      fitToAoi({
        duration: 1200,
        pitch: VIEW_3D.pitch,
        bearing: VIEW_3D.bearing,
        maxZoom: 18.2,
      });
    }

    map.once("idle", () => {
      if (state.buildingsReady) setBuildingsStatus("Ready");
      if (state.plotsOn) bringPlotsToFront();
    });
  }

  function exit3D() {
    state.mode = "2d";
    el.btnBack.classList.remove("visible");
    el.btnEnter.classList.remove("hidden");
    setBuildingsStatus("2D");

    map.setTerrain(null);
    setBuildingLayersVisible(false);
    if (state.satFadeRaf) cancelAnimationFrame(state.satFadeRaf);
    // Keep satellite/LULC preferences; only clear pitch-dependent terrain
    if (!state.satelliteOn) setSatelliteOpacity(0);

    const cam = state.saved2dCamera || {
      center: DEFAULT_CENTER,
      zoom: DEFAULT_ZOOM_2D,
      bearing: 0,
      pitch: 0,
    };

    map.easeTo({
      center: cam.center,
      zoom: cam.zoom,
      bearing: 0,
      pitch: 0,
      duration: 900,
      essential: true,
    });
  }

  el.btnEnter.addEventListener("click", enter3D);
  el.btnBack.addEventListener("click", exit3D);

  el.chkTerrain.addEventListener("change", () => {
    state.terrainOn = el.chkTerrain.checked;
    if (state.mode === "3d") applyTerrain();
  });

  el.chkSatellite.addEventListener("change", () => {
    state.satelliteOn = el.chkSatellite.checked;
    ensureSatellite();
    applySatellite();
  });

  el.chkLulc.addEventListener("change", () => {
    state.lulcOn = el.chkLulc.checked;
    applyLulc();
  });

  el.chkPlots.addEventListener("change", () => {
    setPlotsVisible(el.chkPlots.checked);
  });

  map.on("load", () => {
    findLayerAnchors();
    detectBuildingSource();
    ensureTerrainSource();
    addAoiLayers();
    ensureLulc();
    fitToAoi({ duration: 0, pitch: 0, bearing: 0, maxZoom: 18 });
    setPlotsStatus("Off");

    window.addEventListener("resize", () => map.resize());
  });

  // Expose for debugging
  window.__map3d = { map, state, enter3D, exit3D, setPlotsVisible };
})();
