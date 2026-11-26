const GAMES_DATA_URL =
  "https://cdn.freecodecamp.org/testable-projects-fcc/data/tree_map/video-game-sales-data.json";

const treeLayout = {
  width: 1000,
  height: 580,
  legendHeight: 130
};

const platformColors = [
  "#4e79a7", "#f28e2b", "#e15759", "#76b7b2", "#59a14f", "#edc948",
  "#b07aa1", "#ff9da7", "#9c755f", "#bab0ac", "#8cd17d", "#86bcb6",
  "#f1ce63", "#d37295", "#fabfd2", "#b6992d", "#499894", "#d4a6c8"
];

const svg = d3
  .select("#chart")
  .append("svg")
  .attr("width", treeLayout.width)
  .attr("height", treeLayout.height + treeLayout.legendHeight);

const tooltip = d3
  .select("body")
  .append("div")
  .attr("id", "tooltip");

fetch(GAMES_DATA_URL)
  .then((res) => res.json())
  .then((hierarchyData) => {
    // Construir jerarquía y calcular el tamaño de cada rectángulo según ventas
    const rootNode = d3
      .hierarchy(hierarchyData)
      .eachBefore((d) => {
        d.data.id = (d.parent ? `${d.parent.data.id}.` : "") + d.data.name;
      })
      .sum((d) => d.value)
      .sort((a, b) => b.height - a.height || b.value - a.value);

    d3.treemap().size([treeLayout.width, treeLayout.height]).paddingInner(1)(
      rootNode
    );

    const leaves = rootNode.leaves();
    const platforms = Array.from(
      new Set(leaves.map((leaf) => leaf.data.category))
    );

    const colorScale = d3
      .scaleOrdinal()
      .domain(platforms)
      .range(platformColors);

    // Grupos para cada celda del treemap
    const cellGroups = svg
      .selectAll("g")
      .data(leaves)
      .enter()
      .append("g")
      .attr("transform", (d) => `translate(${d.x0}, ${d.y0})`);

    cellGroups
      .append("rect")
      .attr("class", "tile")
      .attr("data-name", (d) => d.data.name)
      .attr("data-category", (d) => d.data.category)
      .attr("data-value", (d) => d.data.value)
      .attr("width", (d) => d.x1 - d.x0)
      .attr("height", (d) => d.y1 - d.y0)
      .attr("fill", (d) => colorScale(d.data.category))
      .on("mouseover", (event, d) => {
        tooltip
          .style("opacity", 1)
          .style("left", `${event.pageX + 12}px`)
          .style("top", `${event.pageY - 35}px`)
          .attr("data-value", d.data.value)
          .html(
            `<strong>${d.data.name}</strong><br>` +
            `Plataforma: ${d.data.category}<br>` +
            `Ventas: ${d.data.value}M`
          );
      })
      .on("mouseout", () => {
        tooltip.style("opacity", 0);
      });

    // Etiquetas de texto dentro de cada bloque divididas por palabras
    cellGroups
      .append("text")
      .attr("class", "tile-label")
      .selectAll("tspan")
      .data((d) => d.data.name.split(/(?=[A-Z][^A-Z])/g))
      .enter()
      .append("tspan")
      .attr("x", 4)
      .attr("y", (d, i) => 13 + i * 10)
      .text((d) => d);

    // Leyenda obligatoria (#legend) con elementos .legend-item
    const cols = 6;
    const colWidth = 150;
    const rowHeight = 26;

    const legend = svg
      .append("g")
      .attr("id", "legend")
      .attr("transform", `translate(50, ${treeLayout.height + 20})`);

    const legendEntries = legend
      .selectAll("g")
      .data(platforms)
      .enter()
      .append("g")
      .attr("transform", (d, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        return `translate(${col * colWidth}, ${row * rowHeight})`;
      });

    legendEntries
      .append("rect")
      .attr("class", "legend-item")
      .attr("width", 15)
      .attr("height", 15)
      .attr("fill", (d) => colorScale(d));

    legendEntries
      .append("text")
      .attr("x", 22)
      .attr("y", 12)
      .style("font-size", "12px")
      .text((d) => d);
  });
