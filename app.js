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
  const CONTOUR_KML_URL = "subhadra_contour.kml";
  // White boundaries (matches KML) + dark casing so they read on light/sat basemaps
  const PLOTS_COLOR = "#ffffff";
  const PLOTS_CASING = "#0b3d4a";
  const PLOTS_FILL_COLOR = "#26c6da";
  const CONTOUR_SOURCE = "subhadra-contour";
  const CONTOUR_LAYER = "subhadra-contour-line";
  const CONTOUR_LABEL = "subhadra-contour-label";
  const DEM_URL = "Subhadra_DEM.tif";
  const DEM_OVERLAY_SOURCE = "subhadra-dem-overlay";
  const DEM_OVERLAY_LAYER = "subhadra-dem-overlay-layer";
  const DEM_TERRAIN_SOURCE = "subhadra-dem-terrain";
  const DEM_PROTOCOL = "subhadradem";
  // Multi-site registry — add more entries here later (site2, site3, …)
  const SITES = [
    {
      id: "site1",
      label: "Site 1",
      subtitle: "Subhadra Mural",
      url: "site 1/mural-layout.geojson",
      metaUrl: "site 1/plot-meta.json",
      allotmentUrl: "site 1/allotment.json",
      explorer: true,
    },
    {
      id: "site2",
      label: "Site 2",
      subtitle: "Subhadra Tranquill",
      url: "site 2/layout.geojson",
      explorer: false,
    },
    {
      id: "site3",
      label: "Site 3",
      subtitle: "Subhadra Lake View",
      url: "site 3/layout.geojson",
      explorer: false,
    },
  ];

  const ALLOTMENT_DEFAULT = {
    labels: {
      reservation: "Reservation for Villa",
      existing_villa: "Existing Villa",
      sold_out: "Sold out",
      not_for_sale: "Not for Sale",
      available: "Available",
    },
    colors: {
      reservation: "#ff2d95",
      existing_villa: "#9a6bb0",
      sold_out: "#e53935",
      not_for_sale: "#2ec4ff",
      available: "#efe2c3",
    },
    plots: {},
  };

  const LAYOUT_SOURCE = "mural-layout";
  const LAYOUT_LABEL_SOURCE = "mural-layout-label-pts";
  const LAYOUT_SHADOW = "mural-layout-shadow";
  const LAYOUT_FILL = "mural-layout-fill";
  const LAYOUT_LINE = "mural-layout-line";
  const LAYOUT_HIGHLIGHT = "mural-layout-highlight";
  const LAYOUT_BOUNDARY = "mural-layout-boundary";
  const LAYOUT_LABEL = "mural-layout-label";
  const LAYOUT_LABEL_ZONE = "mural-layout-label-zone";
  const LAYOUT_EXTRUSION = "mural-layout-extrusion";
  const EXPLORER_GOLD = "#ffc828";
  const EXPLORER_GOLD_STROKE = "#ffffff";
  // Plot numbers should shrink with the layout when the camera pulls back
  const LAYOUT_LABEL_SIZE = [
    "interpolate",
    ["exponential", 1.4],
    ["zoom"],
    14.2,
    6,
    15.4,
    8,
    16.4,
    10,
    17.4,
    13,
    18.4,
    17,
    19.4,
    22,
  ];
  const LAYOUT_LABEL_HALO = [
    "interpolate",
    ["linear"],
    ["zoom"],
    14.2,
    0.7,
    16.5,
    1.2,
    18.5,
    1.8,
  ];
  // Plot fills use allotment status when present (Site 1), else cream
  const LAYOUT_COLOR = [
    "case",
    ["==", ["get", "category"], "plot"],
    [
      "match",
      ["get", "allotment"],
      "reservation",
      "#ff2d95",
      "existing_villa",
      "#9a6bb0",
      "sold_out",
      "#e53935",
      "not_for_sale",
      "#2ec4ff",
      "#efe2c3",
    ],
    [
      "match",
      ["get", "category"],
      "road",
      "#a8a8a8",
      "open_space",
      "#4caf50",
      "amenity",
      "#66bb6a",
      "entrance",
      "#e53935",
      "waterlogged",
      "#4fc3f7",
      "site",
      "#efe2c3",
      "boundary",
      "#222222",
      "#d6d3d1",
    ],
  ];
  const LAYOUT_LINE_COLOR = [
    "case",
    ["==", ["get", "category"], "plot"],
    [
      "match",
      ["get", "allotment"],
      "reservation",
      "#c2185b",
      "existing_villa",
      "#6a4a7a",
      "sold_out",
      "#b71c1c",
      "not_for_sale",
      "#0288a7",
      "#1a1a1a",
    ],
    [
      "match",
      ["get", "category"],
      "road",
      "#4b5563",
      "entrance",
      "#b71c1c",
      "open_space",
      "#2e7d32",
      "amenity",
      "#33691e",
      "waterlogged",
      "#0277bd",
      "site",
      "#0f6b5c",
      "#1a1a1a",
    ],
  ];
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
    pitch: 48,
    bearing: -19,
    // Keep camera pulled back so terrain + pitch don't clip underground (black screen)
    maxZoom: 15.6,
  };
  const AOI_FIT_PADDING = { top: 72, bottom: 120, left: 48, right: 48 };

  const state = {
    mode: "2d",
    terrainOn: true,
    satelliteOn: true,
    lulcOn: false,
    plotsOn: false,
    plotsBounds: null,
    plotsLoading: false,
    plotsLoaded: false,
    contourOn: false,
    contourBounds: null,
    contourLoading: false,
    contourLoaded: false,
    demOn: false,
    demLoading: false,
    demLoaded: false,
    demMeta: null, // { west, south, east, north, width, height, min, max, data }
    demProtocolReady: false,
    layoutOn: false,
    layoutLoading: false,
    layoutLoaded: false,
    layoutBounds: null,
    layoutHandlersBound: false,
    layoutData: null,
    layoutGroundReady: false,
    selectedLayoutFid: null,
    selectedPlotNo: null,
    sitePlotIndex: [], // sorted plot numbers for active site
    sitePlotByNo: {}, // plotNo -> feature
    sitePlotMeta: {}, // plotNo -> { a, rw, f } from explorer
    siteAllotment: { ...ALLOTMENT_DEFAULT },
    siteExplorerZoom: 1,
    activeSiteId: null,
    siteCache: {}, // id -> { data, bounds, meta, allotment }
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
    chkContour: document.getElementById("chk-contour"),
    chkDem: document.getElementById("chk-dem"),
    sitesList: document.getElementById("sites-list"),
    plotsStatus: document.getElementById("plots-status"),
    contourStatus: document.getElementById("contour-status"),
    demStatus: document.getElementById("dem-status"),
    layoutStatus: document.getElementById("layout-status"),
    layoutLegend: document.getElementById("layout-legend"),
    lulcLegend: document.getElementById("lulc-legend"),
    buildingsStatus: document.getElementById("buildings-status"),
    buildingsSpinner: document.getElementById("buildings-spinner"),
    app: document.getElementById("app"),
    siteToolbar: document.getElementById("site-toolbar"),
    siteDetail: document.getElementById("site-detail"),
    siteExit: document.getElementById("site-exit"),
    siteToolbarTitle: document.getElementById("site-toolbar-title"),
    siteFind: document.getElementById("site-find"),
    sitePlotNum: document.getElementById("site-plot-num"),
    sitePrev: document.getElementById("site-prev"),
    siteNext: document.getElementById("site-next"),
    siteZin: document.getElementById("site-zin"),
    siteZout: document.getElementById("site-zout"),
    sitePinfo: document.getElementById("site-pinfo"),
    allotmentLegend: document.getElementById("allotment-legend"),
    allotmentLegendGrid: document.getElementById("allotment-legend-grid"),
  };

  const map = new maplibregl.Map({
    container: el.map,
    style: STYLE_URL,
    center: DEFAULT_CENTER,
    zoom: DEFAULT_ZOOM_2D,
    pitch: 0,
    bearing: 0,
    maxPitch: 68,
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
      layout: { visibility: "none" },
      paint: {
        "fill-color": "#2ec4d6",
        "fill-opacity": 0.08,
      },
    });

    map.addLayer({
      id: "aoi-subhadra-outline",
      type: "line",
      source: "aoi-subhadra",
      layout: { visibility: "none" },
      paint: {
        "line-color": "#2ec4d6",
        "line-width": 2,
        "line-opacity": 0.9,
      },
    });
  }

  function applyAoiVisibility() {
    // Site 1 AOI ring only — other sites use their own layout bounds
    const vis = state.activeSiteId === "site1" ? "visible" : "none";
    for (const id of ["aoi-subhadra-fill", "aoi-subhadra-outline"]) {
      if (map.getLayer(id)) map.setLayoutProperty(id, "visibility", vis);
    }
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

    // Fallback: lightweight placemark parser (polygons + lines)
    const placemarks = [...dom.getElementsByTagName("Placemark")];
    const features = [];

    const parseCoordText = (text) =>
      text
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .map((pair) => {
          const [lng, lat] = pair.split(",").map(Number);
          return [lng, lat];
        })
        .filter((c) => Number.isFinite(c[0]) && Number.isFinite(c[1]));

    for (const pm of placemarks) {
      const name = pm.getElementsByTagName("name")[0]?.textContent?.trim() || "";
      const plotNo =
        [...pm.getElementsByTagName("Data")]
          .find((d) => d.getAttribute("name") === "plotNo")
          ?.getElementsByTagName("value")[0]?.textContent || "";

      const simpleData = {};
      for (const sd of pm.getElementsByTagName("SimpleData")) {
        const key = sd.getAttribute("name");
        if (key) simpleData[key] = sd.textContent?.trim() ?? "";
      }

      const lineStrings = pm.getElementsByTagName("LineString");
      if (lineStrings.length) {
        const lines = [];
        for (const ls of lineStrings) {
          const c = ls.getElementsByTagName("coordinates")[0]?.textContent || "";
          const coords = parseCoordText(c);
          if (coords.length >= 2) lines.push(coords);
        }
        if (!lines.length) continue;
        features.push({
          type: "Feature",
          properties: {
            name,
            ...simpleData,
            ELEV: simpleData.ELEV != null ? Number(simpleData.ELEV) : null,
          },
          geometry:
            lines.length === 1
              ? { type: "LineString", coordinates: lines[0] }
              : { type: "MultiLineString", coordinates: lines },
        });
        continue;
      }

      const coordNodes = pm.getElementsByTagName("coordinates");
      if (!coordNodes.length) continue;

      const outer = parseCoordText(coordNodes[0].textContent || "");
      if (outer.length < 3) continue;

      const inners = [];
      const polys = pm.getElementsByTagName("Polygon");
      if (polys[0]) {
        const innersNodes = polys[0].getElementsByTagName("innerBoundaryIs");
        for (const ib of innersNodes) {
          const c = ib.getElementsByTagName("coordinates")[0]?.textContent || "";
          const ring = parseCoordText(c);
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
          ...simpleData,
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

  function setContourStatus(text) {
    if (el.contourStatus) el.contourStatus.textContent = text;
  }

  function applyContours() {
    const vis = state.contourOn ? "visible" : "none";
    for (const id of [CONTOUR_LAYER, CONTOUR_LABEL]) {
      if (map.getLayer(id)) map.setLayoutProperty(id, "visibility", vis);
    }
  }

  function bringContoursToFront() {
    for (const id of [CONTOUR_LAYER, CONTOUR_LABEL]) {
      if (!map.getLayer(id)) continue;
      try {
        map.moveLayer(id);
      } catch (_) {
        /* ignore */
      }
    }
  }

  function normalizeContourFeatures(fc) {
    const features = [];
    for (const f of fc.features || []) {
      const geom = f.geometry;
      if (!geom) continue;

      const elevRaw =
        f.properties?.ELEV ??
        f.properties?.elev ??
        f.properties?.elevation ??
        f.properties?.Elevation;
      const elev = Number(elevRaw);
      const props = {
        ...(f.properties || {}),
        ELEV: Number.isFinite(elev) ? elev : null,
      };

      if (geom.type === "LineString" || geom.type === "MultiLineString") {
        features.push({ type: "Feature", properties: props, geometry: geom });
        continue;
      }

      // Rare: geometry collections from KML
      if (geom.type === "GeometryCollection") {
        for (const g of geom.geometries || []) {
          if (g.type === "LineString" || g.type === "MultiLineString") {
            features.push({
              type: "Feature",
              properties: props,
              geometry: g,
            });
          }
        }
      }
    }
    return { type: "FeatureCollection", features };
  }

  function ensureContourLayers(data) {
    if (!map.getSource(CONTOUR_SOURCE)) {
      map.addSource(CONTOUR_SOURCE, { type: "geojson", data });
    } else {
      map.getSource(CONTOUR_SOURCE).setData(data);
    }

    if (!map.getLayer(CONTOUR_LAYER)) {
      map.addLayer({
        id: CONTOUR_LAYER,
        type: "line",
        source: CONTOUR_SOURCE,
        layout: {
          visibility: "none",
          "line-cap": "round",
          "line-join": "round",
        },
        paint: {
          // Warm elevation ramp: low → high
          "line-color": [
            "interpolate",
            ["linear"],
            ["coalesce", ["get", "ELEV"], 0],
            648,
            "#2ecc71",
            680,
            "#f1c40f",
            710,
            "#e67e22",
            740,
            "#e74c3c",
            777,
            "#8e44ad",
          ],
          "line-width": [
            "interpolate",
            ["linear"],
            ["zoom"],
            12,
            0.8,
            15,
            1.4,
            17,
            2.2,
            19,
            3,
          ],
          "line-opacity": 0.92,
        },
      });

      map.on("mouseenter", CONTOUR_LAYER, () => {
        map.getCanvas().style.cursor = "pointer";
      });
      map.on("mouseleave", CONTOUR_LAYER, () => {
        map.getCanvas().style.cursor = "";
      });
      map.on("click", CONTOUR_LAYER, (e) => {
        const f = e.features && e.features[0];
        if (!f) return;
        const elev = f.properties?.ELEV;
        const html = `
          <div class="building-popup">
            <strong>Contour</strong>
            <div class="meta">
              Elevation: ${
                elev != null && elev !== ""
                  ? `${escapeHtml(String(elev))} m`
                  : "—"
              }
            </div>
          </div>
        `;
        new maplibregl.Popup({ offset: 8, maxWidth: "200px" })
          .setLngLat(e.lngLat)
          .setHTML(html)
          .addTo(map);
      });
    }

    if (!map.getLayer(CONTOUR_LABEL)) {
      map.addLayer({
        id: CONTOUR_LABEL,
        type: "symbol",
        source: CONTOUR_SOURCE,
        minzoom: 15,
        layout: {
          visibility: "none",
          "symbol-placement": "line",
          "text-field": [
            "case",
            ["has", "ELEV"],
            ["concat", ["to-string", ["get", "ELEV"]], " m"],
            "",
          ],
          "text-size": 11,
          "text-allow-overlap": false,
          "symbol-spacing": 220,
        },
        paint: {
          "text-color": "#1a1a1a",
          "text-halo-color": "#ffffff",
          "text-halo-width": 1.2,
        },
      });
    }
  }

  async function loadContoursFromKml() {
    if (state.contourLoaded && map.getSource(CONTOUR_SOURCE)) return true;
    if (state.contourLoading) return false;

    state.contourLoading = true;
    setContourStatus("Loading…");

    try {
      const res = await fetch(CONTOUR_KML_URL);
      if (!res.ok) throw new Error(`Contour KML HTTP ${res.status}`);
      const kmlText = await res.text();
      const raw = parseKmlToGeoJson(kmlText);
      const data = normalizeContourFeatures(raw);
      const count = data.features?.length || 0;
      if (!count) throw new Error("No contour lines found in KML");

      state.contourBounds = computePlotsBounds(data);
      ensureContourLayers(data);
      state.contourLoaded = true;
      setContourStatus(`${count} lines`);
      return true;
    } catch (err) {
      console.error("Failed to load contour KML", err);
      setContourStatus("Failed");
      return false;
    } finally {
      state.contourLoading = false;
    }
  }

  async function setContoursVisible(on) {
    state.contourOn = on;
    if (!on) {
      applyContours();
      setContourStatus(state.contourLoaded ? "Hidden" : "Off");
      return;
    }

    const ok = await loadContoursFromKml();
    if (!ok) {
      el.chkContour.checked = false;
      state.contourOn = false;
      return;
    }

    applyContours();
    bringContoursToFront();
    if (state.contourBounds) {
      map.fitBounds(state.contourBounds, {
        padding: AOI_FIT_PADDING,
        duration: 900,
        pitch: map.getPitch(),
        bearing: map.getBearing(),
        essential: true,
        maxZoom: 16.5,
      });
    }
  }

  function setLayoutStatus(text) {
    if (el.layoutStatus) el.layoutStatus.textContent = text;
  }

  function ringCentroid(ring) {
    if (!ring || !ring.length) return null;
    let x = 0;
    let y = 0;
    let n = 0;
    for (const c of ring) {
      if (!c || !Number.isFinite(c[0]) || !Number.isFinite(c[1])) continue;
      x += c[0];
      y += c[1];
      n += 1;
    }
    return n ? [x / n, y / n] : null;
  }

  function featureBounds(feature) {
    const b = new maplibregl.LngLatBounds();
    const walk = (coords) => {
      if (!coords) return;
      if (typeof coords[0] === "number") {
        b.extend(coords);
        return;
      }
      for (const c of coords) walk(c);
    };
    walk(feature.geometry && feature.geometry.coordinates);
    return b.isEmpty() ? null : b;
  }

  function prepareLayoutData(data) {
    const allotPlots = state.siteAllotment?.plots || {};
    const features = (data.features || []).map((f, i) => {
      const props = { ...(f.properties || {}) };
      const fid =
        props.fid != null
          ? String(props.fid)
          : props.plotNo
            ? `p-${props.plotNo}-${i}`
            : `f-${i}`;
      props.fid = fid;
      if (props.category === "plot" && props.plotNo != null) {
        const key = String(props.plotNo).replace(/\s+/g, "");
        props.allotment = allotPlots[key] || "available";
      }
      return {
        ...f,
        id: fid,
        properties: props,
      };
    });
    return { ...data, features };
  }

  function buildPlotLabelPoints(data) {
    const features = [];
    for (const f of data.features || []) {
      const p = f.properties || {};
      if (p.category !== "plot" || !p.plotNo) continue;
      if (!f.geometry || f.geometry.type !== "Polygon") continue;
      const c = ringCentroid(f.geometry.coordinates[0]);
      if (!c) continue;
      features.push({
        type: "Feature",
        id: p.fid,
        properties: { ...p },
        geometry: { type: "Point", coordinates: c },
      });
    }
    return { type: "FeatureCollection", features };
  }

  function indexSitePlots(data) {
    const byNo = {};
    for (const f of data.features || []) {
      const p = f.properties || {};
      if (p.category !== "plot" || !p.plotNo) continue;
      const key = String(p.plotNo).replace(/\s+/g, "");
      if (!byNo[key]) byNo[key] = f;
    }
    const index = Object.keys(byNo).sort((a, b) => {
      const na = parseFloat(a);
      const nb = parseFloat(b);
      if (Number.isFinite(na) && Number.isFinite(nb) && na !== nb) return na - nb;
      return String(a).localeCompare(String(b), undefined, { numeric: true });
    });
    state.sitePlotByNo = byNo;
    state.sitePlotIndex = index;
    if (el.sitePlotNum) {
      el.sitePlotNum.max = index.length ? Math.max(...index.map((n) => +n || 1)) : 1;
      el.sitePlotNum.placeholder = index.length
        ? `Plot 1–${index[index.length - 1]}`
        : "Plot no.";
    }
    if (el.siteFind) {
      const hidePlots = !index.length;
      for (const node of el.siteFind.querySelectorAll(
        "label, input, button[type='submit'], #site-prev, #site-next, .site-find-sep"
      )) {
        node.hidden = hidePlots;
      }
    }
  }

  function explorerRow(k, v, wait) {
    return `<dt>${k}</dt><dd${wait ? ' class="wait"' : ""}>${v}</dd>`;
  }

  function projectRingToSvg(ring, west, south, east, north, pad, w, h) {
    const dx = east - west || 1;
    const dy = north - south || 1;
    return ring
      .map((c) => {
        const x = pad + ((c[0] - west) / dx) * (w - pad * 2);
        const y = pad + ((north - c[1]) / dy) * (h - pad * 2);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");
  }

  function projectIso(lng, lat, west, south, east, north, W, H) {
    const dx = east - west || 1;
    const dy = north - south || 1;
    const u = (lng - west) / dx;
    const v = (north - lat) / dy;
    // Soft isometric tilt so Site 2 close-ups read like Site 1 media cards
    const x = 36 + u * (W - 72) + (v - 0.5) * 28;
    const y = 42 + v * (H - 92) * 0.78 + u * 18;
    return [x, y];
  }

  function ringToIsoPoints(ring, west, south, east, north, W, H) {
    return ring
      .map((c) => {
        const [x, y] = projectIso(c[0], c[1], west, south, east, north, W, H);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");
  }

  function buildPlotPreviewSvg(selectedFeature) {
    const data = state.layoutData;
    if (!data || !selectedFeature || selectedFeature.geometry?.type !== "Polygon") {
      return "";
    }
    const W = 640;
    const H = 480;
    const selRing = selectedFeature.geometry.coordinates[0];
    let minLng = Infinity;
    let minLat = Infinity;
    let maxLng = -Infinity;
    let maxLat = -Infinity;
    for (const c of selRing) {
      minLng = Math.min(minLng, c[0]);
      minLat = Math.min(minLat, c[1]);
      maxLng = Math.max(maxLng, c[0]);
      maxLat = Math.max(maxLat, c[1]);
    }
    const span = Math.max(maxLng - minLng, maxLat - minLat) * 4.2 || 0.001;
    const cx = (minLng + maxLng) / 2;
    const cy = (minLat + maxLat) / 2;
    const west = cx - span / 2;
    const east = cx + span / 2;
    const south = cy - span / 2;
    const north = cy + span / 2;
    const selFid = String(
      selectedFeature.properties?.fid ?? selectedFeature.id ?? ""
    );
    const selPlotNo = String(selectedFeature.properties?.plotNo ?? "");
    const roads = [];
    const others = [];
    const plots = [];
    let selectedPoly = "";
    for (const f of data.features || []) {
      if (!f.geometry || f.geometry.type !== "Polygon") continue;
      const ring = f.geometry.coordinates[0];
      const pts = ringToIsoPoints(ring, west, south, east, north, W, H);
      const cat = f.properties?.category || "plot";
      const fid = String(f.properties?.fid ?? f.id ?? "");
      const plotNo = String(f.properties?.plotNo ?? "");
      const isSel =
        (selFid && fid === selFid) ||
        (cat === "plot" && selPlotNo && plotNo === selPlotNo);
      if (isSel) {
        selectedPoly = pts;
        continue;
      }
      if (cat === "road") roads.push(pts);
      else if (cat === "plot") plots.push(pts);
      else others.push({ pts, cat });
    }
    const parts = [
      `<rect class="pv-ground" x="0" y="0" width="${W}" height="${H}"></rect>`,
      `<ellipse class="pv-shade" cx="${W * 0.52}" cy="${H * 0.78}" rx="${W * 0.42}" ry="${H * 0.14}"></ellipse>`,
    ];
    for (const pts of roads) {
      parts.push(`<polygon class="pv-road" points="${pts}"></polygon>`);
    }
    for (const o of others) {
      const cls =
        o.cat === "waterlogged"
          ? "pv-water"
          : o.cat === "open_space" || o.cat === "amenity"
            ? "pv-park"
            : "pv-other";
      parts.push(`<polygon class="${cls}" points="${o.pts}"></polygon>`);
    }
    for (const pts of plots) {
      parts.push(`<polygon class="pv-plot" points="${pts}"></polygon>`);
    }
    if (selectedPoly) {
      // Extrusion face for a light 3D lift (Site 1 close-up feel)
      const lifted = selectedPoly
        .split(" ")
        .map((pair) => {
          const [x, y] = pair.split(",").map(Number);
          return `${(x + 5).toFixed(1)},${(y - 10).toFixed(1)}`;
        })
        .join(" ");
      parts.push(`<polygon class="pv-sel-side" points="${selectedPoly}"></polygon>`);
      parts.push(`<polygon class="pv-plot is-sel" points="${lifted}"></polygon>`);
      selectedPoly = lifted;
    }
    const sc = ringCentroid(selRing);
    let labelX = W / 2;
    let labelY = H / 2;
    if (sc) {
      [labelX, labelY] = projectIso(sc[0], sc[1], west, south, east, north, W, H);
      labelX += 5;
      labelY -= 10;
    }
    const plotNo = selectedFeature.properties?.plotNo || "";
    const calloutY = Math.max(48, labelY - 58);
    parts.push(
      `<line class="pv-leader" x1="${labelX.toFixed(1)}" y1="${labelY.toFixed(1)}" x2="${labelX.toFixed(1)}" y2="${calloutY.toFixed(1)}"></line>`,
      `<circle class="pv-pin" cx="${labelX.toFixed(1)}" cy="${labelY.toFixed(1)}" r="5"></circle>`,
      `<rect class="pv-callout" x="${(labelX - 40).toFixed(1)}" y="${(calloutY - 18).toFixed(1)}" width="80" height="28" rx="8"></rect>`,
      `<text class="pv-callout-text" x="${labelX.toFixed(1)}" y="${(calloutY + 2).toFixed(1)}">Plot ${escapeHtml(String(plotNo))}</text>`
    );
    return `<div class="site-media"><div class="site-preview site-preview--closeup"><svg viewBox="0 0 ${W} ${H}" aria-label="Plot ${escapeHtml(String(plotNo))} close-up">${parts.join("")}</svg></div></div>`;
  }

  function closeUpImgHtml(key, alt) {
    const url =
      typeof window.SiteExplorer?.closeUpUrl === "function"
        ? window.SiteExplorer.closeUpUrl(key)
        : null;
    if (!url) return "";
    return `<div class="site-media"><img class="site-closeup" src="${escapeHtml(
      url
    )}" alt="${escapeHtml(alt || "")}" loading="lazy"></div>`;
  }

  function renderSitePinfo(feature) {
    if (!el.sitePinfo) return;
    if (!feature) {
      const site = getSiteById(state.activeSiteId);
      const outline = (state.layoutData?.features || []).find(
        (f) => f.properties?.category === "site"
      );
      if (site && outline && !state.sitePlotIndex.length) {
        const p = outline.properties || {};
        el.sitePinfo.innerHTML = `
          <h2>${escapeHtml(site.subtitle || site.label)}</h2>
          <dl>
            ${explorerRow("Type", "Site boundary")}
            ${
              p.area
                ? explorerRow("Size, estimated", `about ${escapeHtml(String(p.area))}`)
                : explorerRow("Size, estimated", "to be added", true)
            }
          </dl>
          <p class="note">This KML currently has the site outline only. Plot layout can be added later.</p>
        `;
        return;
      }
      el.sitePinfo.innerHTML =
        '<p class="site-pinfo-empty">Tap a plot on the plan.</p>';
      return;
    }
    const p = feature.properties || {};
    const cat = p.category || "plot";
    if (cat === "plot") {
      const plotKey = String(p.plotNo || "");
      const fromExplorer =
        typeof window.SiteExplorer?.getPlotMeta === "function"
          ? window.SiteExplorer.getPlotMeta(plotKey)
          : null;
      const meta = {
        ...(state.sitePlotMeta[plotKey] || {}),
        ...(fromExplorer || {}),
      };
      const areaRaw =
        meta.a != null ? meta.a : parseFloat(p.area);
      const m = Number.isFinite(areaRaw)
        ? Math.round(Number(areaRaw) / 5) * 5
        : null;
      const ft =
        m != null ? Math.round((m * 10.7639) / 10) * 10 : null;
      const rw = meta.rw != null ? `${meta.rw} m` : null;
      const faces = meta.f || null;
      const allotKey = p.allotment || state.siteAllotment?.plots?.[plotKey] || "available";
      const allotLabel =
        state.siteAllotment?.labels?.[allotKey] || allotKey;
      const legal =
        explorerRow("Layout sanction", "to be added", true) +
        explorerRow("RERA number", "to be added", true) +
        explorerRow("Land record (7/12)", "to be added", true) +
        explorerRow("Measured on ground", "after survey", true);
      const media =
        closeUpImgHtml(
          plotKey,
          `3D close-up with plot ${plotKey} highlighted`
        ) || buildPlotPreviewSvg(feature);
      const showAllot = Object.keys(state.siteAllotment?.plots || {}).length > 0;
      el.sitePinfo.innerHTML = `
        <h2>Plot ${escapeHtml(plotKey)}</h2>
        ${media}
        <dl>
          ${
            showAllot
              ? explorerRow("Allotment", escapeHtml(allotLabel))
              : ""
          }
          ${
            m != null
              ? explorerRow("Size, estimated", `about ${m} m²`)
              : explorerRow("Size, estimated", "to be added", true)
          }
          ${
            ft != null
              ? explorerRow(
                  "In square feet",
                  `about ${ft.toLocaleString("en-IN")}`
                )
              : explorerRow("In square feet", "to be added", true)
          }
          ${
            rw
              ? explorerRow("Road in front", rw)
              : explorerRow("Road in front", "to be added", true)
          }
          ${
            faces
              ? explorerRow("Faces", escapeHtml(faces))
              : explorerRow("Faces", "to be added", true)
          }
        </dl>
        <dl>${legal}</dl>
        <p class="note">Estimates come from the drawing. The sanctioned plan and survey govern.</p>
      `;
      return;
    }

    const parcelKey =
      typeof window.SiteExplorer?.parcelKeyFromFeature === "function"
        ? window.SiteExplorer.parcelKeyFromFeature(feature)
        : null;
    const parcel =
      parcelKey && typeof window.SiteExplorer?.getParcel === "function"
        ? window.SiteExplorer.getParcel(parcelKey)
        : null;
    if (parcel) {
      el.sitePinfo.innerHTML = `
        <h2>${escapeHtml(parcel.t)}</h2>
        ${closeUpImgHtml(parcelKey, `3D view of ${parcel.t}`)}
        <p${parcel.warn ? ' class="warn"' : ""}>${escapeHtml(parcel.d)}</p>
      `;
      return;
    }

    const titleMap = {
      road: "Internal road",
      open_space: "Open space",
      amenity: "Amenity plot",
      entrance: "Site entry",
      waterlogged: "Waterlogged area",
      site: "Site boundary",
    };
    el.sitePinfo.innerHTML = `
      <h2>${escapeHtml(p.name || titleMap[cat] || "Feature")}</h2>
      <dl>
        ${explorerRow("Type", titleMap[cat] || cat)}
        ${
          p.area
            ? explorerRow("Detail", escapeHtml(String(p.area)))
            : explorerRow("Detail", "to be added", true)
        }
      </dl>
      <p class="note">Tap a numbered plot for full plot details.</p>
    `;
  }

  async function setSiteExplorerVisible(on) {
    if (el.app) el.app.classList.toggle("site-mode", !!on);
    if (el.siteToolbar) el.siteToolbar.hidden = !on;
    if (el.siteDetail) el.siteDetail.hidden = !on;
    if (!on && el.sitePinfo) {
      el.sitePinfo.innerHTML =
        '<p class="site-pinfo-empty">Tap a plot on the plan.</p>';
    }
    const site = getSiteById(state.activeSiteId);
    if (el.siteToolbarTitle) {
      el.siteToolbarTitle.textContent =
        on && site ? site.subtitle || site.label : "";
    }
    if (window.SiteExplorer?.setEnabled) {
      await window.SiteExplorer.setEnabled(!!on, {
        fullExplorer: !!(site && site.explorer),
        title: site ? site.subtitle || site.label : "Subhadra Estates",
      });
    }
    requestAnimationFrame(() => {
      try {
        map.resize();
      } catch (_) {
        /* ignore */
      }
    });
  }

  function clearLayoutSelection() {
    if (state.selectedLayoutFid != null && map.getSource(LAYOUT_SOURCE)) {
      try {
        map.setFeatureState(
          { source: LAYOUT_SOURCE, id: state.selectedLayoutFid },
          { selected: false }
        );
      } catch (_) {
        /* ignore */
      }
    }
    if (state.selectedLayoutFid != null && map.getSource(LAYOUT_LABEL_SOURCE)) {
      try {
        map.setFeatureState(
          { source: LAYOUT_LABEL_SOURCE, id: state.selectedLayoutFid },
          { selected: false }
        );
      } catch (_) {
        /* ignore */
      }
    }
    state.selectedLayoutFid = null;
    state.selectedPlotNo = null;
  }

  function selectLayoutFeature(fid) {
    if (fid == null || fid === "") return;
    const id = String(fid);
    if (state.selectedLayoutFid === id) return;
    clearLayoutSelection();
    state.selectedLayoutFid = id;
    try {
      map.setFeatureState({ source: LAYOUT_SOURCE, id }, { selected: true });
    } catch (err) {
      console.warn("selectLayoutFeature", err);
    }
    if (map.getSource(LAYOUT_LABEL_SOURCE)) {
      try {
        map.setFeatureState(
          { source: LAYOUT_LABEL_SOURCE, id },
          { selected: true }
        );
      } catch (_) {
        /* ignore */
      }
    }
  }

  function focusPlotGeometry(feature, zoomBoost) {
    const bounds = featureBounds(feature);
    if (!bounds) return;
    const pad = { top: 72, bottom: 72, left: 72, right: 72 };
    map.fitBounds(bounds, {
      padding: pad,
      duration: 700,
      maxZoom: Math.min(18.5, 16.8 + (zoomBoost || 0)),
      pitch: map.getPitch(),
      bearing: map.getBearing(),
      essential: true,
    });
  }

  function showPlot(plotNo, opts = {}) {
    const key = String(plotNo).replace(/\s+/g, "");
    const feature = state.sitePlotByNo[key];
    if (!feature) return false;
    const fid = feature.properties && feature.properties.fid;
    selectLayoutFeature(fid);
    state.selectedPlotNo = key;
    if (el.sitePlotNum) el.sitePlotNum.value = key;
    renderSitePinfo(feature);
    if (opts.fly !== false) {
      const boost = Math.max(0, Math.log2(state.siteExplorerZoom || 1));
      focusPlotGeometry(feature, boost);
    }
    return true;
  }

  function stepSitePlot(dir) {
    const list = state.sitePlotIndex;
    if (!list.length) return;
    let i = list.indexOf(String(state.selectedPlotNo));
    if (i < 0) i = 0;
    else i = (i + dir + list.length) % list.length;
    showPlot(list[i]);
  }

  // Selection styling matches Subhadra Mural Explorer (.hit.sel gold fill)
  const LAYOUT_FILL_COLOR = [
    "case",
    ["boolean", ["feature-state", "selected"], false],
    EXPLORER_GOLD,
    ["boolean", ["feature-state", "hover"], false],
    "rgba(255,255,255,0.55)",
    LAYOUT_COLOR,
  ];
  const LAYOUT_FILL_OPACITY = [
    "case",
    ["boolean", ["feature-state", "selected"], false],
    0.92,
    ["boolean", ["feature-state", "hover"], false],
    0.85,
    0.96,
  ];
  const LAYOUT_OUTLINE_COLOR = [
    "case",
    ["boolean", ["feature-state", "selected"], false],
    EXPLORER_GOLD_STROKE,
    LAYOUT_LINE_COLOR,
  ];
  const LAYOUT_OUTLINE_WIDTH = [
    "case",
    ["boolean", ["feature-state", "selected"], false],
    3.5,
    [
      "match",
      ["get", "category"],
      "road",
      1.2,
      "entrance",
      2.4,
      1.1,
    ],
  ];

  function applyLayoutLayers() {
    const commonVis = state.layoutOn ? "visible" : "none";

    if (map.getLayer(LAYOUT_FILL)) {
      map.setLayoutProperty(LAYOUT_FILL, "visibility", commonVis);
    }
    if (map.getLayer(LAYOUT_LINE)) {
      map.setLayoutProperty(LAYOUT_LINE, "visibility", commonVis);
    }
    if (map.getLayer(LAYOUT_HIGHLIGHT)) {
      map.setLayoutProperty(LAYOUT_HIGHLIGHT, "visibility", commonVis);
    }
    if (map.getLayer(LAYOUT_LABEL)) {
      map.setLayoutProperty(LAYOUT_LABEL, "visibility", commonVis);
    }
    if (map.getLayer(LAYOUT_LABEL_ZONE)) {
      map.setLayoutProperty(LAYOUT_LABEL_ZONE, "visibility", commonVis);
    }
    // Boundary KML / shadow / extrusions are not shown
    for (const id of [LAYOUT_SHADOW, LAYOUT_BOUNDARY, LAYOUT_EXTRUSION]) {
      if (!map.getLayer(id)) continue;
      map.setLayoutProperty(id, "visibility", "none");
    }
    if (el.layoutLegend) el.layoutLegend.hidden = !state.layoutOn;
    if (!state.layoutOn) {
      clearLayoutSelection();
      setSiteExplorerVisible(false);
    }
  }

  function bringLayoutToFront() {
    for (const id of [
      LAYOUT_FILL,
      LAYOUT_LINE,
      LAYOUT_HIGHLIGHT,
      LAYOUT_LABEL,
      LAYOUT_LABEL_ZONE,
    ]) {
      if (!map.getLayer(id)) continue;
      try {
        map.moveLayer(id);
      } catch (_) {
        /* ignore */
      }
    }
  }

  function ensureLayoutLayers(data) {
    const prepared = prepareLayoutData(data);
    const labelPts = buildPlotLabelPoints(prepared);
    indexSitePlots(prepared);
    state.layoutData = prepared;
    clearLayoutSelection();

    // Recreate source when promoteId is missing (needed for plot highlight)
    let needsPromoteRebuild = !map.getSource(LAYOUT_SOURCE);
    if (!needsPromoteRebuild) {
      try {
        const serial = map.getSource(LAYOUT_SOURCE).serialize();
        needsPromoteRebuild = !serial || !serial.promoteId;
      } catch (_) {
        needsPromoteRebuild = true;
      }
    }
    if (map.getSource(LAYOUT_SOURCE) && needsPromoteRebuild) {
      for (const id of [
        LAYOUT_FILL,
        LAYOUT_LINE,
        LAYOUT_HIGHLIGHT,
        LAYOUT_LABEL,
        LAYOUT_LABEL_ZONE,
        LAYOUT_SHADOW,
        LAYOUT_BOUNDARY,
        LAYOUT_EXTRUSION,
      ]) {
        if (map.getLayer(id)) {
          try {
            map.removeLayer(id);
          } catch (_) {
            /* ignore */
          }
        }
      }
      try {
        map.removeSource(LAYOUT_SOURCE);
      } catch (_) {
        /* ignore */
      }
      if (map.getSource(LAYOUT_LABEL_SOURCE)) {
        try {
          map.removeSource(LAYOUT_LABEL_SOURCE);
        } catch (_) {
          /* ignore */
        }
      }
      state.layoutHandlersBound = false;
    }

    if (!map.getSource(LAYOUT_SOURCE)) {
      map.addSource(LAYOUT_SOURCE, {
        type: "geojson",
        data: prepared,
        promoteId: "fid",
      });
    } else {
      map.getSource(LAYOUT_SOURCE).setData(prepared);
    }

    if (!map.getSource(LAYOUT_LABEL_SOURCE)) {
      map.addSource(LAYOUT_LABEL_SOURCE, {
        type: "geojson",
        data: labelPts,
        promoteId: "fid",
      });
    } else {
      map.getSource(LAYOUT_LABEL_SOURCE).setData(labelPts);
    }

    // Drop legacy boundary / shadow / extrusion layers if present
    for (const id of [LAYOUT_SHADOW, LAYOUT_BOUNDARY, LAYOUT_EXTRUSION]) {
      if (!map.getLayer(id)) continue;
      try {
        map.removeLayer(id);
      } catch (_) {
        /* ignore */
      }
    }

    if (!map.getLayer(LAYOUT_FILL)) {
      map.addLayer({
        id: LAYOUT_FILL,
        type: "fill",
        source: LAYOUT_SOURCE,
        filter: [
          "all",
          ["==", ["geometry-type"], "Polygon"],
          ["!=", ["get", "category"], "boundary"],
        ],
        layout: { visibility: "none" },
        paint: {
          "fill-color": LAYOUT_FILL_COLOR,
          "fill-opacity": LAYOUT_FILL_OPACITY,
        },
      });
    } else {
      map.setPaintProperty(LAYOUT_FILL, "fill-color", LAYOUT_FILL_COLOR);
      map.setPaintProperty(LAYOUT_FILL, "fill-opacity", LAYOUT_FILL_OPACITY);
    }

    if (!map.getLayer(LAYOUT_LINE)) {
      map.addLayer({
        id: LAYOUT_LINE,
        type: "line",
        source: LAYOUT_SOURCE,
        filter: ["!=", ["get", "category"], "boundary"],
        layout: {
          visibility: "none",
          "line-cap": "square",
          "line-join": "miter",
        },
        paint: {
          "line-color": LAYOUT_OUTLINE_COLOR,
          "line-width": LAYOUT_OUTLINE_WIDTH,
          "line-opacity": 1,
        },
      });
    } else {
      map.setPaintProperty(LAYOUT_LINE, "line-color", LAYOUT_OUTLINE_COLOR);
      map.setPaintProperty(LAYOUT_LINE, "line-width", LAYOUT_OUTLINE_WIDTH);
    }

    if (!map.getLayer(LAYOUT_HIGHLIGHT)) {
      map.addLayer({
        id: LAYOUT_HIGHLIGHT,
        type: "line",
        source: LAYOUT_SOURCE,
        filter: [
          "all",
          ["==", ["geometry-type"], "Polygon"],
          ["!=", ["get", "category"], "boundary"],
        ],
        layout: {
          visibility: "none",
          "line-cap": "square",
          "line-join": "miter",
        },
        paint: {
          "line-color": EXPLORER_GOLD_STROKE,
          "line-width": 4,
          "line-opacity": [
            "case",
            ["boolean", ["feature-state", "selected"], false],
            1,
            0,
          ],
        },
      });
    }

    if (!map.getLayer(LAYOUT_LABEL)) {
      map.addLayer({
        id: LAYOUT_LABEL,
        type: "symbol",
        source: LAYOUT_LABEL_SOURCE,
        minzoom: 14.2,
        layout: {
          visibility: "none",
          "text-field": ["to-string", ["get", "plotNo"]],
          "text-size": LAYOUT_LABEL_SIZE,
          "text-font": ["Noto Sans Bold"],
          "text-anchor": "center",
          "text-justify": "center",
          "text-allow-overlap": true,
          "text-ignore-placement": true,
          "text-padding": 0,
        },
        paint: {
          "text-color": [
            "case",
            ["boolean", ["feature-state", "selected"], false],
            "#12261f",
            "#1a1a1a",
          ],
          "text-halo-color": [
            "case",
            ["boolean", ["feature-state", "selected"], false],
            EXPLORER_GOLD,
            "#fff8e7",
          ],
          "text-halo-width": LAYOUT_LABEL_HALO,
        },
      });
    } else {
      map.setLayoutProperty(LAYOUT_LABEL, "text-field", [
        "to-string",
        ["get", "plotNo"],
      ]);
      map.setLayoutProperty(LAYOUT_LABEL, "text-size", LAYOUT_LABEL_SIZE);
      map.setLayoutProperty(LAYOUT_LABEL, "text-allow-overlap", true);
      map.setLayoutProperty(LAYOUT_LABEL, "text-ignore-placement", true);
      map.setPaintProperty(LAYOUT_LABEL, "text-halo-width", LAYOUT_LABEL_HALO);
      try {
        map.setLayerZoomRange(LAYOUT_LABEL, 14.2, 24);
      } catch (_) {
        /* ignore */
      }
      try {
        map.setLayoutProperty(LAYOUT_LABEL, "text-font", ["Noto Sans Bold"]);
      } catch (_) {
        /* ignore */
      }
    }

    if (!map.getLayer(LAYOUT_LABEL_ZONE)) {
      map.addLayer({
        id: LAYOUT_LABEL_ZONE,
        type: "symbol",
        source: LAYOUT_SOURCE,
        minzoom: 14.8,
        filter: [
          "in",
          ["get", "category"],
          [
            "literal",
            ["road", "open_space", "amenity", "entrance", "waterlogged"],
          ],
        ],
        layout: {
          visibility: "none",
          "text-field": [
            "match",
            ["get", "category"],
            "entrance",
            "SITE ENTRY",
            "waterlogged",
            "WATERLOGGED AREA",
            "open_space",
            [
              "case",
              ["!=", ["get", "area"], ""],
              ["concat", "OPEN SPACE\n", ["to-string", ["get", "area"]], " SQ.M."],
              "OPEN SPACE",
            ],
            "amenity",
            [
              "case",
              ["!=", ["get", "area"], ""],
              ["concat", "AMENITY PLOT\n", ["to-string", ["get", "area"]], " SQ.M."],
              "AMENITY PLOT",
            ],
            ["upcase", ["get", "name"]],
          ],
          "text-size": [
            "match",
            ["get", "category"],
            "road",
            10,
            "entrance",
            12,
            13,
          ],
          "text-anchor": "center",
          "text-justify": "center",
          "text-max-width": 10,
          "text-allow-overlap": false,
          "text-padding": 4,
        },
        paint: {
          "text-color": [
            "match",
            ["get", "category"],
            "entrance",
            "#b71c1c",
            "road",
            "#374151",
            "#1b5e20",
          ],
          "text-halo-color": "#ffffff",
          "text-halo-width": 1.5,
        },
      });
    }

    if (state.layoutHandlersBound) return;

    let hoverFid = null;
    const setHover = (fid) => {
      if (hoverFid != null && map.getSource(LAYOUT_SOURCE)) {
        try {
          map.setFeatureState(
            { source: LAYOUT_SOURCE, id: hoverFid },
            { hover: false }
          );
        } catch (_) {
          /* ignore */
        }
      }
      hoverFid = fid != null ? String(fid) : null;
      if (hoverFid != null) {
        try {
          map.setFeatureState(
            { source: LAYOUT_SOURCE, id: hoverFid },
            { hover: true }
          );
        } catch (_) {
          /* ignore */
        }
      }
    };

    map.on("mousemove", LAYOUT_FILL, (e) => {
      const f = e.features && e.features[0];
      map.getCanvas().style.cursor = f ? "pointer" : "";
      const fid =
        f && (f.id != null ? f.id : f.properties && f.properties.fid);
      if (fid != null && String(fid) !== hoverFid) setHover(fid);
    });
    map.on("mouseleave", LAYOUT_FILL, () => {
      map.getCanvas().style.cursor = "";
      setHover(null);
    });
    map.on("click", LAYOUT_FILL, (e) => {
      const f = e.features && e.features[0];
      if (!f) return;
      const p = f.properties || {};
      if (p.category === "plot" && p.plotNo) {
        // Keep full plan in view (like the explorer screenshot); zoom via toolbar
        showPlot(p.plotNo, { fly: false });
        return;
      }
      const fid =
        f.id != null
          ? f.id
          : p.fid != null
            ? p.fid
            : null;
      selectLayoutFeature(fid);
      state.selectedPlotNo = null;
      renderSitePinfo(f);
    });
    state.layoutHandlersBound = true;
  }

  function wireSiteExplorer() {
    if (el.siteExit) {
      el.siteExit.addEventListener("click", () => {
        if (state.activeSiteId) setActiveSite(state.activeSiteId);
      });
    }
    if (!el.siteFind) return;
    el.siteFind.addEventListener("submit", (e) => {
      e.preventDefault();
      const n = el.sitePlotNum && el.sitePlotNum.value;
      if (!n) return;
      if (!showPlot(n)) {
        if (el.sitePlotNum) {
          el.sitePlotNum.setCustomValidity(
            `Enter a plot number from the active site`
          );
          el.sitePlotNum.reportValidity();
        }
      } else if (el.sitePlotNum) {
        el.sitePlotNum.setCustomValidity("");
      }
    });
    if (el.sitePlotNum) {
      el.sitePlotNum.addEventListener("input", () => {
        el.sitePlotNum.setCustomValidity("");
      });
    }
    if (el.sitePrev) el.sitePrev.addEventListener("click", () => stepSitePlot(-1));
    if (el.siteNext) el.siteNext.addEventListener("click", () => stepSitePlot(1));
    if (el.siteZin) {
      el.siteZin.addEventListener("click", () => {
        state.siteExplorerZoom = Math.min(4, (state.siteExplorerZoom || 1) * 1.6);
        if (state.selectedPlotNo) showPlot(state.selectedPlotNo, { fly: true });
        else map.easeTo({ zoom: Math.min(18.5, map.getZoom() + 0.7), duration: 400 });
      });
    }
    if (el.siteZout) {
      el.siteZout.addEventListener("click", () => {
        state.siteExplorerZoom = Math.max(1, (state.siteExplorerZoom || 1) / 1.6);
        if (state.selectedPlotNo) showPlot(state.selectedPlotNo, { fly: true });
        else map.easeTo({ zoom: Math.max(12, map.getZoom() - 0.7), duration: 400 });
      });
    }
  }

  function getSiteById(id) {
    return SITES.find((s) => s.id === id) || null;
  }

  function syncSiteButtons() {
    if (!el.sitesList) return;
    const buttons = el.sitesList.querySelectorAll(".site-btn");
    for (const btn of buttons) {
      const id = btn.getAttribute("data-site-id");
      const on = id === state.activeSiteId;
      btn.setAttribute("aria-pressed", on ? "true" : "false");
      btn.classList.toggle("is-active", on);
    }
  }

  async function loadSiteMeta(site) {
    if (!site?.metaUrl) return {};
    try {
      const res = await fetch(site.metaUrl);
      if (!res.ok) return {};
      return (await res.json()) || {};
    } catch (_) {
      return {};
    }
  }

  async function loadSiteAllotment(site) {
    if (!site?.allotmentUrl) return { ...ALLOTMENT_DEFAULT, plots: {} };
    try {
      const res = await fetch(site.allotmentUrl);
      if (!res.ok) return { ...ALLOTMENT_DEFAULT, plots: {} };
      const data = (await res.json()) || {};
      return {
        labels: { ...ALLOTMENT_DEFAULT.labels, ...(data.labels || {}) },
        colors: { ...ALLOTMENT_DEFAULT.colors, ...(data.colors || {}) },
        plots: data.plots || {},
      };
    } catch (_) {
      return { ...ALLOTMENT_DEFAULT, plots: {} };
    }
  }

  function syncAllotmentLegend(site) {
    const hasAllot =
      !!(site?.allotmentUrl && Object.keys(state.siteAllotment?.plots || {}).length);
    const c = state.siteAllotment?.colors || ALLOTMENT_DEFAULT.colors;
    const l = state.siteAllotment?.labels || ALLOTMENT_DEFAULT.labels;

    const legend = el.layoutLegend;
    if (legend) {
      const title = legend.querySelector(".legend-title");
      const grid = legend.querySelector(".legend-grid");
      if (grid) {
        if (hasAllot) {
          if (title) title.textContent = "Allotment key";
          grid.innerHTML = `
            <span><i style="background:${c.reservation}"></i>${l.reservation}</span>
            <span><i style="background:${c.existing_villa}"></i>${l.existing_villa}</span>
            <span><i style="background:${c.sold_out}"></i>${l.sold_out}</span>
            <span><i style="background:${c.not_for_sale}"></i>${l.not_for_sale}</span>
            <span><i style="background:${c.available}"></i>${l.available}</span>
            <span><i style="background:#a8a8a8"></i>Road</span>
            <span><i style="background:#4caf50"></i>Open space</span>
          `;
        } else {
          if (title) title.textContent = "Layout key";
          grid.innerHTML = `
            <span><i style="background:#efe2c3"></i>Plots</span>
            <span><i style="background:#a8a8a8"></i>Road</span>
            <span><i style="background:#4caf50"></i>Open space</span>
            <span><i style="background:#66bb6a"></i>Amenity</span>
            <span><i style="background:#4fc3f7"></i>Waterlogged</span>
            <span><i style="background:#e53935"></i>Site entry</span>
          `;
        }
      }
    }

    if (el.allotmentLegend && el.allotmentLegendGrid) {
      el.allotmentLegend.hidden = !hasAllot;
      if (hasAllot) {
        el.allotmentLegendGrid.innerHTML = `
          <span><i style="background:${c.reservation}"></i>${l.reservation}</span>
          <span><i style="background:${c.existing_villa}"></i>${l.existing_villa}</span>
          <span><i style="background:${c.sold_out}"></i>${l.sold_out}</span>
          <span><i style="background:${c.not_for_sale}"></i>${l.not_for_sale}</span>
          <span><i style="background:${c.available}"></i>${l.available}</span>
        `;
      }
    }
  }

  async function loadSiteGeoJson(site) {
    if (!site) return false;
    if (state.siteCache[site.id]) {
      const cached = state.siteCache[site.id];
      state.layoutData = cached.data;
      state.layoutBounds = cached.bounds;
      state.sitePlotMeta = cached.meta || {};
      state.siteAllotment = cached.allotment || {
        ...ALLOTMENT_DEFAULT,
        plots: {},
      };
      ensureLayoutLayers(cached.data);
      state.layoutLoaded = true;
      syncAllotmentLegend(site);
      return true;
    }
    if (state.layoutLoading) return false;

    state.layoutLoading = true;
    setLayoutStatus("Loading…");

    try {
      const res = await fetch(site.url);
      if (!res.ok) throw new Error(`Site HTTP ${res.status}`);
      const data = await res.json();
      const count = data.features?.length || 0;
      if (!count) throw new Error("No site features");

      const meta = await loadSiteMeta(site);
      const allotment = await loadSiteAllotment(site);
      const bounds = computePlotsBounds(data);
      state.siteCache[site.id] = { data, bounds, count, meta, allotment };
      state.layoutData = data;
      state.layoutBounds = bounds;
      state.sitePlotMeta = meta;
      state.siteAllotment = allotment;
      syncAllotmentLegend(site);
      ensureLayoutLayers(data);
      state.layoutLoaded = true;
      return true;
    } catch (err) {
      console.error("Failed to load site", site.id, err);
      setLayoutStatus("Failed");
      return false;
    } finally {
      state.layoutLoading = false;
    }
  }

  async function setActiveSite(siteId) {
    // Clicking the active site again clears it
    if (state.activeSiteId === siteId) {
      state.activeSiteId = null;
      state.layoutOn = false;
      state.siteExplorerZoom = 1;
      applyLayoutLayers();
      applyAoiVisibility();
      syncSiteButtons();
      setLayoutStatus("None");
      await setSiteExplorerVisible(false);
      return;
    }

    const site = getSiteById(siteId);
    if (!site) return;

    setLayoutStatus("Loading…");
    const ok = await loadSiteGeoJson(site);
    if (!ok) {
      state.activeSiteId = null;
      state.layoutOn = false;
      applyLayoutLayers();
      applyAoiVisibility();
      syncSiteButtons();
      await setSiteExplorerVisible(false);
      return;
    }

    state.activeSiteId = site.id;
    state.layoutOn = true;
    state.siteExplorerZoom = 1;
    applyLayoutLayers();
    applyAoiVisibility();
    bringLayoutToFront();
    syncSiteButtons();
    await setSiteExplorerVisible(true);

    const cached = state.siteCache[site.id];
    const count = cached?.count || state.layoutData?.features?.length || 0;
    setLayoutStatus(`${site.label} · ${count}`);

    // Wait for layout/resize into site-mode, then fit whole site plan
    requestAnimationFrame(() => {
      map.resize();
      if (state.layoutBounds) {
        map.fitBounds(state.layoutBounds, {
          padding: { top: 48, bottom: 48, left: 48, right: 48 },
          duration: 900,
          pitch: map.getPitch(),
          bearing: map.getBearing(),
          essential: true,
          maxZoom: 16.8,
        });
      }
      const plots = state.sitePlotIndex;
      if (plots.length) {
        const prefer = plots.includes("6")
          ? "6"
          : plots.includes("28")
            ? "28"
            : plots[Math.floor(plots.length / 2)];
        // Select plot for right panel without zooming away from full plan first
        showPlot(prefer, { fly: false });
      } else {
        renderSitePinfo(null);
      }
    });
  }

  function wireSiteButtons() {
    if (!el.sitesList) return;
    el.sitesList.addEventListener("click", (e) => {
      const btn = e.target.closest(".site-btn");
      if (!btn) return;
      const id = btn.getAttribute("data-site-id");
      if (id) setActiveSite(id);
    });
  }

  function applyTerrain() {
    ensureTerrainSource();
    if (!state.terrainOn) {
      map.setTerrain(null);
      return;
    }

    // Always use AWS terrarium for globe terrain. The local Subhadra DEM is only
    // ~23×23 and breaks the view (camera underground → black screen) if used here.
    map.setTerrain({ source: TERRAIN_SOURCE, exaggeration: 1.0 });
  }

  function setDemStatus(text) {
    if (el.demStatus) el.demStatus.textContent = text;
  }

  // Lowest band (was bright green) is fully transparent
  const DEM_GREEN_HIDE_T = 0.22;

  function elevToColor(t) {
    // Visible ramp starts after the transparent low band: yellow → orange → red → purple
    const stops = [
      [0, [241, 196, 15]],
      [0.35, [230, 126, 34]],
      [0.65, [231, 76, 60]],
      [1, [142, 68, 173]],
    ];
    for (let i = 0; i < stops.length - 1; i++) {
      const [t0, c0] = stops[i];
      const [t1, c1] = stops[i + 1];
      if (t >= t0 && t <= t1) {
        const u = (t - t0) / (t1 - t0 || 1);
        return [
          Math.round(c0[0] + (c1[0] - c0[0]) * u),
          Math.round(c0[1] + (c1[1] - c0[1]) * u),
          Math.round(c0[2] + (c1[2] - c0[2]) * u),
        ];
      }
    }
    return stops[stops.length - 1][1];
  }

  function sampleDem(lng, lat, meta) {
    const { west, south, east, north, width, height, data } = meta;
    if (lng < west || lng > east || lat < south || lat > north) return null;
    const x = ((lng - west) / (east - west)) * (width - 1);
    const y = ((north - lat) / (north - south)) * (height - 1);
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const x1 = Math.min(width - 1, x0 + 1);
    const y1 = Math.min(height - 1, y0 + 1);
    const tx = x - x0;
    const ty = y - y0;
    const v00 = data[y0 * width + x0];
    const v10 = data[y0 * width + x1];
    const v01 = data[y1 * width + x0];
    const v11 = data[y1 * width + x1];
    if (![v00, v10, v01, v11].every(Number.isFinite)) return null;
    return (
      v00 * (1 - tx) * (1 - ty) +
      v10 * tx * (1 - ty) +
      v01 * (1 - tx) * ty +
      v11 * tx * ty
    );
  }

  function encodeTerrarium(elev) {
    const v = elev + 32768;
    const r = Math.floor(v / 256);
    const g = Math.floor(v % 256);
    const b = Math.floor((v - r * 256 - g) * 256);
    return [r, g, Math.max(0, Math.min(255, b))];
  }

  function demOverlayDataUrl(meta, outSize = 256) {
    const canvas = document.createElement("canvas");
    canvas.width = outSize;
    canvas.height = outSize;
    const ctx = canvas.getContext("2d");
    const img = ctx.createImageData(outSize, outSize);
    const { west, south, east, north, min, max } = meta;
    const span = max - min || 1;

    for (let row = 0; row < outSize; row++) {
      const lat = north - ((row + 0.5) / outSize) * (north - south);
      for (let col = 0; col < outSize; col++) {
        const lng = west + ((col + 0.5) / outSize) * (east - west);
        const elev = sampleDem(lng, lat, meta);
        const i = (row * outSize + col) * 4;
        if (elev == null) {
          img.data[i + 3] = 0;
          continue;
        }
        const t = (elev - min) / span;
        // Hide former bright-green low elevations completely
        if (t <= DEM_GREEN_HIDE_T) {
          img.data[i + 3] = 0;
          continue;
        }
        const tVis = (t - DEM_GREEN_HIDE_T) / (1 - DEM_GREEN_HIDE_T);
        const [r, g, b] = elevToColor(tVis);
        img.data[i] = r;
        img.data[i + 1] = g;
        img.data[i + 2] = b;
        img.data[i + 3] = 210;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas.toDataURL("image/png");
  }

  function tileXyzToBBox(z, x, y) {
    const n = Math.PI - (2 * Math.PI * y) / Math.pow(2, z);
    const north = (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
    const n2 = Math.PI - (2 * Math.PI * (y + 1)) / Math.pow(2, z);
    const south =
      (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n2) - Math.exp(-n2)));
    const west = (x / Math.pow(2, z)) * 360 - 180;
    const east = ((x + 1) / Math.pow(2, z)) * 360 - 180;
    return { west, south, east, north };
  }

  function renderTerrariumTile(z, x, y, meta) {
    const size = 256;
    const bbox = tileXyzToBBox(z, x, y);
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const img = ctx.createImageData(size, size);

    // Outside DEM: encode a flat mid elevation so edges don't explode
    const flat = meta.min;
    for (let row = 0; row < size; row++) {
      const lat =
        bbox.north - ((row + 0.5) / size) * (bbox.north - bbox.south);
      for (let col = 0; col < size; col++) {
        const lng = bbox.west + ((col + 0.5) / size) * (bbox.east - bbox.west);
        let elev = sampleDem(lng, lat, meta);
        if (elev == null) elev = flat;
        const [r, g, b] = encodeTerrarium(elev);
        const i = (row * size + col) * 4;
        img.data[i] = r;
        img.data[i + 1] = g;
        img.data[i + 2] = b;
        img.data[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  function ensureDemProtocol() {
    if (state.demProtocolReady) return;
    if (typeof maplibregl.addProtocol !== "function") return;

    maplibregl.addProtocol(DEM_PROTOCOL, (params) => {
      return new Promise((resolve, reject) => {
        try {
          const meta = state.demMeta;
          if (!meta) {
            reject(new Error("DEM not loaded"));
            return;
          }
          const url = params.url.replace(`${DEM_PROTOCOL}://`, "");
          const parts = url.split("/").map(Number);
          const z = parts[0];
          const x = parts[1];
          const y = parts[2];
          const canvas = renderTerrariumTile(z, x, y, meta);
          canvas.toBlob((blob) => {
            if (!blob) {
              reject(new Error("DEM tile encode failed"));
              return;
            }
            blob.arrayBuffer().then((data) => resolve({ data }));
          }, "image/png");
        } catch (err) {
          reject(err);
        }
      });
    });
    state.demProtocolReady = true;
  }

  function ensureDemMapSources(meta, overlayUrl) {
    const { west, south, east, north } = meta;

    if (map.getLayer(DEM_OVERLAY_LAYER)) map.removeLayer(DEM_OVERLAY_LAYER);
    if (map.getSource(DEM_OVERLAY_SOURCE)) map.removeSource(DEM_OVERLAY_SOURCE);

    map.addSource(DEM_OVERLAY_SOURCE, {
      type: "image",
      url: overlayUrl,
      coordinates: [
        [west, north],
        [east, north],
        [east, south],
        [west, south],
      ],
    });

    const beforeId =
      state.satelliteBeforeId && map.getLayer(state.satelliteBeforeId)
        ? state.satelliteBeforeId
        : undefined;

    map.addLayer(
      {
        id: DEM_OVERLAY_LAYER,
        type: "raster",
        source: DEM_OVERLAY_SOURCE,
        layout: { visibility: "none" },
        paint: {
          "raster-opacity": 0.72,
          "raster-fade-duration": 0,
        },
      },
      beforeId
    );

    ensureDemProtocol();
    if (map.getSource(DEM_TERRAIN_SOURCE)) {
      try {
        const terrain = map.getTerrain && map.getTerrain();
        if (terrain && terrain.source === DEM_TERRAIN_SOURCE) {
          map.setTerrain(null);
        }
      } catch (_) {
        /* ignore */
      }
      map.removeSource(DEM_TERRAIN_SOURCE);
    }
    map.addSource(DEM_TERRAIN_SOURCE, {
      type: "raster-dem",
      tiles: [`${DEM_PROTOCOL}://{z}/{x}/{y}`],
      tileSize: 256,
      maxzoom: 18,
      encoding: "terrarium",
      bounds: [west, south, east, north],
      attribution: "Subhadra DEM",
    });
  }

  async function loadDemFromTiff() {
    if (state.demLoading) return false;

    // Rebuild overlay from cached raster when already loaded
    if (state.demLoaded && state.demMeta) {
      const overlayUrl = demOverlayDataUrl(state.demMeta, 256);
      ensureDemMapSources(state.demMeta, overlayUrl);
      return true;
    }

    state.demLoading = true;
    setDemStatus("Loading…");

    try {
      if (!window.GeoTIFF) throw new Error("GeoTIFF library missing");
      const tiff = await GeoTIFF.fromUrl(DEM_URL);
      const image = await tiff.getImage();
      const width = image.getWidth();
      const height = image.getHeight();
      const bbox = image.getBoundingBox(); // [west, south, east, north]
      const rasters = await image.readRasters();
      const data = rasters[0];

      let min = Infinity;
      let max = -Infinity;
      for (let i = 0; i < data.length; i++) {
        const v = data[i];
        if (!Number.isFinite(v)) continue;
        if (v < min) min = v;
        if (v > max) max = v;
      }

      const meta = {
        west: bbox[0],
        south: bbox[1],
        east: bbox[2],
        north: bbox[3],
        width,
        height,
        min,
        max,
        data,
      };
      state.demMeta = meta;

      const overlayUrl = demOverlayDataUrl(meta, 256);
      ensureDemMapSources(meta, overlayUrl);

      state.demLoaded = true;
      setDemStatus(
        `${width}×${height} · ${Math.round(min)}–${Math.round(max)} m`
      );
      return true;
    } catch (err) {
      console.error("Failed to load DEM", err);
      setDemStatus("Failed");
      return false;
    } finally {
      state.demLoading = false;
    }
  }

  function applyDemOverlay() {
    if (!map.getLayer(DEM_OVERLAY_LAYER)) return;
    map.setLayoutProperty(
      DEM_OVERLAY_LAYER,
      "visibility",
      state.demOn ? "visible" : "none"
    );
  }

  async function setDemVisible(on) {
    state.demOn = on;
    if (!on) {
      applyDemOverlay();
      if (state.mode === "3d") applyTerrain();
      setDemStatus(state.demLoaded ? "Hidden" : "Off");
      return;
    }

    const ok = await loadDemFromTiff();
    if (!ok) {
      el.chkDem.checked = false;
      state.demOn = false;
      return;
    }

    applyDemOverlay();
    if (map.getLayer(DEM_OVERLAY_LAYER)) {
      try {
        map.moveLayer(DEM_OVERLAY_LAYER);
      } catch (_) {
        /* ignore */
      }
    }

    if (state.mode === "3d" && state.terrainOn) applyTerrain();

    const m = state.demMeta;
    if (m) {
      map.fitBounds(
        [
          [m.west, m.south],
          [m.east, m.north],
        ],
        {
          padding: AOI_FIT_PADDING,
          duration: 900,
          pitch: map.getPitch(),
          bearing: map.getBearing(),
          essential: true,
          maxZoom: 17,
        }
      );
    }
  }

  function ensureSatellite() {
    // Esri often returns "Map data not yet available" past ~17–18 here.
    // Cap source maxzoom so MapLibre overzooms (scales) the last good tiles
    // instead of requesting empty high-z tiles.
    const SAT_MAXZOOM = 17;

    if (!map.getSource(SATELLITE_SOURCE)) {
      map.addSource(SATELLITE_SOURCE, {
        type: "raster",
        tiles: [
          "https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        ],
        tileSize: 256,
        minzoom: 0,
        maxzoom: SAT_MAXZOOM,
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
      // No maxzoom on the layer → overzooms past source maxzoom
      map.addLayer(
        {
          id: SATELLITE_LAYER,
          type: "raster",
          source: SATELLITE_SOURCE,
          minzoom: 0,
          layout: { visibility: "visible" },
          paint: {
            "raster-opacity": 0,
            "raster-fade-duration": 0,
            "raster-resampling": "linear",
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
    if (state.contourOn) {
      bringContoursToFront();
      applyContours();
    }
    if (state.demOn) applyDemOverlay();
    if (state.layoutOn) {
      applyLayoutLayers();
      bringLayoutToFront();
    }

    // Pitch into 3D from the current view — do not zoom in further (that was
    // clipping the camera into terrain and turning the screen black).
    const zoom3d = Math.min(map.getZoom(), VIEW_3D.maxZoom);
    map.easeTo({
      center: map.getCenter(),
      zoom: zoom3d,
      pitch: VIEW_3D.pitch,
      bearing: VIEW_3D.bearing,
      duration: 1000,
      essential: true,
    });

    // Enable terrain after the camera starts moving (avoids one-frame black flash)
    map.once("moveend", () => {
      if (state.mode !== "3d") return;
      applyTerrain();
      // Nudge zoom out slightly if terrain still pushes camera underground
      if (map.getZoom() > VIEW_3D.maxZoom) {
        map.easeTo({ zoom: VIEW_3D.maxZoom, duration: 400, essential: true });
      }
    });

    map.once("idle", () => {
      if (state.buildingsReady) setBuildingsStatus("Ready");
      if (state.plotsOn) bringPlotsToFront();
      if (state.contourOn) bringContoursToFront();
      if (state.layoutOn) bringLayoutToFront();
    });
  }

  function exit3D() {
    state.mode = "2d";
    el.btnBack.classList.remove("visible");
    el.btnEnter.classList.remove("hidden");
    setBuildingsStatus("2D");

    map.setTerrain(null);
    setBuildingLayersVisible(false);
    if (state.layoutOn) applyLayoutLayers();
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

  el.chkContour.addEventListener("change", () => {
    setContoursVisible(el.chkContour.checked);
  });

  el.chkDem.addEventListener("change", () => {
    setDemVisible(el.chkDem.checked);
  });

  wireSiteButtons();
  wireSiteExplorer();
  if (window.SiteExplorer?.init) window.SiteExplorer.init();

  map.on("load", () => {
    findLayerAnchors();
    detectBuildingSource();
    ensureTerrainSource();
    addAoiLayers();
    // Apply satellite on first paint (checkbox can be on before any toggle)
    ensureSatellite();
    if (state.satelliteOn) fadeSatellite(true);
    else setSatelliteOpacity(0);
    ensureLulc();
    if (state.lulcOn) fadeLulc(true);
    fitToAoi({ duration: 0, pitch: 0, bearing: 0, maxZoom: 18 });
    setPlotsStatus("Off");
    setContourStatus("Off");
    setDemStatus("Off");
    setLayoutStatus("None");
    syncSiteButtons();

    window.addEventListener("resize", () => map.resize());
  });

  // Expose for debugging
  window.__map3d = {
    map,
    state,
    enter3D,
    exit3D,
    setPlotsVisible,
    setContoursVisible,
    setDemVisible,
    setActiveSite,
    showPlot,
    SITES,
  };
})();
