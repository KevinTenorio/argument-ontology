import {arrangeNodes} from "./map-layout.js";
import {modelingPrompt} from "./modeling-prompt.js";

const RW = "https://example.org/research-workflow/v1#";
const UI = "https://example.org/research-workflow/ui#";
const AMO = "http://purl.org/spar/amo/";
const QUDT = "http://qudt.org/schema/qudt/";
const PROV = "http://www.w3.org/ns/prov#";
const IDENTIFIER = "http://purl.org/dc/terms/identifier";
const XSD = "http://www.w3.org/2001/XMLSchema#";
const TYPE = "http://www.w3.org/1999/02/22-rdf-syntax-ns#type";
const LABEL = "http://www.w3.org/2000/01/rdf-schema#label";
const PERCENT = "http://qudt.org/vocab/unit/PERCENT";
const NEW_ID = () => "urn:argumenta:" + crypto.randomUUID();
const OW = 228, OH = 99;
const $ = (id) => document.getElementById(id);
const iri = (value) => ["iri", value];
const lit = (value, language = "pt-BR", datatype) => ["literal", value, language, datatype].filter((part, index) => index < 2 || part !== undefined);
const num = (value) => lit(String(value), null, XSD + "decimal");
const isTerm = (term, kind) => term && term[0] === kind;
const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[char]);
const icon = (name) => '<svg aria-hidden="true"><use href="#i-' + name + '"></use></svg>';
const projectTitle = () => prop(state.version, LABEL) || "Pesquisa sem título";

const types = {
  Thesis: ["Tese", "thesis", ["Draft", "InReview", "Reviewed"]],
  Hypothesis: ["Hipótese", "hypothesis", ["Unsubstantiated", "Assumed", "Corroborated", "Refuted"]],
  Test: ["Teste", "test", ["Planned", "InProgress", "Completed", "Passed", "Failed", "Waived"]],
  Development: ["Desenvolvimento", "development", ["Planned", "InProgress", "Completed"]],
  Resource: ["Recurso", "resource", ["Draft", "Recorded"]],
  Verification: ["Verificação", "verification", ["Planned", "InProgress", "Passed", "Failed", "Waived"]],
  Assumption: ["Pressuposto", "assumption", ["Assumed"]],
  Statement: ["Enunciado", "statement", ["Draft", "InReview", "Reviewed"]],
  EvidenceSummary: ["Evidência", "evidence", ["Draft", "Recorded"]],
  Warrant: ["Garantia", "statement", []],
  Backing: ["Respaldo", "evidence", []],
  Qualifier: ["Qualificador", "statement", []],
  Rebuttal: ["Exceção", "statement", []],
  Evidence: ["Evidência", "evidence", []],
};
const authorableTypes = ["Hypothesis", "Test", "Development", "Resource"];
const resourceKinds = {Source: "Referência", Dataset: "Dados", Result: "Resultado", Analysis: "Análise"};
const statuses = {
  Draft: "Rascunho", InReview: "Em revisão", Reviewed: "Revisado", Assumed: "Assumido",
  Unsubstantiated: "Não fundamentada", Corroborated: "Corroborada", Refuted: "Refutada",
  Recorded: "Registrada", Planned: "Planejado", InProgress: "Em andamento", Completed: "Concluído",
  Passed: "Aprovada", Failed: "Reprovada", Waived: "Dispensada",
};
const names = {
  refines: "refina", tests: "investiga", requires: "requer",
  enables: "habilita", assumesHypothesis: "assume que", requiresVerification: "requer aprovação de",
  uses: "usa", produces: "produz", supports: "sustenta",
  hasEvidence: "sustenta", hasWarrant: "justifica",
  backs: "respalda", hasBacking: "respaldo sem garantia definida", expressesRole: "enuncia",
  hasQualifier: "qualifica", hasRebuttal: "apresenta exceção a",
};
const inverseNames = {
  refines: "é refinado por", tests: "é investigado por", enables: "é habilitado por",
  assumesHypothesis: "é assumida por", uses: "é usado por", produces: "é produzido por",
  supports: "é sustentada por",
  requires: "é pré-requisito de", requiresVerification: "condiciona a liberação de",
  hasEvidence: "recebe evidência de", hasWarrant: "recebe garantia de", hasBacking: "recebe respaldo de",
  hasQualifier: "é qualificado por", hasRebuttal: "tem exceção em",
  backs: "é respaldada por", expressesRole: "é enunciada por",
};
const workflowRelations = ["refines", "tests", "requires", "enables", "assumesHypothesis", "requiresVerification", "uses", "produces", "supports"];
const roles = ["hasEvidence", "hasWarrant", "hasBacking", "hasQualifier", "hasRebuttal"];
const claimTypes = ["Hypothesis", "Thesis", "Statement"];
const roleLabels = {hasEvidence: "Evidência", hasWarrant: "Garantia", hasBacking: "Respaldo", hasQualifier: "Qualificador", hasRebuttal: "Exceção"};
const classHelp = {
  Hypothesis: "Afirmação investigável. Também pode representar uma premissa assumida ou a conclusão principal do mapa.",
  Test: "Atividade que investiga uma hipótese ou verifica um desenvolvimento. Pode usar entradas e produzir resultados.",
  Development: "Trabalho que habilita uma atividade, como implementar um método ou preparar os dados de entrada.",
  Resource: "Informação reutilizável, como publicação, conjunto de dados, resultado ou análise.",
  Thesis: "Afirmação principal em mapas antigos. Em mapas novos, uma hipótese ocupa esse papel.",
  Statement: "Enunciado genérico de um mapa anterior, que pode ocupar um papel no argumento.",
  Assumption: "Pressuposto de um mapa anterior. Em mapas novos, use uma hipótese assumida.",
  EvidenceSummary: "Resumo de evidência de um mapa anterior. Em mapas novos, use um recurso.",
  Verification: "Atividade de verificação em mapas anteriores. Em mapas novos, use um teste que investiga um desenvolvimento.",
  Warrant: "Regra que explica por que as evidências dão sustentação à afirmação.",
  Backing: "Fundamento teórico, metodológico ou empírico que sustenta uma garantia.",
  Qualifier: "Condição ou grau de confiança com que a afirmação é apresentada.",
  Rebuttal: "Exceção ou condição em que a afirmação deixa de valer.",
  Evidence: "Ocorrência de evidência. Vincule um recurso ou um enunciado para documentá-la.",
};
const relationHelp = {
  refines: "A origem detalha ou restringe a afirmação de destino.",
  tests: "O teste de origem investiga a hipótese ou verifica o desenvolvimento de destino.",
  requires: "A atividade de origem depende da conclusão ou aprovação do nó de destino.",
  enables: "O desenvolvimento de origem precisa ser concluído para habilitar a atividade de destino.",
  assumesHypothesis: "A origem depende da hipótese de destino como premissa. Se a premissa for refutada, o mapa sinaliza a necessidade de reavaliação.",
  requiresVerification: "A origem depende da aprovação do teste de destino ou de sua dispensa justificada.",
  uses: "O teste de origem usa o recurso de destino como dado, configuração, protocolo ou referência.",
  produces: "O teste de origem tem o recurso de destino como saída. A saída pode estar prevista ou registrada.",
  supports: "O recurso de origem fornece evidência direta para a hipótese de destino. O status da hipótese é avaliado manualmente.",
  hasEvidence: "A origem fornece evidência para a afirmação de destino.",
  hasWarrant: "A garantia explica a passagem da evidência para a afirmação.",
  backs: "A origem fundamenta a garantia de destino.",
  hasBacking: "O mapa vincula este respaldo à afirmação sem identificar qual garantia ele fundamenta.",
  expressesRole: "O nó de origem contém o enunciado usado neste papel de Toulmin.",
  hasQualifier: "A origem especifica o escopo, as condições ou o grau de certeza da afirmação de destino.",
  hasRebuttal: "A origem descreve uma exceção ou condição em que a afirmação de destino deixa de valer.",
};
const attributeHelp = {
  Nome: "Título curto deste nó, exibido no canvas e nos vínculos.",
  Status: "Situação atual do nó. Em hipóteses, o campo pode ficar em branco e a avaliação é manual. O bloqueio de uma atividade vem dos pré-requisitos.",
  Descrição: "Enunciado ou objetivo completo do nó, com o escopo e as condições pertinentes.",
  Relatório: "Registre o que foi feito, os resultados, a interpretação, as pendências ou a seção da fonte.",
  "Justificativa da dispensa": "Motivo pelo qual a verificação foi dispensada. O preenchimento libera as atividades que dependem dela.",
  "Tipo de recurso": "Classifica o recurso como referência, dados, resultado ou análise.",
  URL: "Endereço da publicação, do arquivo ou dos dados que documentam este nó.",
  "Métrica": "Grandeza ou medida usada para julgar o resultado do teste.",
  Escopo: "Casos, condições e grandezas aos quais este critério se aplica.",
  Operador: "Comparação aplicada ao limite. Use texto livre quando a regra for qualitativa ou composta.",
  Limite: "Valor numérico comparado à métrica. Para 5%, use 5 e a unidade percentual.",
  "Unidade · IRI QUDT": "Identificador QUDT da unidade do limite, como http://qudt.org/vocab/unit/PERCENT.",
  "Avaliação": "Juízo sobre a hipótese neste teste: o resultado sustenta, contraria ou é inconclusivo.",
  "Justificativa da avaliação": "Explique quais resultados do teste fundamentam o juízo e em quais condições.",
  "Vincular recurso": "Escolha um recurso já existente para vincular nesta seção.",
  Garantia: "Regra ou justificativa que liga a evidência à afirmação.",
  Respaldo: "Fundamento que sustenta a garantia.",
  Qualificador: "Escopo, condições de validade ou grau de certeza da afirmação.",
  "Exceção": "Condição em que a afirmação deixa de valer.",
};
const compareLabels = {LessThanOrEqual: "≤", GreaterThanOrEqual: "≥", Equal: "="};
const outcomes = {Supports: "Sustenta", Contradicts: "Contraria", Inconclusive: "Inconclusivo"};
const state = {
  graph: new Map(), view: {x: 0, y: 0, scale: 1},
  version: null, parent: null, number: null, selected: null,
  focusSelection: false, typeFilter: "", direction: "both",
  selectedEdge: null, connecting: false, origin: null, dirty: false, revision: 0,
  kind: "", upgraded: false, positions: new Map(), heights: new Map(), busy: false,
};

function rdfKey(term) {
  return term[0] === "blank" ? "_:" + term[1] : term[1];
}
function subjectTerm(key) {
  return key.startsWith("_:") ? ["blank", key.slice(2)] : iri(key);
}
function terms(id, predicate) {
  return state.graph.get(id)?.get(predicate) || [];
}
function prop(id, predicate) {
  return terms(id, predicate)[0]?.[1] || "";
}
function related(id, predicate) {
  return terms(id, predicate).filter((term) => isTerm(term, "iri") || isTerm(term, "blank")).map(rdfKey);
}
function incoming(id, predicate) {
  return [...state.graph.keys()].filter((subject) => related(subject, predicate).includes(id));
}
function tagged(classIri) {
  return [...state.graph.keys()].filter((id) => related(id, TYPE).includes(classIri));
}
function put(id, predicate, values) {
  if (!state.graph.has(id)) state.graph.set(id, new Map());
  if (values.length) state.graph.get(id).set(predicate, values);
  else state.graph.get(id).delete(predicate);
}
function putText(id, predicate, value) {
  const existing = terms(id, predicate)[0];
  const format = existing?.[0] === "literal" ? existing : null;
  put(id, predicate, value ? [format ? ["literal", value, ...format.slice(2)] : lit(value)] : []);
}
function addRef(id, predicate, value) {
  if (related(id, predicate).includes(value)) return;
  put(id, predicate, [...terms(id, predicate), subjectTerm(value)]);
}
function removeRef(id, predicate, value) {
  put(id, predicate, terms(id, predicate).filter((term) => term[0] === "literal" || rdfKey(term) !== value));
}
function removeResource(id) {
  state.graph.delete(id);
  for (const [subject, predicates] of state.graph) {
    for (const predicate of predicates.keys()) removeRef(subject, predicate, id);
  }
}
function triples() {
  return [...state.graph].flatMap(([id, predicates]) =>
    [...predicates].flatMap(([predicate, values]) => values.map((term) => [subjectTerm(id), predicate, term])));
}
function hydrate(data, kind) {
  state.graph.clear();
  for (const [subject, predicate, term] of data.triples) {
    const id = rdfKey(subject);
    put(id, predicate, [...terms(id, predicate), term]);
  }
  state.version = tagged(RW + "MapVersion")[0];
  state.parent = data.iri || null;
  state.number = data.number || null;
  state.kind = kind;
  state.upgraded = Boolean(data.upgraded);
  state.dirty = false;
  state.revision++;
  state.selectedEdge = null;
  state.focusSelection = false;
  state.typeFilter = "";
  state.direction = "both";
  state.selected = related(state.version, RW + "rootThesis")[0] || null;
  state.positions.clear();
  state.connecting = false;
  state.origin = null;
  $("title").value = projectTitle();
  setTypeFilterOptions();
  draw();
  updateVersion();
  renderInspector();
  fit();
}
function nodeType(id) {
  const classes = related(id, TYPE);
  const kind = Object.keys(types).find((name) => classes.includes(RW + name));
  if (kind) return kind;
  const role = roles.find((property) => classes.includes(AMO + property.slice(3)) && incoming(id, RW + property).length);
  if (role === "hasWarrant" || (role && !related(id, RW + "expresses").some(isWorkflowNode))) return role.slice(3);
}
function isWorkflowNode(id) {
  return Object.keys(types).some((kind) => related(id, TYPE).includes(RW + kind));
}
function nodeIds() {
  return [...state.graph.keys()].filter(nodeType).sort();
}
function matchesTypeFilter(id) {
  return !state.typeFilter || nodeType(id) === state.typeFilter;
}
function setTypeFilterOptions() {
  const available = new Set([...authorableTypes, ...nodeIds().map(nodeType)]);
  const select = $("node-type-filter");
  if ([...select.options].map((option) => option.value).join("|") === ["", ...available].join("|")) return;
  if (!available.has(state.typeFilter)) state.typeFilter = "";
  select.replaceChildren(new Option("Todos os tipos", ""),
    ...[...available].map((type) => new Option(types[type][0], type)));
}
function filterByType(type) {
  state.typeFilter = type;
  if (state.selected && !matchesTypeFilter(state.selected)) {
    state.selected = null;
    state.focusSelection = false;
  }
  if (state.selectedEdge && ![state.selectedEdge.from, state.selectedEdge.to].every(matchesTypeFilter)) {
    state.selectedEdge = null;
  }
  if (state.origin && !matchesTypeFilter(state.origin)) state.origin = null;
  draw();
  renderInspector();
}
function label(id) {
  const kind = nodeType(id);
  const name = prop(id, LABEL);
  if (name) return name;
  if (kind && !types[kind][2].length) {
    const source = related(id, RW + "expresses")[0];
    return prop(source, LABEL) || prop(id, RW + "roleText") || types[kind][0];
  }
  return types[kind]?.[0] || id;
}
function stateOf(id) {
  return prop(id, RW + "status").replace(RW, "");
}
function statusLabel(status, kind) {
  if (kind === "Hypothesis") {
    if (!status) return "Sem status";
    if (status === "Assumed") return "Assumida";
  }
  return statuses[status] || "Status pendente";
}
function requiredNodes(id) {
  return [...related(id, RW + "requires"), ...incoming(id, RW + "enables"), ...related(id, RW + "requiresVerification")];
}
function prerequisites(id) {
  const pending = new Set(), seen = new Set([id]), queue = requiredNodes(id);
  while (queue.length) {
    const item = queue.shift();
    if (seen.has(item)) {
      if (item === id) pending.add(item);
      continue;
    }
    seen.add(item);
    const type = nodeType(item);
    const status = stateOf(item);
    const cleared = (type === "Development" && status === "Completed") ||
      (["Test", "Verification"].includes(type) && (status === "Passed" || (status === "Waived" && prop(item, RW + "waiverReason").trim())));
    if (!cleared) pending.add(item);
    queue.push(...requiredNodes(item));
  }
  return [...pending];
}
function refutedPremises(id) {
  const seen = new Set([id]), pending = related(id, RW + "assumesHypothesis");
  const result = [];
  while (pending.length) {
    const premise = pending.shift();
    if (seen.has(premise)) continue;
    seen.add(premise);
    if (stateOf(premise) === "Refuted") result.push(premise);
    pending.push(...related(premise, RW + "assumesHypothesis"));
  }
  return result;
}
function displayStatus(id) {
  const status = stateOf(id);
  if (prerequisites(id).length && status !== "Waived") return ["Bloqueado", "blocked"];
  if (["Completed", "Passed", "Reviewed", "Recorded", "Waived", "Corroborated"].includes(status)) return [statuses[status], "done"];
  if (status === "Failed" || status === "Refuted") return [statuses[status], "failed"];
  return [statusLabel(status, nodeType(id)), ""];
}
function updateVersion() {
  $("version-state").textContent = state.dirty ? "Alterações pendentes" :
    state.number ? "Versão " + state.number : state.kind === "import" ? "Turtle importado" : "Rascunho";
}
function changed() {
  state.dirty = true;
  state.revision++;
  updateVersion();
}
function feedback(message, error = false) {
  $("feedback").textContent = message;
  $("feedback").classList.toggle("error", error);
}

const nodeHeight = (id) => state.heights.get(id) ?? OH;
function position(id, index = 0) {
  if (state.positions.has(id)) return state.positions.get(id);
  const x = prop(id, UI + "x"), y = prop(id, UI + "y");
  const given = x !== "" && y !== "" && Number.isFinite(Number(x)) && Number.isFinite(Number(y));
  let [px, py] = given ? [Number(x), Number(y)] : [(index % 3) * 280 + 20, 30 + Math.floor(index / 3) * 150];
  if (!given) {
    const occupied = [...state.positions].map(([other, point]) => ({...point, height: nodeHeight(other)}));
    const height = nodeHeight(id);
    const intersects = (candidate, other) => Math.abs(candidate.x - other.x) < OW + 28 &&
      candidate.y < other.y + other.height + 24 && other.y < candidate.y + height + 24;
    if (types[nodeType(id)][2].length) {
      let overlap;
      while ((overlap = occupied.find((point) => intersects({x: px, y: py}, point)))) {
        py = overlap.y + overlap.height + 24;
      }
    } else {
      const anchor = roles.flatMap((role) => incoming(id, RW + role))[0];
      const center = state.positions.get(anchor) || {x: px, y: py};
      for (let ring = 1; ; ring++) {
        const offsets = [[-ring, 0], [ring, 0], [0, -ring], [0, ring], [-ring, -ring], [ring, -ring], [-ring, ring], [ring, ring]];
        const point = offsets.map(([dx, dy]) => ({
          x: center.x + dx * (OW + 60), y: center.y + dy * (OH + 56),
        })).find((candidate) => occupied.every((point) => !intersects(candidate, point)));
        if (point) { ({x: px, y: py} = point); break; }
      }
    }
  }
  const result = {x: px, y: py};
  state.positions.set(id, result);
  return result;
}
function persistPosition(id, point) {
  state.positions.set(id, point);
  put(id, UI + "x", [num(Math.round(point.x))]);
  put(id, UI + "y", [num(Math.round(point.y))]);
}
function allEdges() {
  const result = [];
  const visible = new Set(nodeIds());
  const include = (edge) => {
    if (visible.has(edge.from) && visible.has(edge.to)) result.push(edge);
  };
  for (const from of visible) {
    for (const kind of workflowRelations) {
      for (const to of related(from, RW + kind)) include({from, to, kind, owner: from, key: to});
    }
  }
  for (const claim of visible) {
    const warrants = related(claim, RW + "hasWarrant").filter((id) => visible.has(id));
    for (const kind of roles) {
      for (const key of related(claim, RW + kind)) {
        const source = related(key, RW + "expresses")[0];
        const from = visible.has(key) ? key : source;
        if (kind === "hasWarrant" && source) {
          include({from: source, to: key, kind: "expressesRole", owner: key, key: source});
        }
        if (kind === "hasBacking") {
          const targets = related(key, AMO + "backs").filter((id) => warrants.includes(id));
          if (targets.length) {
            for (const to of targets) include({from, to, owner: claim, kind: "backs", key});
            continue;
          }
        }
        include({from, to: claim, owner: claim, kind, key});
      }
    }
  }
  return result;
}
const sameEdge = (a, b) => a && b && a.kind === b.kind && a.owner === b.owner && a.key === b.key && a.from === b.from && a.to === b.to;

function edgeGeometry(edge, offset) {
  const a = position(edge.from), b = position(edge.to);
  const ah = nodeHeight(edge.from), bh = nodeHeight(edge.to);
  const dx = b.x - a.x, dy = b.y + bh / 2 - a.y - ah / 2;
  if (edge.from === edge.to) {
    const x = a.x + OW, y = a.y + ah / 2;
    return ["M " + x + " " + y + " c 80 -65 80 65 0 13", x + 66, y - 6];
  }
  if (Math.abs(dy) >= (ah + bh) / 2 || (Math.abs(dx) < OW && Math.abs(dy) >= 85)) {
    const down = dy > 0;
    const inset = Math.max(12, Math.min(OW - 12, OW / 2 + offset));
    const x1 = a.x + inset, x2 = b.x + inset;
    const y1 = a.y + (down ? ah : 0), y2 = b.y + (down ? 0 : bh);
    const yc = (y1 + y2) / 2;
    return [["M", x1, y1, "C", x1, yc, x2, yc, x2, y2].join(" "), (x1 + x2) / 2, yc - 7];
  }
  const right = dx >= 0;
  const x1 = a.x + (right ? OW : 0), x2 = b.x + (right ? 0 : OW);
  const y1 = a.y + Math.max(12, Math.min(ah - 12, ah / 2 + offset));
  const y2 = b.y + Math.max(12, Math.min(bh - 12, bh / 2 + offset));
  const xc = (x1 + x2) / 2;
  return [["M", x1, y1, "C", xc, y1, xc, y2, x2, y2].join(" "), xc, (y1 + y2) / 2 - 8];
}
function matchesDirection(edge) {
  if (state.direction === "incoming") return edge.to === state.selected;
  if (state.direction === "outgoing") return edge.from === state.selected;
  return edge.from === state.selected || edge.to === state.selected;
}
function visibleEdges() {
  return allEdges().filter((edge) =>
    matchesTypeFilter(edge.from) && matchesTypeFilter(edge.to) &&
    (!state.focusSelection || state.direction === "both" || matchesDirection(edge)));
}
function drawEdges(edges = visibleEdges()) {
  const endpoints = (edge) => JSON.stringify([edge.from, edge.to].sort());
  const counts = new Map();
  for (const edge of edges) {
    const key = endpoints(edge);
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  const indices = new Map();
  let activeMarkup = "";
  const markup = edges.map((edge, index) => {
    const key = endpoints(edge);
    const n = indices.get(key) || 0;
    indices.set(key, n + 1);
    const [path, x, y] = edgeGeometry(edge, 18 * (n - (counts.get(key) - 1) / 2));
    const incident = edge.from === state.selected || edge.to === state.selected;
    const selected = sameEdge(edge, state.selectedEdge);
    const highlighted = selected || incident;
    const dimmed = state.selectedEdge ? !selected : state.focusSelection && !incident;
    const className = "edge-path" +
      (["requires", "enables", "requiresVerification"].includes(edge.kind) ? " prerequisite" : "") +
      (["uses", "produces"].includes(edge.kind) ? " resource-flow" : "") +
      (highlighted ? " highlighted" : "");
    const groupClass = selected ? "is-selected" : dimmed ? "is-dimmed" : "";
    const arrow = selected ? "arrow-selected" : highlighted ? "arrow-active" : "arrow";
    const group = '<g class="' + groupClass + '"><path class="' + className + '" d="' + path + '" marker-end="url(#' + arrow + ')"/>' +
      '<path class="edge-hit" d="' + path + '" data-edge="' + index + '" data-tooltip="' +
      esc(names[edge.kind] + " · " + label(edge.from) + " → " + label(edge.to) + ". " + relationHelp[edge.kind]) + '" />' +
      '<text class="edge-label" x="' + x + '" y="' + y + '">' + esc(names[edge.kind]) + "</text></g>";
    if (selected) {
      activeMarkup = group;
      return "";
    }
    return group;
  });
  $("edges").innerHTML = '<defs><marker id="arrow" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto" markerUnits="userSpaceOnUse"><path d="M1 1 L8 4.5 L1 8" fill="none" stroke="#9e91bc"/></marker><marker id="arrow-active" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto" markerUnits="userSpaceOnUse"><path d="M1 1 L8 4.5 L1 8" fill="none" stroke="#7851da"/></marker><marker id="arrow-selected" markerWidth="15" markerHeight="14" refX="14" refY="7" orient="auto" markerUnits="userSpaceOnUse"><path d="M1 1 L14 7 L1 13 L5 7Z" fill="#23756a" stroke="none"/></marker></defs>' + markup.join("") + activeMarkup;
  $("edges").querySelectorAll(".edge-hit").forEach((element) => {
    element.addEventListener("click", (event) => {
      event.stopPropagation();
      state.selectedEdge = edges[Number(element.dataset.edge)];
      state.selected = null;
      state.focusSelection = false;
      state.connecting = false;
      state.origin = null;
      draw();
      renderInspector();
      $("canvas").focus({preventScroll: true});
    });
  });
}
function applyView() {
  const {x, y, scale} = state.view;
  $("world").style.transform = "translate(" + x + "px," + y + "px) scale(" + scale + ")";
  $("zoom-label").textContent = Math.round(scale * 100) + "%";
  const handle = $("connection-handle");
  handle.hidden = !state.selected || state.connecting;
  if (!handle.hidden) {
    const point = position(state.selected);
    handle.style.left = x + (point.x + OW) * scale + "px";
    handle.style.top = y + (point.y + nodeHeight(state.selected) / 2) * scale + "px";
  }
}
function fit() {
  const nodes = nodeIds().filter(matchesTypeFilter);
  const points = nodes.map(position);
  const width = $("canvas").clientWidth, height = $("canvas").clientHeight;
  if (!points.length || !width || !height) {
    state.view = {x: 0, y: 0, scale: 1};
    applyView();
    return;
  }
  const left = Math.min(...points.map((p) => p.x)), top = Math.min(...points.map((p) => p.y));
  const w = Math.max(...points.map((p) => p.x)) + OW - left;
  const h = Math.max(...points.map((p, index) => p.y + nodeHeight(nodes[index]))) - top;
  const scale = Math.min(1.08, Math.max(.15, Math.min((width - 42) / w, (height - 61) / h)));
  state.view = {x: (width - w * scale) / 2 - left * scale, y: Math.max(13, (height - 33 - h * scale) / 2) - top * scale, scale};
  applyView();
}
function organizeMap() {
  const ids = nodeIds();
  if (!ids.length) return;
  const arranged = arrangeNodes(ids, allEdges(), {
    root: related(state.version, RW + "rootThesis")[0],
    typeOf: nodeType,
    width: OW,
    heightOf: nodeHeight,
  });
  const moved = [...arranged].filter(([id, point]) => {
    const previous = position(id);
    return previous.x !== point.x || previous.y !== point.y;
  });
  for (const [id, point] of moved) persistPosition(id, point);
  if (moved.length) changed();
  draw();
  fit();
  feedback("Mapa organizado por camadas.");
}
function zoom(factor, x = $("canvas").clientWidth / 2, y = $("canvas").clientHeight / 2) {
  const view = state.view;
  const scale = Math.max(.15, Math.min(2.2, view.scale * factor));
  const ratio = scale / view.scale;
  state.view = {x: x - (x - view.x) * ratio, y: y - (y - view.y) * ratio, scale};
  applyView();
}
let cancelConnectionDrag;
function draw() {
  cancelConnectionDrag?.();
  hideTooltip();
  const allNodes = nodeIds();
  setTypeFilterOptions();
  const nodes = allNodes.filter(matchesTypeFilter);
  const neighborhood = new Set([state.selected]);
  const edges = visibleEdges();
  if (state.selectedEdge) {
    neighborhood.add(state.selectedEdge.from);
    neighborhood.add(state.selectedEdge.to);
  } else if (state.focusSelection) {
    for (const edge of edges) {
      if (!matchesDirection(edge)) continue;
      if (edge.from === state.selected) neighborhood.add(edge.to);
      if (edge.to === state.selected) neighborhood.add(edge.from);
    }
  }
  const cards = document.createDocumentFragment();
  for (const id of allNodes) {
    const kind = nodeType(id);
    const [typeName, hue] = types[kind];
    const main = related(state.version, RW + "rootThesis").includes(id);
    const premiseAlert = refutedPremises(id).length > 0;
    const [status, severity] = types[kind][2].length ? displayStatus(id) : ["", ""];
    const button = document.createElement("button");
    button.type = "button";
    button.className = "node type-" + (hue === "evidence" ? "evidence-summary" : hue);
    const selected = state.selected === id || state.origin === id;
    const origin = state.selectedEdge?.from === id;
    const destination = state.selectedEdge?.to === id;
    const endpoint = origin && destination ? "Origem e destino" : origin ? "Origem" : destination ? "Destino" : "";
    button.classList.toggle("selected", selected);
    button.classList.toggle("is-dimmed", Boolean(state.selectedEdge || state.focusSelection) && !neighborhood.has(id));
    button.classList.toggle("edge-origin", origin);
    button.classList.toggle("edge-destination", destination);
    button.classList.toggle("main-claim", main);
    button.setAttribute("aria-pressed", String(selected));
    button.dataset.tooltip = classHelp[kind];
    button.dataset.id = id;
    const category = kind === "Resource" ? resourceKinds[prop(id, RW + "resourceKind").replace(RW, "")] : "";
    button.innerHTML = '<span class="node-top">' + icon(hue) +
      esc(main && kind === "Hypothesis" ? "Hipótese principal" : category ? typeName + " · " + category : typeName) +
      (premiseAlert ? '<span class="premise-flag" title="Premissa refutada" aria-label="Premissa refutada">!</span>' : "") + '</span>' +
      '<span class="node-title">' + esc(label(id)) + '</span>' +
      '<span class="node-status ' + severity + '">' + (severity === "blocked" ? icon("lock") : status ? '<span class="status-dot"></span>' : "") +
      esc(status) + (endpoint ? '<span class="edge-role">' + endpoint + '</span>' : "") + "</span>";
    button.addEventListener("pointerdown", (event) => startMove(event, id));
    button.addEventListener("click", () => chooseNode(id));
    cards.append(button);
  }
  $("nodes").replaceChildren(cards);
  const rendered = [...$("nodes").children];
  state.heights = new Map(rendered.map((card) => [card.dataset.id, card.offsetHeight]));
  const ordinary = allNodes.filter((id) => types[nodeType(id)][2].length);
  ordinary.forEach((id, index) => position(id, index));
  allNodes.forEach((id, index) => position(id, index));
  for (const card of rendered) {
    const id = card.dataset.id;
    if (!matchesTypeFilter(id)) card.remove();
    else {
      const point = position(id);
      card.style.left = point.x + "px";
      card.style.top = point.y + "px";
    }
  }
  $("empty").hidden = allNodes.length > 0 || Boolean(state.typeFilter);
  $("filtered-empty").hidden = !state.typeFilter || nodes.length > 0;
  $("node-type-filter").value = state.typeFilter;
  $("node-type-filter").classList.toggle("active", Boolean(state.typeFilter));
  $("relation-direction").disabled = !state.selected;
  $("relation-direction").value = state.direction;
  $("relation-direction").classList.toggle("active", Boolean(state.selected) && state.direction !== "both");
  $("organize").disabled = allNodes.length === 0;
  $("graph-count").textContent = state.typeFilter ? nodes.length + " de " + allNodes.length + " nós" :
    nodes.length + (nodes.length === 1 ? " nó" : " nós");
  $("connect").setAttribute("aria-pressed", String(state.connecting));
  $("connect-hint").hidden = !state.connecting;
  $("connect-hint").textContent = state.origin ? "Selecione o nó de destino · Esc para cancelar" : "Selecione o nó de origem · Esc para cancelar";
  drawEdges(edges);
  applyView();
}
function selectNode(id, center = false) {
  if (id && !matchesTypeFilter(id)) state.typeFilter = "";
  state.selected = id;
  state.focusSelection = Boolean(id);
  state.selectedEdge = null;
  draw();
  renderInspector();
  if (center) {
    const point = position(id);
    const {scale} = state.view;
    state.view.x = $("canvas").clientWidth / 2 - (point.x + OW / 2) * scale;
    state.view.y = $("canvas").clientHeight / 2 - (point.y + nodeHeight(id) / 2) * scale;
    applyView();
  }
}
function trackPointer(event, element, move, finish = () => {}) {
  const id = event.pointerId;
  event.preventDefault();
  window.getSelection()?.removeAllRanges();
  document.body.classList.add("pointer-gesture");
  hideTooltip();
  element.setPointerCapture(id);
  function update(current) {
    if (current.pointerId === id) move(current);
  }
  function stop(current) {
    if (current.pointerId !== id) return;
    element.removeEventListener("pointermove", update);
    element.removeEventListener("pointerup", stop);
    element.removeEventListener("pointercancel", stop);
    element.removeEventListener("lostpointercapture", stop);
    if (element.hasPointerCapture(id)) element.releasePointerCapture(id);
    document.body.classList.remove("pointer-gesture");
    finish(current.type === "pointerup", current);
  }
  element.addEventListener("pointermove", update);
  element.addEventListener("pointerup", stop);
  element.addEventListener("pointercancel", stop);
  element.addEventListener("lostpointercapture", stop);
  return () => stop({pointerId: id, type: "pointercancel"});
}
function startConnectionDrag(event) {
  const from = state.selected;
  if (!from || !event.isPrimary || event.button !== 0) return;
  const handle = event.currentTarget;
  const preview = $("connection-preview");
  let highlighted;
  const targetAt = (pointer) => {
    const node = document.elementFromPoint(pointer.clientX, pointer.clientY)?.closest("#nodes .node");
    return node?.dataset.id !== from ? node : null;
  };
  function move(pointer) {
    const target = targetAt(pointer);
    if (target !== highlighted) {
      highlighted?.classList.remove("connection-target");
      target?.classList.add("connection-target");
      highlighted = target;
    }
    const rect = $("canvas").getBoundingClientRect();
    const x = parseFloat(handle.style.left), y = parseFloat(handle.style.top);
    const endX = pointer.clientX - rect.left, endY = pointer.clientY - rect.top;
    const curve = Math.max(24, Math.min(110, Math.abs(endX - x) * .45));
    $("connection-arrow").setAttribute("d", `M ${x} ${y} C ${x + curve} ${y} ${endX - curve} ${endY} ${endX} ${endY}`);
    preview.removeAttribute("hidden");
  }
  cancelConnectionDrag = trackPointer(event, handle, move, (released, pointer) => {
    cancelConnectionDrag = undefined;
    highlighted?.classList.remove("connection-target");
    preview.setAttribute("hidden", "");
    const to = released ? targetAt(pointer)?.dataset.id : null;
    if (to) chooseConnection(from, to);
  });
}
function startMove(event, id) {
  if (state.connecting || !event.isPrimary || event.button !== 0) return;
  const original = {...position(id)};
  const start = {x: event.clientX, y: event.clientY};
  const element = event.currentTarget;
  let moved = false;
  function drag(current) {
    const dx = current.clientX - start.x, dy = current.clientY - start.y;
    if (!moved && Math.hypot(dx, dy) < 4) return;
    moved = true;
    const point = {x: original.x + dx / state.view.scale, y: original.y + dy / state.view.scale};
    state.positions.set(id, point);
    element.style.left = point.x + "px";
    element.style.top = point.y + "px";
    drawEdges();
  }
  trackPointer(event, element, drag, () => {
    if (moved) {
      persistPosition(id, position(id));
      changed();
      selectNode(id);
    }
  });
}
function chooseNode(id) {
  if (!state.connecting) {
    selectNode(id);
    [...$("nodes").children].find((element) => element.dataset.id === id)?.focus({preventScroll: true});
  } else if (!state.origin) {
    state.origin = id;
    draw();
    [...$("nodes").children].find((element) => element.dataset.id === id)?.focus({preventScroll: true});
  } else if (state.origin !== id) {
    chooseConnection(state.origin, id);
  }
}
function createNode(kind) {
  if (!state.version) return;
  $("add-menu").open = false;
  const id = NEW_ID();
  put(id, TYPE, [iri(RW + kind)]);
  put(id, LABEL, [lit(types[kind][0] + (kind === "Thesis" ? " nova" : ""))]);
  if (kind !== "Hypothesis" && types[kind][2].length) put(id, RW + "status", [iri(RW + types[kind][2][0])]);
  if (kind === "Hypothesis" && !prop(state.version, RW + "rootThesis")) put(state.version, RW + "rootThesis", [iri(id)]);
  const {x, y, scale} = state.view;
  const count = nodeIds().length;
  const offset = ((count - 1) % 6) * 19;
  persistPosition(id, {x: ($("canvas").clientWidth / 2 - x) / scale - OW / 2 + offset, y: ($("canvas").clientHeight / 2 - y) / scale - OH / 2 + offset});
  changed();
  selectNode(id);
  const title = $("inspector-content").querySelector("input");
  title?.select();
}
function createRole(claim, property, source) {
  const occurrence = NEW_ID();
  put(occurrence, TYPE, [iri(AMO + property.slice(3))]);
  if (source) put(occurrence, RW + "expresses", [iri(source)]);
  addRef(claim, RW + property, occurrence);
  return occurrence;
}
function connectionOptions(from, to) {
  const a = nodeType(from), b = nodeType(to);
  const options = [];
  if (a === "Hypothesis" && b === "Thesis") options.push("refines");
  if (["Hypothesis", "Development"].includes(a) && b === "Hypothesis") options.push("assumesHypothesis");
  if (a === "Test" && ["Hypothesis", "Development"].includes(b)) options.push("tests");
  if (a === "Development" && ["Test", "Development"].includes(b)) options.push("enables");
  if (["Test", "Development"].includes(a) && b === "Test") options.push("requiresVerification");
  if (a === "Test" && b === "Resource") options.push("uses", "produces");
  if (a === "Resource" && b === "Hypothesis") options.push("supports");
  if ((a === "Test" && b === "Verification") || (a === "Verification" && b === "Development")) options.push("requires");
  const isReference = claimTypes.includes(a) || a === "Resource";
  if (claimTypes.includes(b)) {
    if (a === "EvidenceSummary" || isReference) options.push("hasEvidence");
    if (isReference) options.push("hasWarrant", "hasQualifier", "hasRebuttal");
  }
  if (b === "Warrant") {
    const owners = incoming(to, RW + "hasWarrant");
    if (isReference && !prop(to, RW + "roleText") && !related(to, RW + "expresses").length) options.push("expressesRole");
    if (owners.length === 1 && (isReference || (a === "Backing" && incoming(from, RW + "hasBacking").includes(owners[0])))) {
      options.push("backs");
    }
  }
  const edges = allEdges();
  return options.filter((kind) => (
    !(kind === "hasWarrant" && related(to, RW + kind).some((id) => related(id, RW + "expresses").includes(from))) &&
    !edges.some((edge) => edge.from === from && edge.to === to && edge.kind === kind &&
      (kind !== "backs" || related(edge.key, AMO + "backs").includes(to)))
  ));
}
function addConnection(from, to, kind) {
  if (kind === "backs") {
    const claim = incoming(to, RW + "hasWarrant")[0];
    const backing = nodeType(from) === "Backing" ? from :
      related(claim, RW + "hasBacking").find((id) =>
        related(id, RW + "expresses").includes(from) && !related(id, AMO + "backs").length) ||
      createRole(claim, "hasBacking", from);
    addRef(backing, AMO + "backs", to);
  } else if (kind === "expressesRole") addRef(to, RW + "expresses", from);
  else if (roles.includes(kind)) createRole(to, kind, from);
  else addRef(from, RW + kind, to);
  changed();
}
function removeConnection(edge) {
  if (edge.kind === "tests") {
    for (const assessment of tagged(RW + "Assessment")) {
      if (related(assessment, RW + "basedOnTest").includes(edge.from) &&
          related(assessment, RW + "assessedHypothesis").includes(edge.to)) {
        removeResource(assessment);
      }
    }
  }
  if (edge.kind === "expressesRole") removeRef(edge.owner, RW + "expresses", edge.key);
  else if (edge.kind === "backs" && related(edge.key, AMO + "backs").length > 1) removeRef(edge.key, AMO + "backs", edge.to);
  else if ((roles.includes(edge.kind) || edge.kind === "backs")) removeResource(edge.key);
  else removeRef(edge.owner, RW + edge.kind, edge.key);
  changed();
  state.selectedEdge = null;
  draw();
  renderInspector();
}
function chooseConnection(from, to) {
  const options = connectionOptions(from, to);
  openModal("Conectar nós");
  const content = $("modal-content");
  const description = document.createElement("p");
  description.textContent = label(from) + " → " + label(to);
  content.append(description);
  if (!options.length) {
    const note = document.createElement("p");
    note.textContent = "Nenhuma nova relação entre esses tipos nessa direção.";
    content.append(note);
    return;
  }
  for (const kind of options) {
    const option = button(names[kind], "secondary", () => {
      addConnection(from, to, kind);
      $("modal").close();
      state.connecting = false;
      state.origin = null;
      selectNode(to);
      feedback("Conexão adicionada.");
    });
    option.dataset.tooltip = relationHelp[kind];
    content.append(option);
  }
}
function removeNode(id) {
  for (const role of roles) {
    for (const occurrence of related(id, RW + role)) {
      if (incoming(occurrence, RW + role).length === 1) removeResource(occurrence);
    }
  }
  for (const subject of incoming(id, RW + "expresses")) {
    if (nodeType(subject) === "Warrant") removeRef(subject, RW + "expresses", id);
    else removeResource(subject);
  }
  for (const assessment of tagged(RW + "Assessment")) {
    if (related(assessment, RW + "basedOnTest").includes(id) || related(assessment, RW + "assessedHypothesis").includes(id)) {
      removeResource(assessment);
    }
  }
  for (const criterion of related(id, RW + "criterion")) removeCriterion(id, criterion);
  removeResource(id);
  state.positions.delete(id);
  state.selected = null;
  state.focusSelection = false;
  changed();
  draw();
  renderInspector();
  feedback("Nó removido.");
}

function button(text, style, onClick, image) {
  const element = document.createElement("button");
  element.type = "button";
  element.className = "button " + style;
  if (image) element.innerHTML = icon(image);
  element.append(document.createTextNode(text));
  element.addEventListener("click", onClick);
  return element;
}
function iconButton(title, onClick) {
  const element = button("", "icon-button", onClick, "trash");
  element.title = title;
  element.setAttribute("aria-label", title);
  return element;
}
function helpIcon(label, description) {
  const help = document.createElement("button");
  help.type = "button";
  help.className = "help-icon";
  help.setAttribute("aria-label", "Ajuda sobre " + label);
  help.dataset.tooltip = description;
  help.textContent = "?";
  return help;
}
let fieldCount = 0;
function field(title, value, onInput, {kind = "input", options = [], type = "text", placeholder = "", help = attributeHelp[title]} = {}) {
  const group = document.createElement("div");
  group.className = "field";
  const heading = document.createElement("span");
  const caption = document.createElement("label");
  caption.textContent = title;
  caption.id = "field-label-" + ++fieldCount;
  heading.append(caption);
  if (help) heading.append(helpIcon(title, help));
  const control = document.createElement(kind);
  control.id = "field-" + fieldCount;
  caption.htmlFor = control.id;
  control.setAttribute("aria-labelledby", caption.id);
  if (kind === "select") {
    for (const [id, display, disabled] of options) {
      const option = new Option(display, id);
      option.disabled = Boolean(disabled);
      control.add(option);
    }
    if (value && !options.some(([id]) => id === value)) control.add(new Option("Importado · " + value, value));
  }
  if (kind === "input") control.type = type;
  if (type === "number") control.step = "any";
  if (kind === "textarea") control.rows = 3;
  control.value = value;
  if (placeholder) control.placeholder = placeholder;
  control.addEventListener(kind === "select" ? "change" : "input", () => onInput(control.value));
  group.append(heading, control);
  return group;
}
function editText(title, id, predicate, options = {}, redraw = false) {
  return field(title, prop(id, predicate), (value) => {
    putText(id, predicate, value);
    changed();
    if (redraw) draw();
  }, options);
}
function section(title, help) {
  const element = document.createElement("section");
  element.className = "inspector-section";
  const heading = document.createElement("h3");
  heading.textContent = title;
  if (help) {
    const header = document.createElement("div");
    header.className = "section-heading";
    header.append(heading, helpIcon(title, help));
    element.append(header);
  } else element.append(heading);
  return element;
}
function note(text) {
  const element = document.createElement("p");
  element.className = "quiet";
  element.textContent = text;
  return element;
}
function nodeLink(id) {
  const link = button(label(id), "text-button", () => selectNode(id, true));
  link.className = "text-button";
  return link;
}
function missingLinks(id) {
  const blocked = prerequisites(id);
  if (!blocked.length || stateOf(id) === "Waived") return null;
  const box = document.createElement("div");
  box.className = "blocked-box";
  box.innerHTML = "<strong>" + icon("lock") + "Pré-requisitos pendentes</strong>";
  const list = document.createElement("ul");
  for (const blocker of blocked) {
    const li = document.createElement("li");
    if (nodeType(blocker)) li.append(nodeLink(blocker));
    else li.textContent = blocker;
    list.append(li);
  }
  box.append(list);
  return box;
}
function listResources(id) {
  const area = section("Fontes", "Reúne os arquivos e referências anexados e as fontes de que este nó deriva.");
  const references = new Set(related(id, RW + "reportResource"));
  const provenance = new Set(related(id, PROV + "wasDerivedFrom"));
  const list = document.createElement("ul");
  list.className = "resource-list";
  for (const resource of new Set([...references, ...provenance])) {
    const item = document.createElement("li");
    const source = document.createElement("span");
    const resourceLabel = prop(resource, LABEL) || resource;
    if (nodeType(resource)) {
      source.append(nodeLink(resource));
    } else if (/^https?:\/\//i.test(resource)) {
      const link = document.createElement("a");
      link.href = resource;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = resourceLabel;
      source.append(link);
    } else source.textContent = prop(resource, IDENTIFIER) || resourceLabel;
    if (provenance.has(resource)) {
      const tag = document.createElement("span");
      tag.className = "source-tag";
      tag.textContent = "Proveniência";
      tag.dataset.tooltip = "Este nó foi derivado desta fonte.";
      source.append(tag);
    }
    item.append(source);
    if (references.has(resource)) {
      const remove = iconButton("Remover referência", () => {
        removeRef(id, RW + "reportResource", resource);
        changed();
        renderInspector();
      });
      if (provenance.has(resource)) remove.title = "Remover referência anexada. A proveniência permanece.";
      item.append(remove);
    }
    list.append(item);
  }
  if (list.childElementCount) area.append(list);
  const group = field("URL", "", () => {}, {type: "url", placeholder: "https://…"});
  const input = group.querySelector("input");
  const add = button("Vincular URL", "secondary", () => {
    if (!/^https?:\/\//i.test(input.value) || !input.reportValidity()) {
      feedback("Use uma URL HTTP ou HTTPS.", true);
      return;
    }
    const url = input.value.trim();
    if (references.has(url) || provenance.has(url)) {
      feedback("Esta fonte já está vinculada.");
      return;
    }
    addRef(id, RW + "reportResource", url);
    changed();
    renderInspector();
  }, "link");
  area.append(group, add);
  return area;
}
function removeCriterion(id, criterion) {
  removeRef(id, RW + "criterion", criterion);
  if (nodeIds().some((node) => related(node, RW + "criterion").includes(criterion))) return;
  const threshold = related(criterion, RW + "threshold")[0];
  if (threshold && !tagged(RW + "Criterion").some((other) => other !== criterion && related(other, RW + "threshold").includes(threshold))) {
    removeResource(threshold);
  }
  removeResource(criterion);
}
function criterionEditor(id, criterion) {
  const card = document.createElement("div");
  card.className = "sub-card";
  const row = document.createElement("div");
  row.className = "inspector-row";
  row.append(document.createTextNode("Critério de aceitação"), iconButton("Remover critério", () => {
    removeCriterion(id, criterion);
    changed();
    renderInspector();
  }));
  card.append(row, editText("Métrica", criterion, RW + "metric"), editText("Escopo", criterion, RW + "scope", {kind: "textarea"}));
  const threshold = related(criterion, RW + "threshold")[0];
  const comparison = prop(criterion, RW + "comparator").replace(RW, "");
  card.append(field("Operador", comparison, (next) => {
    put(criterion, RW + "comparator", next ? [iri(RW + next)] : []);
    if (next && !threshold) {
      const quantity = NEW_ID();
      put(quantity, TYPE, [iri(QUDT + "QuantityValue")]);
      put(quantity, QUDT + "hasUnit", [iri(PERCENT)]);
      put(criterion, RW + "threshold", [iri(quantity)]);
    } else if (!next && threshold) {
      put(criterion, RW + "threshold", []);
      if (!tagged(RW + "Criterion").some((other) => related(other, RW + "threshold").includes(threshold))) removeResource(threshold);
    }
    changed();
    renderInspector();
  }, {kind: "select", options: [["", "Texto livre"], ...Object.entries(compareLabels)]}));
  if (threshold) {
    card.append(field("Limite", prop(threshold, QUDT + "numericValue"), (value) => {
      const decimal = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value);
      put(threshold, QUDT + "numericValue", value ? [decimal ? num(value) : lit(value)] : []);
      changed();
    }, {type: "number"}), field("Unidade · IRI QUDT", prop(threshold, QUDT + "hasUnit"), (value) => {
      const unit = value.trim();
      const absoluteIri = /^[a-z][a-z\d+.-]*:[^\s<>"{}|^\x60\\]+$/i.test(unit);
      put(threshold, QUDT + "hasUnit", unit ? [absoluteIri ? iri(unit) : lit(unit)] : []);
      changed();
    }));
  }
  return card;
}
function assessmentEditor(test, hypothesis, assessment) {
  const card = document.createElement("div");
  card.className = "sub-card";
  if (nodeType(test)) {
    card.append(nodeLink(test));
    const outputs = related(test, RW + "produces").filter(nodeType);
    if (outputs.length) {
      const links = document.createElement("ul");
      for (const output of outputs) {
        const item = document.createElement("li");
        item.append(nodeLink(output));
        links.append(item);
      }
      const details = document.createElement("details");
      details.className = "assessment-outputs";
      const summary = document.createElement("summary");
      summary.textContent = "Saídas do teste (" + outputs.length + ")";
      details.append(summary, links);
      card.append(details);
    }
  } else card.append(note(test ? "Teste do registro: " + test : "Avaliação sem teste vinculado."));
  card.append(field("Avaliação", prop(assessment, RW + "outcome").replace(RW, ""), (value) => {
    if (!value && assessment) removeResource(assessment);
    if (value) {
      const id = assessment || NEW_ID();
      if (!assessment) {
        put(id, TYPE, [iri(RW + "Assessment")]);
        put(id, RW + "basedOnTest", [iri(test)]);
        put(id, RW + "assessedHypothesis", [iri(hypothesis)]);
      }
      put(id, RW + "outcome", [iri(RW + value)]);
    }
    changed();
    renderInspector();
  }, {kind: "select", options: [["", "Sem avaliação"], ...Object.entries(outcomes)]}));
  if (assessment) card.append(editText("Justificativa da avaliação", assessment, RW + "rationale", {kind: "textarea"}));
  return card;
}
function assessmentFields(hypothesis) {
  const area = section("Avaliações dos testes", "Juízos sobre esta hipótese, com acesso aos testes e aos resultados correspondentes.");
  const assessments = tagged(RW + "Assessment")
    .filter((id) => related(id, RW + "assessedHypothesis").includes(hypothesis));
  const assessedTests = new Set();
  for (const assessment of assessments) {
    const test = related(assessment, RW + "basedOnTest")[0];
    assessedTests.add(test);
    area.append(assessmentEditor(test, hypothesis, assessment));
  }
  for (const test of incoming(hypothesis, RW + "tests")) {
    if (nodeType(test) === "Test" && !assessedTests.has(test) && ["Completed", "Passed", "Failed"].includes(stateOf(test))) {
      area.append(assessmentEditor(test, hypothesis));
    }
  }
  if (area.childElementCount === 1) area.append(note("As avaliações ficam disponíveis quando um teste que investiga esta hipótese tem resultado registrado."));
  return area;
}
function testFields(id, content) {
  const edges = allEdges().filter((edge) => edge.from === id);
  for (const [relation, title] of [["uses", "Entradas"], ["produces", "Saídas"]]) {
    const area = section(title, relationHelp[relation]);
    const links = edges.filter((edge) => edge.kind === relation);
    for (const edge of links) area.append(connectionRow(edge, id));
    const available = tagged(RW + "Resource").filter((resource) => !links.some((edge) => edge.to === resource));
    if (available.length) {
      area.append(field("Vincular recurso", "", (resource) => {
        if (!resource) return;
        addConnection(id, resource, relation);
        draw();
        renderInspector();
      }, {kind: "select", help: relationHelp[relation], options: [["", "Selecione"], ...available.map((resource) => [resource, label(resource)])]}));
    } else if (!links.length) area.append(note("Crie um recurso no mapa para vinculá-lo."));
    content.append(area);
  }
  const criteria = section("Critérios", "Regras de comparação usadas para interpretar o teste, com métrica, escopo e limite quando aplicável.");
  for (const criterion of related(id, RW + "criterion")) criteria.append(criterionEditor(id, criterion));
  criteria.append(button("Adicionar critério", "secondary", () => {
    const criterion = NEW_ID();
    put(criterion, TYPE, [iri(RW + "Criterion")]);
    addRef(id, RW + "criterion", criterion);
    changed();
    renderInspector();
  }, "plus"));
  content.append(criteria);
}
function toulminFields(id) {
  const area = section("Raciocínio de Toulmin");
  for (const role of ["hasWarrant", "hasQualifier", "hasRebuttal"]) {
    const add = button("Adicionar " + roleLabels[role].toLowerCase(), "secondary", () => {
      const occurrence = createRole(id, role);
      changed();
      selectNode(occurrence, true);
    }, "plus");
    add.dataset.tooltip = classHelp[role.slice(3)];
    area.append(add);
  }
  return area;
}
function roleFields(id, kind) {
  const area = document.createDocumentFragment();
  const linked = related(id, RW + "expresses");
  const content = section("Conteúdo");
  if (linked.length) for (const source of linked) content.append(nodeLink(source));
  else if (kind !== "Evidence") content.append(editText("Texto", id, RW + "roleText", {kind: "textarea", help: classHelp[kind]}, true));
  else content.append(note("Vincule um recurso ou enunciado à hipótese como evidência."));
  area.append(content);
  const owners = kind === "Warrant" ? incoming(id, RW + "hasWarrant") : [];
  if (owners.length === 1) {
    const actions = section("Adicionar ao mapa");
    actions.append(button("Adicionar respaldo em texto", "secondary", () => {
      const backing = createRole(owners[0], "hasBacking");
      addRef(backing, AMO + "backs", id);
      changed();
      selectNode(backing, true);
    }, "plus"));
    area.append(actions);
  }
  return area;
}
function connectionRow(edge, id) {
  const outgoing = edge.from === id;
  const row = document.createElement("div");
  row.className = "inspector-row";
  const text = document.createElement("span");
  const relation = outgoing ? names[edge.kind] : inverseNames[edge.kind];
  text.append(document.createTextNode(relation), helpIcon(relation, relationHelp[edge.kind]), " ",
    nodeLink(outgoing ? edge.to : edge.from));
  row.append(text, iconButton("Remover conexão", () => removeConnection(edge)));
  return row;
}
function nodeConnections(id) {
  const area = section("Conexões");
  const edges = allEdges().filter((edge) =>
    (edge.from === id || edge.to === id) &&
    !(nodeType(id) === "Test" && edge.from === id && ["uses", "produces"].includes(edge.kind)));
  if (!edges.length) area.append(note("Use Conectar no mapa para criar uma relação."));
  for (const edge of edges) area.append(connectionRow(edge, id));
  return area;
}
function renderInspector() {
  const content = $("inspector-content");
  const previousScroll = content.scrollTop;
  content.replaceChildren();
  if (state.selectedEdge) {
    const edge = state.selectedEdge;
    const area = section("Conexão · " + names[edge.kind], relationHelp[edge.kind]);
    const controls = document.createElement("div");
    controls.append(button("Remover conexão", "danger", () => removeConnection(edge), "trash"));
    const endpoints = document.createElement("dl");
    endpoints.className = "connection-endpoints";
    for (const [role, id, style] of [["Origem", edge.from, "edge-origin"], ["Destino", edge.to, "edge-destination"]]) {
      const endpoint = document.createElement("div");
      endpoint.className = style;
      const caption = document.createElement("dt");
      caption.textContent = role;
      const value = document.createElement("dd");
      value.append(nodeLink(id));
      endpoint.append(caption, value);
      endpoints.append(endpoint);
    }
    area.append(endpoints, controls);
    content.append(area);
    return;
  }
  const id = state.selected;
  const kind = nodeType(id);
  if (!kind) {
    content.append(note("Selecione um nó para editar seus detalhes."));
    return;
  }
  const [title, hue, allowedStatuses] = types[kind];
  const identity = document.createElement("div");
  identity.className = "inspector-identity type-" + (hue === "evidence" ? "evidence-summary" : hue);
  identity.innerHTML = '<span class="type-icon">' + icon(hue) + '</span><div><h3>' + esc(title) +
    '</h3>' + (allowedStatuses.length ? '<p>' + esc(displayStatus(id)[0]) + '</p>' : '') + '</div>';
  const heading = identity.querySelector("h3");
  const header = document.createElement("div");
  header.className = "identity-heading";
  heading.replaceWith(header);
  header.append(heading, helpIcon(title, classHelp[kind]));
  content.append(identity);
  const blockers = missingLinks(id);
  if (blockers) content.append(blockers);
  const refuted = refutedPremises(id);
  if (refuted.length) {
    const warning = document.createElement("div");
    warning.className = "blocked-box";
    warning.append(note("Premissas refutadas · reavalie este nó"));
    for (const premise of refuted) warning.append(nodeLink(premise));
    content.append(warning);
  }
  content.append(editText("Nome", id, LABEL, {placeholder: label(id)}, true));
  if (allowedStatuses.length) content.append(
    field("Status", stateOf(id), (next) => {
      put(id, RW + "status", next ? [iri(RW + next)] : []);
      if (next !== "Waived") put(id, RW + "waiverReason", []);
      changed();
      draw();
      renderInspector();
      $("inspector-content").querySelector("select")?.focus();
    }, {
      kind: "select",
      options: [["", kind === "Hypothesis" ? "Sem status" : "Selecione"], ...allowedStatuses.map((status) => [
        status, statusLabel(status, kind),
        Boolean(blockers) && ["InProgress", "Completed", "Passed", "Failed"].includes(status),
      ])],
    }),
    editText("Descrição", id, RW + "description", {kind: "textarea", placeholder: "Descreva o nó e seu escopo."}),
  );
  if (["Test", "Verification"].includes(kind) && stateOf(id) === "Waived") {
    content.append(editText("Justificativa da dispensa", id, RW + "waiverReason", {kind: "textarea"}, true));
  }
  if (allowedStatuses.length) content.append(editText("Relatório", id, RW + "report", {kind: "textarea", placeholder: "Registre o que foi feito e o resultado."}));
  if (kind === "Resource") content.append(field("Tipo de recurso", prop(id, RW + "resourceKind").replace(RW, ""), (type) => {
    put(id, RW + "resourceKind", type ? [iri(RW + type)] : []);
    changed();
    draw();
  }, {kind: "select", options: [["", "Sem tipo"], ...Object.entries(resourceKinds)]}));
  if (kind === "Test") testFields(id, content);
  if (kind === "Hypothesis") content.append(assessmentFields(id));
  if (claimTypes.includes(kind)) content.append(toulminFields(id));
  if (!allowedStatuses.length) content.append(roleFields(id, kind));
  content.append(nodeConnections(id));
  if (allowedStatuses.length) content.append(listResources(id));
  const danger = section("Editar mapa");
  if (["Hypothesis", "Thesis"].includes(kind) && !related(state.version, RW + "rootThesis").includes(id)) {
    danger.append(button("Definir como afirmação principal", "secondary", () => {
      put(state.version, RW + "rootThesis", [iri(id)]);
      changed();
      draw();
      renderInspector();
    }, "thesis"));
  }
  danger.append(button("Remover nó", "danger", () => confirmAction("Remover nó", "O nó e suas conexões serão retirados do rascunho.", "Remover nó", () => removeNode(id)), "trash"));
  content.append(danger);
  content.scrollTop = previousScroll;
}

function openModal(title) {
  $("modal-title").textContent = title;
  $("modal-content").replaceChildren();
  if (!$("modal").open) $("modal").showModal();
}
async function copyModelingPrompt() {
  try {
    await navigator.clipboard.writeText(modelingPrompt);
    feedback("Prompt Turtle copiado.");
  } catch {
    openModal("Copiar prompt Turtle");
    const text = document.createElement("textarea");
    text.className = "prompt-text";
    text.setAttribute("aria-label", "Prompt Turtle");
    text.readOnly = true;
    text.rows = 12;
    text.value = modelingPrompt;
    $("modal-content").append(note("A cópia automática está indisponível. Copie o texto selecionado."), text);
    text.focus();
    text.select();
  }
}
function confirmAction(title, message, actionLabel, callback) {
  openModal(title);
  const actions = document.createElement("div");
  actions.className = "modal-actions";
  actions.append(button("Cancelar", "secondary", () => $("modal").close()), button(actionLabel, "primary", () => {
    $("modal").close();
    callback();
  }));
  $("modal-content").append(note(message), actions);
}
function replaceDraft(callback) {
  if (state.dirty) {
    confirmAction("Abrir outro mapa", "O rascunho atual tem alterações pendentes. As versões salvas continuam disponíveis no histórico.", "Abrir mapa", callback);
  } else callback();
}
async function api(url, body) {
  const response = await fetch(url, body === undefined ? {} : {
    method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify(body),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Não foi possível concluir a operação.");
  return data;
}
async function action(control, operation) {
  if (state.busy) return;
  state.busy = true;
  if (control) control.disabled = true;
  try {
    await operation();
  } catch (error) {
    feedback(error.message, true);
  } finally {
    state.busy = false;
    if (control) control.disabled = false;
  }
}
function newMap() {
  replaceDraft(() => action(null, async () => {
    hydrate(await api("/api/blank"), "blank");
    feedback("Novo mapa criado.");
  }));
}
function saveVersion() {
  if (!state.version) return;
  action($("save"), async () => {
    const capturedRevision = state.revision;
    const saved = await api("/api/versions", {triples: triples(), parent: state.parent});
    if (state.revision === capturedRevision) {
      const selected = state.selected;
      const selectedEdge = state.selectedEdge;
      const focusSelection = state.focusSelection;
      const typeFilter = state.typeFilter;
      const direction = state.direction;
      const view = {...state.view};
      hydrate(saved, "saved");
      state.selected = selected;
      state.selectedEdge = selectedEdge;
      state.focusSelection = focusSelection;
      state.typeFilter = typeFilter;
      state.direction = direction;
      state.view = view;
      draw();
      renderInspector();
    } else {
      state.parent = saved.iri;
      state.number = saved.number;
      updateVersion();
    }
    feedback("Versão " + saved.number + " salva.");
  });
}
function versions() {
  action($("versions"), async () => {
    const entries = await api("/api/versions");
    openModal("Versões salvas");
    const content = $("modal-content");
    if (!entries.length) content.append(note("Salve o mapa para criar a primeira versão."));
    const formatter = new Intl.DateTimeFormat("pt-BR", {dateStyle: "short", timeStyle: "short"});
    for (const entry of entries) {
      const row = document.createElement("button");
      row.type = "button";
      row.className = "version-row";
      row.innerHTML = "<span><strong>" + esc(entry.title) + "</strong><small>" +
        esc(formatter.format(new Date(entry.created))) + "</small></span><span>Versão " + entry.number + "</span>";
      row.addEventListener("click", () => {
        $("modal").close();
        replaceDraft(() => action(null, async () => {
          hydrate(await api("/api/versions/" + entry.number), "saved");
          feedback("Versão " + entry.number + " reaberta.");
        }));
      });
      content.append(row);
    }
  });
}
function validateDraft() {
  if (!state.version) return;
  action($("validate"), async () => {
    const revision = state.revision;
    const result = await api("/api/validate", {triples: triples()});
    openModal("Validação SHACL");
    const content = $("modal-content");
    if (revision !== state.revision) content.append(note("O mapa mudou durante a validação. Rode a validação novamente para ver o estado atual."));
    content.append(note(result.conforms ? "O mapa está em conformidade com o perfil SHACL." :
      result.issues.length + (result.issues.length === 1 ? " pendência encontrada. " : " pendências encontradas. ") + "Você pode salvar o rascunho."));
    for (const issue of result.issues) {
      const row = document.createElement("div");
      row.className = "validation-issue";
      if (nodeType(issue.focus)) {
        const target = nodeLink(issue.focus);
        target.addEventListener("click", () => $("modal").close());
        row.append(target);
      } else if (issue.focus) row.append(note(issue.focus));
      const path = document.createElement("small");
      path.textContent = issue.path.split(/[#/]/).at(-1) || "Regra do perfil";
      row.append(path, note(issue.message));
      content.append(row);
    }
  });
}
function exportTurtle() {
  if (!state.version) return;
  action($("export"), async () => {
    const {turtle} = await api("/api/export", {triples: triples(), parent: state.parent, draft: state.dirty || state.upgraded});
    const url = URL.createObjectURL(new Blob([turtle], {type: "text/turtle;charset=utf-8"}));
    const link = document.createElement("a");
    const filename = projectTitle().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    link.href = url;
    link.download = (filename || "mapa") + ".ttl";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 3000);
    feedback("Mapa exportado em Turtle.");
  });
}
function importTurtle(file) {
  if (!file) return;
  replaceDraft(() => action($("import"), async () => {
    if (file.size > 2 * 1024 * 1024) throw new Error("O limite de importação é 2 MB.");
    const data = await api("/api/import", {turtle: await file.text()});
    hydrate(data, "import");
    feedback("Mapa Turtle importado.");
  }));
}

let tooltipTarget = null;
function hideTooltip() {
  if (tooltipTarget?.getAttribute("aria-describedby") === "tooltip") {
    tooltipTarget.removeAttribute("aria-describedby");
  }
  tooltipTarget = null;
  $("tooltip").hidden = true;
}
function showTooltip(target, pointer) {
  if (!target.dataset.tooltip || document.body.classList.contains("pointer-gesture")) return;
  hideTooltip();
  tooltipTarget = target;
  const tip = $("tooltip");
  tip.textContent = target.dataset.tooltip;
  tip.hidden = false;
  target.setAttribute("aria-describedby", "tooltip");
  const anchor = target.getBoundingClientRect();
  const x = pointer ? pointer.clientX : anchor.left + anchor.width / 2;
  const y = pointer ? pointer.clientY : anchor.bottom;
  const top = y + 12 + tip.offsetHeight > window.innerHeight ? (pointer ? y : anchor.top) - tip.offsetHeight - 10 : y + 12;
  tip.style.left = Math.max(8, Math.min(x - tip.offsetWidth / 2, window.innerWidth - tip.offsetWidth - 8)) + "px";
  tip.style.top = Math.max(8, top) + "px";
}
document.addEventListener("pointerover", (event) => {
  const target = event.target.closest("[data-tooltip]");
  if (target && !target.contains(event.relatedTarget)) showTooltip(target, event);
});
document.addEventListener("pointerout", (event) => {
  if (tooltipTarget?.contains(event.target) && !tooltipTarget.contains(event.relatedTarget)) hideTooltip();
});
document.addEventListener("focusin", (event) => {
  const target = event.target.closest("[data-tooltip]");
  if (target?.matches(":focus-visible")) showTooltip(target);
});
document.addEventListener("focusout", (event) => {
  if (tooltipTarget?.contains(event.target)) hideTooltip();
});

const workspace = document.querySelector(".workspace");
const inspectorResize = $("inspector-resize");
const panelWidthKey = "argumenta.inspector-width";
const defaultPanelWidth = 500;
const minPanelWidth = 280;
function maxPanelWidth() {
  return Math.max(minPanelWidth, Math.floor(Math.min(workspace.clientWidth * .65, workspace.clientWidth - 289)));
}
function announcePanelWidth() {
  inspectorResize.setAttribute("aria-valuemin", minPanelWidth);
  inspectorResize.setAttribute("aria-valuemax", maxPanelWidth());
  inspectorResize.setAttribute("aria-valuenow", $("inspector").clientWidth);
}
function setPanelWidth(width, preserveCenter = false) {
  const canvasWidth = $("canvas").clientWidth;
  const pixels = Math.round(Math.max(minPanelWidth, Math.min(maxPanelWidth(), width)));
  workspace.style.setProperty("--inspector-size", pixels + "px");
  if (preserveCenter) {
    state.view.x += ($("canvas").clientWidth - canvasWidth) / 2;
    applyView();
  }
  announcePanelWidth();
}
function rememberPanelWidth() {
  try {
    localStorage.setItem(panelWidthKey, String($("inspector").clientWidth));
  } catch {
    // O redimensionamento também funciona quando o navegador restringe armazenamento.
  }
}
try {
  const preferredWidth = Number(localStorage.getItem(panelWidthKey));
  if (preferredWidth >= minPanelWidth) workspace.style.setProperty("--inspector-size", preferredWidth + "px");
} catch {
  // A largura padrão é definida no CSS.
}
announcePanelWidth();
window.addEventListener("resize", () => {
  hideTooltip();
  announcePanelWidth();
});
inspectorResize.addEventListener("pointerdown", (event) => {
  if (!event.isPrimary || event.button !== 0) return;
  const start = event.clientX;
  const width = $("inspector").clientWidth;
  inspectorResize.classList.add("resizing");
  trackPointer(event, inspectorResize, (current) => {
    setPanelWidth(width + start - current.clientX, true);
  }, () => {
    inspectorResize.classList.remove("resizing");
    rememberPanelWidth();
  });
});
inspectorResize.addEventListener("keydown", (event) => {
  const current = $("inspector").clientWidth;
  const increment = event.shiftKey ? 48 : 20;
  const widths = {ArrowLeft: current + increment, ArrowRight: current - increment, Home: minPanelWidth, End: maxPanelWidth()};
  if (!(event.key in widths)) return;
  event.preventDefault();
  setPanelWidth(widths[event.key], true);
  rememberPanelWidth();
});
inspectorResize.addEventListener("dblclick", () => {
  setPanelWidth(defaultPanelWidth, true);
  rememberPanelWidth();
});

for (const kind of authorableTypes) {
  const [labelText, image] = types[kind];
  const option = button(labelText, "type-" + image, () => createNode(kind), image);
  option.dataset.tooltip = classHelp[kind];
  $("types").append(option);
}
$("empty-add").addEventListener("click", () => createNode("Hypothesis"));
$("title").addEventListener("input", (event) => {
  if (!state.version) return;
  putText(state.version, LABEL, event.target.value);
  changed();
});
$("title").addEventListener("blur", () => { $("title").value = projectTitle(); });
$("connect").addEventListener("click", () => {
  state.connecting = !state.connecting;
  state.origin = null;
  draw();
});
$("connection-handle").addEventListener("pointerdown", startConnectionDrag);
$("connection-handle").addEventListener("click", (event) => {
  if (event.detail !== 0 || !state.selected) return;
  state.origin = state.selected;
  state.connecting = true;
  draw();
  $("canvas").focus({preventScroll: true});
});
$("blank").addEventListener("click", newMap);
$("copy-prompt").addEventListener("click", copyModelingPrompt);
$("save").addEventListener("click", saveVersion);
$("versions").addEventListener("click", versions);
$("validate").addEventListener("click", validateDraft);
$("export").addEventListener("click", exportTurtle);
$("import").addEventListener("click", () => $("turtle-file").click());
$("turtle-file").addEventListener("change", (event) => {
  importTurtle(event.target.files[0]);
  event.target.value = "";
});
$("close-modal").addEventListener("click", () => $("modal").close());
$("zoom-out").addEventListener("click", () => zoom(1 / 1.18));
$("zoom-in").addEventListener("click", () => zoom(1.18));
$("fit").addEventListener("click", fit);
$("organize").addEventListener("click", organizeMap);
$("relation-direction").addEventListener("change", (event) => {
  state.direction = event.target.value;
  if (state.selected) state.focusSelection = true;
  draw();
});
$("node-type-filter").addEventListener("change", (event) => filterByType(event.target.value));
$("clear-type-filter").addEventListener("click", () => {
  filterByType("");
  $("node-type-filter").focus();
});
$("canvas").addEventListener("wheel", (event) => {
  if (!event.ctrlKey && !event.metaKey) return;
  event.preventDefault();
  hideTooltip();
  const rect = $("canvas").getBoundingClientRect();
  zoom(event.deltaY < 0 ? 1.12 : 1 / 1.12, event.clientX - rect.left, event.clientY - rect.top);
}, {passive: false});
$("canvas").addEventListener("pointerdown", (event) => {
  if (!event.isPrimary || event.button !== 0 || event.target.closest("button,.edge-hit")) return;
  $("canvas").focus({preventScroll: true});
  const start = {x: event.clientX, y: event.clientY, vx: state.view.x, vy: state.view.y};
  let moved = false;
  function pan(next) {
    const dx = next.clientX - start.x, dy = next.clientY - start.y;
    if (!moved && Math.hypot(dx, dy) < 4) return;
    moved = true;
    $("canvas").classList.add("panning");
    state.view.x = start.vx + dx;
    state.view.y = start.vy + dy;
    applyView();
  }
  trackPointer(event, $("canvas"), pan, (released) => {
    $("canvas").classList.remove("panning");
    if (released && !moved && !state.connecting) selectNode(null);
  });
});
$("canvas").addEventListener("dragstart", (event) => event.preventDefault());
$("canvas").addEventListener("keydown", (event) => {
  if (event.target !== $("canvas")) return;
  const deltas = {ArrowLeft: [45, 0], ArrowRight: [-45, 0], ArrowUp: [0, 45], ArrowDown: [0, -45]};
  if (!deltas[event.key]) return;
  event.preventDefault();
  state.view.x += deltas[event.key][0];
  state.view.y += deltas[event.key][1];
  applyView();
});
document.addEventListener("click", (event) => {
  if (!$("add-menu").contains(event.target)) $("add-menu").open = false;
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") hideTooltip();
  if (event.key !== "Escape" || $("modal").open || event.target.closest?.("select")) return;
  if (cancelConnectionDrag) {
    cancelConnectionDrag();
  } else if (state.connecting) {
    state.connecting = false;
    state.origin = null;
    draw();
  } else if ((state.focusSelection || state.selectedEdge) && $("canvas").contains(event.target)) {
    selectNode(null);
    $("canvas").focus();
  }
});
window.addEventListener("beforeunload", (event) => {
  if (state.dirty) {
    event.preventDefault();
    event.returnValue = "";
  }
});
newMap();
