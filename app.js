const svg = document.getElementById("chart");
const data = window.EXHIBIT7_DATA;

const width = 1357;
const height = 816;
const margin = { top: 26, right: 104, bottom: 112, left: 92 };
const plotWidth = width - margin.left - margin.right;
const plotHeight = height - margin.top - margin.bottom;
const plotLeft = margin.left;
const plotTop = margin.top;
const plotRight = plotLeft + plotWidth;
const plotBottom = plotTop + plotHeight;

const xMin = 0;
const xMax = 0.35;
const leftYMin = 0;
const leftYMax = 0.2;
const rightYMin = -0.15;
const rightYMax = 0.15;

const xScale = (v) => plotLeft + ((v - xMin) / (xMax - xMin)) * plotWidth;
const leftYScale = (v) => plotBottom - ((v - leftYMin) / (leftYMax - leftYMin)) * plotHeight;
const rightYScale = (v) => plotBottom - ((v - rightYMin) / (rightYMax - rightYMin)) * plotHeight;
const formatPercent = (v, digits = 1) => `${(v * 100).toFixed(digits)}%`;

const make = (name, attrs = {}, parent = svg) => {
  const node = document.createElementNS("http://www.w3.org/2000/svg", name);
  Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
  parent.appendChild(node);
  return node;
};

const linePath = (points) => `M ${points.map(([x, y]) => `${x},${y}`).join(" L ")}`;

// Each series uses its own volatility values for x
const assetSeries = data.asset.map((d) => ({ ...d, x: xScale(d.vol), y: leftYScale(d.ret) }));
const c13Series = data.coupon13.map((d) => ({ ...d, x: xScale(d.vol), y: rightYScale(d.ret) }));
const c10Series = data.coupon10.map((d) => ({ ...d, x: xScale(d.vol), y: rightYScale(d.ret) }));
const c7Series = data.coupon7.map((d) => ({ ...d, x: xScale(d.vol), y: rightYScale(d.ret) }));

make("rect", { x: plotLeft, y: plotTop, width: plotWidth, height: plotHeight, fill: "#ffffff" });

const leftTicks = Array.from({ length: 9 }, (_, i) => i * 0.025);
leftTicks.forEach((v) => {
  make("line", { x1: plotLeft, y1: leftYScale(v), x2: plotRight, y2: leftYScale(v), stroke: "#a8a8a8", "stroke-width": "1" });
});

const defs = make("defs");

const clip = make("clipPath", { id: "plot-clip" }, defs);
make("rect", { x: plotLeft, y: plotTop, width: plotWidth, height: plotHeight }, clip);

const arrowBlue = make("marker", { id: "arrow-blue", markerWidth: "8", markerHeight: "8", refX: "7", refY: "4", orient: "auto", markerUnits: "strokeWidth" }, defs);
make("path", { d: "M 0 0 L 8 4 L 0 8 z", fill: "#3a53b0" }, arrowBlue);

const arrowGreen = make("marker", { id: "arrow-green", markerWidth: "8", markerHeight: "8", refX: "7", refY: "4", orient: "auto", markerUnits: "strokeWidth" }, defs);
make("path", { d: "M 0 0 L 8 4 L 0 8 z", fill: "#2a9a43" }, arrowGreen);

const chartGroup = make("g", { "clip-path": "url(#plot-clip)" });

make("path", { d: linePath(assetSeries.map((d) => [d.x, d.y])), fill: "none", stroke: "#3a53b0", "stroke-width": "5.5", "stroke-linejoin": "round", "stroke-linecap": "round" }, chartGroup);
make("path", { d: linePath(c13Series.map((d) => [d.x, d.y])), fill: "none", stroke: "#8cc52e", "stroke-width": "5", "stroke-linejoin": "round", "stroke-linecap": "round" }, chartGroup);
make("path", { d: linePath(c10Series.map((d) => [d.x, d.y])), fill: "none", stroke: "#5fbf43", "stroke-width": "5", "stroke-linejoin": "round", "stroke-linecap": "round" }, chartGroup);
make("path", { d: linePath(c7Series.map((d) => [d.x, d.y])), fill: "none", stroke: "#0b8b39", "stroke-width": "5", "stroke-linejoin": "round", "stroke-linecap": "round" }, chartGroup);

// Project dots placed on the asset curve
const projectA = assetSeries[0];
const projectB = assetSeries[9];
make("circle", { cx: projectA.x, cy: projectA.y, r: "14", fill: "#3a53b0" });
make("circle", { cx: projectB.x, cy: projectB.y, r: "14", fill: "#d34d97" });

make("rect", { x: plotLeft, y: plotTop, width: plotWidth, height: plotHeight, fill: "none", stroke: "#666666", "stroke-width": "2" });

leftTicks.forEach((v) => {
  const y = leftYScale(v);
  make("line", { x1: plotLeft - 8, y1: y, x2: plotLeft, y2: y, stroke: "#666666", "stroke-width": "2" });
  make("text", { x: plotLeft - 18, y: y + 6, "text-anchor": "end", "font-size": "20", "font-weight": "700", class: "label-text", fill: "#3a53b0" }).textContent = formatPercent(v, 1);
});

const rightTicks = [-0.15, -0.10, -0.05, 0, 0.05, 0.10, 0.15];
rightTicks.forEach((v) => {
  const y = rightYScale(v);
  make("line", { x1: plotRight, y1: y, x2: plotRight + 8, y2: y, stroke: "#666666", "stroke-width": "2" });
  make("text", { x: plotRight + 18, y: y + 6, "text-anchor": "start", "font-size": "20", "font-weight": "700", class: "label-text", fill: "#2a9a43" }).textContent = formatPercent(v, 0);
});

const xTicks = [];
for (let v = 0; v <= 0.3500001; v += 0.05) xTicks.push(Number(v.toFixed(3)));
xTicks.forEach((tick) => {
  const x = xScale(tick);
  make("line", { x1: x, y1: plotBottom, x2: x, y2: plotBottom + 7, stroke: "#666666", "stroke-width": "1.8" });
  make("text", { x, y: plotBottom + 32, "text-anchor": "middle", "font-size": "20", "font-weight": "700", class: "label-text" }).textContent = formatPercent(tick, 0);
});

const text = (content, x, y, options = {}) => {
  const node = make("text", { x, y, "font-size": options.fontSize ?? 20, "font-weight": options.weight ?? 700, "text-anchor": options.anchor ?? "middle", class: "label-text", fill: options.fill ?? "#111111" });
  node.textContent = content;
  return node;
};

make("text", { x: width / 2, y: height - 22, "text-anchor": "middle", "font-size": "22", class: "title-text" }).textContent = "Asset- and Debt-Level Volatilities";
make("text", { x: 18, y: height / 2, transform: `rotate(-90 18 ${height / 2})`, "text-anchor": "middle", "font-size": "22", class: "title-text", fill: "#3a53b0" }).textContent = "Expected Asset-Level Return";
make("text", { x: width - 18, y: height / 2, transform: `rotate(90 ${width - 18} ${height / 2})`, "text-anchor": "middle", "font-size": "22", class: "title-text", fill: "#2a9a43" }).textContent = "Expected Mezzanine Return";

text("Project A", projectA.x + 22, projectA.y + 28, { fontSize: 16, fill: "#3a53b0" });
text("Project B", projectB.x + 22, projectB.y + 28, { fontSize: 16, fill: "#d34d97" });
text("Asset-Level Returns", xScale(0.265), leftYScale(0.162), { fontSize: 18, fill: "#3a53b0" });
text("Mezzanine Returns", xScale(0.295), rightYScale(0.028), { fontSize: 18, fill: "#2a9a43" });

make("line", { x1: xScale(0.305), y1: leftYScale(0.158), x2: xScale(0.225), y2: leftYScale(0.158), stroke: "#3a53b0", "stroke-width": "2", "marker-end": "url(#arrow-blue)" });
make("line", { x1: xScale(0.265), y1: rightYScale(0.018), x2: xScale(0.32), y2: rightYScale(0.018), stroke: "#2a9a43", "stroke-width": "2", "marker-end": "url(#arrow-green)" });

const legendX = plotLeft + 45;
const legendY = plotBottom - 128;
make("rect", { x: legendX, y: legendY, width: 480, height: 124, fill: "rgba(255,255,255,0.92)", stroke: "#a3a3a3", "stroke-width": "1.5" });
[
  ["#3a53b0", "Asset-Level Characteristics"],
  ["#8cc52e", "Expected Mezzanine Return at 13% Coupon"],
  ["#5fbf43", "Expected Mezzanine Return at 10% Coupon"],
  ["#0b8b39", "Expected Mezzanine Return at 7% Coupon"],
].forEach(([color, label], i) => {
  const y = legendY + 18 + i * 24;
  make("line", { x1: legendX + 28, y1: y, x2: legendX + 92, y2: y, stroke: color, "stroke-width": "5", "stroke-linecap": "round" });
  text(label, legendX + 252, y + 5, { fontSize: 14, anchor: "middle" });
});

const getClosest = (mappedSeries, x) => {
  let closest = mappedSeries[0];
  let minDist = Math.abs(mappedSeries[0].x - x);
  for (let i = 1; i < mappedSeries.length; i++) {
    const d = Math.abs(mappedSeries[i].x - x);
    if (d < minDist) { closest = mappedSeries[i]; minDist = d; }
  }
  return closest;
};

const hoverLayer = make("g", { opacity: "0", "pointer-events": "none" });

const hoverGuide = make("line", {
  y1: plotTop, y2: plotBottom,
  stroke: "#1f1f1f", "stroke-width": "1", "stroke-dasharray": "4 4",
}, hoverLayer);

const assetDot = make("circle", { r: "5", fill: "#3a53b0", stroke: "#fbfaf7", "stroke-width": "2" }, hoverLayer);
const c13Dot  = make("circle", { r: "5", fill: "#8cc52e", stroke: "#fbfaf7", "stroke-width": "2" }, hoverLayer);
const c10Dot  = make("circle", { r: "5", fill: "#5fbf43", stroke: "#fbfaf7", "stroke-width": "2" }, hoverLayer);
const c7Dot   = make("circle", { r: "5", fill: "#0b8b39", stroke: "#fbfaf7", "stroke-width": "2" }, hoverLayer);

const tooltip = make("g", { "pointer-events": "none" }, hoverLayer);
const tooltipShadow = make("rect", { width: "230", height: "140", rx: "8", ry: "8", fill: "rgba(0,0,0,0.08)" }, tooltip);
make("rect", { width: "230", height: "140", rx: "8", ry: "8", fill: "rgba(255,255,255,0.96)", stroke: "#1e1e1e", "stroke-width": "1" }, tooltip);
const tooltipTitle = make("text", { x: "14", y: "22", "font-size": "15", "font-weight": "700", class: "label-text" }, tooltip);

const tooltipLineDefs = [
  ["Asset Volatility",  (a) => formatPercent(a.vol, 1)],
  ["Asset Return",      (a) => formatPercent(a.ret)],
  ["Mezz @ 13%",        (a, b) => formatPercent(b.ret)],
  ["Mezz @ 10%",        (a, b, c) => formatPercent(c.ret)],
  ["Mezz @ 7%",         (a, b, c, d) => formatPercent(d.ret)],
];
const tooltipLines = [];
tooltipLineDefs.forEach(([label], i) => {
  const yPos = 40 + i * 20;
  const lbl = make("text", { x: "14", y: `${yPos}`, "font-size": "12", class: "label-text" }, tooltip);
  lbl.textContent = label;
  const val = make("text", { x: "216", y: `${yPos}`, "font-size": "12", "text-anchor": "end", class: "label-text" }, tooltip);
  tooltipLines.push(val);
});

const overlay = make("rect", {
  x: plotLeft, y: plotTop, width: plotWidth, height: plotHeight,
  fill: "transparent", style: "cursor: crosshair;",
});

const toSvgPoint = (event) => {
  const pt = svg.createSVGPoint();
  pt.x = event.clientX;
  pt.y = event.clientY;
  return pt.matrixTransform(svg.getScreenCTM().inverse());
};

const showHover = (event) => {
  const pt = toSvgPoint(event);
  const x = Math.max(plotLeft, Math.min(plotRight, pt.x));

  const a   = getClosest(assetSeries, x);
  const c13 = getClosest(c13Series, x);
  const c10 = getClosest(c10Series, x);
  const c7  = getClosest(c7Series, x);

  hoverGuide.setAttribute("x1", a.x);
  hoverGuide.setAttribute("x2", a.x);
  assetDot.setAttribute("cx", a.x);   assetDot.setAttribute("cy", a.y);
  c13Dot.setAttribute("cx", c13.x);   c13Dot.setAttribute("cy", c13.y);
  c10Dot.setAttribute("cx", c10.x);   c10Dot.setAttribute("cy", c10.y);
  c7Dot.setAttribute("cx", c7.x);     c7Dot.setAttribute("cy", c7.y);

  tooltipTitle.textContent = `Asset vol: ${formatPercent(a.vol, 1)}`;
  tooltipLines[0].textContent = formatPercent(a.vol, 1);
  tooltipLines[1].textContent = formatPercent(a.ret);
  tooltipLines[2].textContent = formatPercent(c13.ret);
  tooltipLines[3].textContent = formatPercent(c10.ret);
  tooltipLines[4].textContent = formatPercent(c7.ret);

  const tooltipWidth = 230;
  const tooltipHeight = 140;
  const preferredX = a.x + 14;
  const tooltipX = preferredX + tooltipWidth > plotRight - 4 ? a.x - tooltipWidth - 14 : preferredX;
  const tooltipY = Math.max(plotTop + 8, Math.min(a.y - 70, plotBottom - tooltipHeight - 8));
  tooltip.setAttribute("transform", `translate(${tooltipX}, ${tooltipY})`);
  tooltipShadow.setAttribute("transform", "translate(4, 5)");

  hoverLayer.setAttribute("opacity", "1");
};

overlay.addEventListener("mousemove", showHover);
overlay.addEventListener("mouseenter", showHover);
overlay.addEventListener("mouseleave", () => hoverLayer.setAttribute("opacity", "0"));
