// Pixel rings are built once. A fixed texture keeps hover and progress updates stable.
const stages = ["iron", "copper", "oxide", "deep", "active", "steel"];
const colors = [
  ["#243145", "#3a506b", "#617c9d", "#9ab3cf"],
  ["#c05923", "#ea7836", "#ffac66", "#ffe1ab"],
  ["#96321b", "#bf471f", "#e76930", "#ffad67"],
  ["#5d2020", "#8b2b20", "#b54926", "#eb7638"],
  ["#dc6906", "#f6a811", "#ffd436", "#fff798"],
  ["#94a3b8", "#cbd5e1", "#e2e8f0", "#f8fafc"],
];
function disc(kind: string, k: number) {
  const paths = ["", "", "", "", "", ""];
  for (let y = -11; y <= 11; y++)
    for (let x = -11; x <= 11; x++) {
      const d = x * x + y * y;
      if (d > 121) continue;
      let tone = 0;
      if (d > 100) tone = k === 5 ? 5 : 4;
      else if (d > 67) tone = x + y < -12 ? 3 : x + y < 0 ? 2 : 1;
      else if (kind === "steel") tone = Math.floor((x + y + 24) / 4) % 4;
      else if (kind === "deep" || kind === "oxide") {
        const hash = Math.abs(Math.sin(x * 43 + y * 79) * 4321) % 1;
        if (hash < (k === 3 ? 0.3 : 0.14)) tone = hash < 0.09 ? 2 : 1;
      }
      paths[tone] += "M" + (x + 11) + " " + (y + 11) + "h1v1h-1z";
    }
  return paths.map(
    (d, i) =>
      d && (
        <path key={i} d={d} fill={[...colors[k], "#070c15", "#fbbf24"][i]} />
      ),
  );
}
const faces = stages.map(disc);
export function MapDisc({
  kind,
  n,
  checked,
}: {
  kind: string;
  n: number;
  checked: boolean;
}) {
  return (
    <span className={"map-disc " + kind} aria-hidden>
      <svg viewBox="0 0 23 23" shapeRendering="crispEdges">
        {faces[stages.indexOf(kind)]}
      </svg>
      <b>{n}</b>
      {checked && (
        <svg
          className="map-check"
          viewBox="0 0 11 9"
          shapeRendering="crispEdges"
        >
          <path
            d="M1 4h2v2h2V4h2V2h2V1h1"
            stroke="#080d17"
            strokeWidth="4"
            fill="none"
          />
          <path
            d="M1 4h2v2h2V4h2V2h2V1h1"
            stroke="#ffd232"
            strokeWidth="2"
            fill="none"
          />
        </svg>
      )}
    </span>
  );
}
