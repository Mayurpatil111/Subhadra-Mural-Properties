const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "layouts", "Subhadra Tranquill");
const outPath = path.join(__dirname, "layout.geojson");

function classify(fileName, placemarkName) {
  const s = `${fileName} ${placemarkName}`.toLowerCase();
  if (s.includes("road")) return "road";
  if (s.includes("waterlog") || s.includes("water log") || s.includes("water"))
    return "waterlogged";
  if (s.includes("amenity")) return "amenity";
  if (s.includes("entrance")) return "entrance";
  if (s.includes("open space") || s.includes("openspace")) return "open_space";
  // Skip site outline KML
  if (s.includes("tranquil") && !s.includes("plot")) return null;
  if (s.includes("plot")) return "plot";
  return "other";
}

function parseCoords(text) {
  return text
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((pair) => {
      const [lng, lat] = pair.split(",").map(Number);
      return [lng, lat];
    })
    .filter((c) => Number.isFinite(c[0]) && Number.isFinite(c[1]));
}

function extractPlotNo(name) {
  const m = String(name).match(/(\d+(?:\s*&\s*\d+)?)/);
  return m ? m[1].replace(/\s+/g, "") : "";
}

function extractArea(desc) {
  if (!desc) return "";
  const m = String(desc).match(/([\d.]+)\s*SQ/i);
  return m ? m[1] : String(desc).trim();
}

const files = fs.readdirSync(root).filter((f) => f.toLowerCase().endsWith(".kml"));
const features = [];
const counts = {};

for (const file of files) {
  const xml = fs.readFileSync(path.join(root, file), "utf8");
  const placemarks = [...xml.matchAll(/<Placemark>([\s\S]*?)<\/Placemark>/g)].map(
    (m) => m[1]
  );

  for (const pm of placemarks) {
    const nameMatch = pm.match(/<name>([\s\S]*?)<\/name>/);
    const descMatch = pm.match(/<description>([\s\S]*?)<\/description>/);
    const name = (nameMatch ? nameMatch[1] : file)
      .replace(/<!\[CDATA\[|\]\]>/g, "")
      .trim();
    const description = descMatch
      ? descMatch[1].replace(/<!\[CDATA\[|\]\]>/g, "").trim()
      : "";
    const category = classify(file, name);
    if (!category) continue;
    counts[category] = (counts[category] || 0) + 1;

    const polygons = [...pm.matchAll(/<Polygon>([\s\S]*?)<\/Polygon>/g)].map(
      (m) => m[1]
    );
    for (const poly of polygons) {
      const outerMatch = poly.match(
        /<outerBoundaryIs>[\s\S]*?<coordinates>([\s\S]*?)<\/coordinates>/
      );
      if (!outerMatch) continue;
      const outer = parseCoords(outerMatch[1]);
      if (outer.length < 3) continue;

      const inners = [
        ...poly.matchAll(
          /<innerBoundaryIs>[\s\S]*?<coordinates>([\s\S]*?)<\/coordinates>/g
        ),
      ]
        .map((m) => parseCoords(m[1]))
        .filter((r) => r.length >= 3);

      features.push({
        type: "Feature",
        properties: {
          name,
          file,
          category,
          plotNo: extractPlotNo(name),
          area: extractArea(description),
          description,
        },
        geometry: {
          type: "Polygon",
          coordinates: [outer, ...inners],
        },
      });
    }

    const lines = [...pm.matchAll(/<LineString>([\s\S]*?)<\/LineString>/g)].map(
      (m) => m[1]
    );
    for (const ls of lines) {
      const cMatch = ls.match(/<coordinates>([\s\S]*?)<\/coordinates>/);
      if (!cMatch) continue;
      const coords = parseCoords(cMatch[1]);
      if (coords.length < 2) continue;
      features.push({
        type: "Feature",
        properties: {
          name,
          file,
          category,
          plotNo: extractPlotNo(name),
          area: extractArea(description),
          description,
        },
        geometry: { type: "LineString", coordinates: coords },
      });
    }
  }
}

const gj = {
  type: "FeatureCollection",
  name: "Subhadra Tranquill Layout",
  features,
};

fs.writeFileSync(outPath, JSON.stringify(gj));
console.log("Wrote", features.length, "features ->", outPath);
console.log("Counts:", counts);
