const reverseKinds = new Set(["uses", "requires", "requiresVerification", "assumesHypothesis"]);

function connectedComponents(ids, adjacent) {
  const unseen = new Set(ids);
  const components = [];
  for (const id of ids) {
    if (!unseen.delete(id)) continue;
    const component = [id];
    for (const current of component) {
      for (const neighbor of adjacent.get(current)) {
        if (unseen.delete(neighbor)) component.push(neighbor);
      }
    }
    components.push(component);
  }
  return components;
}

function rankComponent(component, forward, root) {
  const pending = new Set(component);
  const ranks = new Map(component.map((id) => [id, 0]));
  const indegree = new Map(ranks);
  for (const id of component) {
    for (const next of forward.get(id)) indegree.set(next, indegree.get(next) + 1);
  }
  while (pending.size) {
    // Um rascunho pode conter ciclos. Remova uma dependência de ordenação
    // quando necessário para posicionar todos os nós desse componente.
    const ready = [...pending].find((id) => indegree.get(id) === 0);
    const current = ready ?? [...pending].find((id) => id !== root) ?? root;
    pending.delete(current);
    for (const next of forward.get(current)) {
      if (!pending.has(next)) continue;
      ranks.set(next, Math.max(ranks.get(next), ranks.get(current) + 1));
      indegree.set(next, indegree.get(next) - 1);
    }
  }
  const top = Math.max(...ranks.values());
  if (ranks.has(root)) ranks.set(root, top);
  const layers = Array.from({length: top + 1}, () => []);
  for (const id of component) layers[top - ranks.get(id)].push(id);
  return layers;
}

function orderLayers(layers, adjacent, root) {
  const lane = new Map();
  layers.forEach((layer, row) => layer.forEach((id) => lane.set(id, row)));
  const positions = new Map();
  const refreshPositions = (layer) => {
    layer.forEach((id, index) => positions.set(id, index - (layer.length - 1) / 2));
  };
  layers.forEach(refreshPositions);
  for (let sweep = 0; sweep < 6; sweep++) {
    const down = sweep % 2 === 0;
    for (let index = 0; index < layers.length; index++) {
      const row = down ? index : layers.length - index - 1;
      const layer = layers[row];
      const score = (id) => {
        const neighbors = [...adjacent.get(id)].filter((neighbor) =>
          down ? lane.get(neighbor) < row : lane.get(neighbor) > row);
        if (!neighbors.length || id === root) return positions.get(id);
        return neighbors.reduce((sum, neighbor) => sum + positions.get(neighbor), 0) / neighbors.length;
      };
      const scores = new Map(layer.map((id) => [id, score(id)]));
      layer.sort((a, b) => scores.get(a) - scores.get(b));
      refreshPositions(layer);
    }
  }
}

export function arrangeNodes(ids, edges, {root, typeOf, width, heightOf}) {
  const adjacent = new Map(ids.map((id) => [id, new Set()]));
  const forward = new Map(ids.map((id) => [id, new Set()]));
  for (const {from, to, kind} of edges) {
    if (from === to || !adjacent.has(from) || !adjacent.has(to)) continue;
    adjacent.get(from).add(to);
    adjacent.get(to).add(from);
    // Investigar o desenvolvimento é uma relação de verificação. A
    // precedência da implementação já vem da relação «habilita».
    if (kind === "tests" && typeOf(to) === "Development") continue;
    const [first, second] = reverseKinds.has(kind) ? [to, from] : [from, to];
    forward.get(first).add(second);
  }

  const horizontal = width + 44;
  const components = connectedComponents(ids, adjacent);
  components.sort((a, b) => Number(b.includes(root)) - Number(a.includes(root)) || b.length - a.length);
  const groups = components.map((component) => {
    const layers = rankComponent(component, forward, root);
    orderLayers(layers, adjacent, root);
    const columns = Math.max(...layers.map((layer) => layer.length));
    const spacing = layers.map((layer) => Math.max(0, ...layer.map(heightOf)) + 94);
    return {layers, columns, spacing, width: columns * horizontal, height: spacing.reduce((sum, step) => sum + step, 0)};
  });

  const totalArea = groups.reduce((area, group) => area + group.width * group.height, 0);
  const shelfWidth = Math.max(900, ...groups.map((group) => group.width), Math.sqrt(totalArea) * 1.35);
  const result = new Map();
  let x = 0, y = 0, shelfHeight = 0;
  for (const group of groups) {
    if (x && x + group.width > shelfWidth) {
      x = 0;
      y += shelfHeight + 36;
      shelfHeight = 0;
    }
    let rowY = y;
    group.layers.forEach((layer, row) => {
      layer.forEach((id, column) => {
        result.set(id, {x: x + (column + (group.columns - layer.length) / 2) * horizontal, y: rowY});
      });
      rowY += group.spacing[row];
    });
    x += group.width + 40;
    shelfHeight = Math.max(shelfHeight, group.height);
  }
  return result;
}
