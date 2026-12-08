const fs = require("fs");

const kmlPath = __dirname + "/Bhilmal_full_village_plots_owners.kml";
const outPath = __dirname + "/bhilmal-plots.geojson";
const xml = fs.readFileSync(kmlPath, "utf8");

function text(block, tag) {
  const m = block.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`));
  return m ? m[1].trim() : "";
}

function stripCdata(s) {
  return s.replace(/<!\[CDATA\[|\]\]>/g, "").trim();
}

function parseCoords(str) {
  return str
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((p) => {
      const [lng, lat] = p.split(",").map(Number);
      return [lng, lat];
    })
    .filter((c) => Number.isFinite(c[0]) && Number.isFinite(c[1]));
}

function fieldFromDesc(desc, label) {
  const flat = desc.replace(/\n/g, "");
  const re = new RegExp(
    `${label.replace(".", "\\.")}</td><td>([\\s\\S]*?)</td>`
  );
  const m = flat.match(re);
  return m ? m[1].replace(/<[^>]+>/g, "").trim() : "";
}

const placemarks = [...xml.matchAll(/<Placemark>([\s\S]*?)<\/Placemark>/g)].map(
  (m) => m[1]
);

const features = [];

for (const pm of placemarks) {
  const name = stripCdata(text(pm, "name"));
  const description = stripCdata(text(pm, "description"));
  const plotNo = (pm.match(/name="plotNo"><value>(.*?)<\/value>/) || [])[1] || "";
  const villageCode =
    (pm.match(/name="villageCode"><value>(.*?)<\/value>/) || [])[1] || "";
  const owner =
    fieldFromDesc(description, "Owner") ||
    (name.includes("—") ? name.split("—").slice(1).join("—").trim() : "");
  const surveyNo = fieldFromDesc(description, "Survey No.") || plotNo;
  const khataNo = fieldFromDesc(description, "Khata No.");
  const totalArea = fieldFromDesc(description, "Total Area");
  const potKharaba = fieldFromDesc(description, "Pot kharaba");

  const polygons = [...pm.matchAll(/<Polygon>([\s\S]*?)<\/Polygon>/g)].map(
    (m) => m[1]
  );

  for (const poly of polygons) {
    const outerMatch = poly.match(
      /<outerBoundaryIs>[\s\S]*?<coordinates>([\s\S]*?)<\/coordinates>/
    );
    if (!outerMatch) continue;
    const outerRing = parseCoords(outerMatch[1]);
    if (outerRing.length < 3) continue;

    const inners = [
      ...poly.matchAll(
        /<innerBoundaryIs>[\s\S]*?<coordinates>([\s\S]*?)<\/coordinates>/g
      ),
    ].map((m) => parseCoords(m[1]));

    features.push({
      type: "Feature",
      properties: {
        name,
        plotNo,
        villageCode,
        owner,
        surveyNo,
        khataNo,
        totalArea,
        potKharaba,
      },
      geometry: {
        type: "Polygon",
        coordinates: [outerRing, ...inners],
      },
    });
  }
}

const gj = {
  type: "FeatureCollection",
  name: "Bhilmal village plots",
  features,
};

fs.writeFileSync(outPath, JSON.stringify(gj));
console.log(`Wrote ${features.length} features -> ${outPath}`);
