from argparse import ArgumentParser
from datetime import datetime, timezone
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from uuid import uuid4
import json
import sqlite3

from pyshacl import validate
from rdflib import BNode, Graph, Literal, Namespace, RDF, RDFS, URIRef
from rdflib.namespace import PROV, SH, XSD

ROOT = Path(__file__).resolve().parent
RW = Namespace("https://example.org/research-workflow/v1#")
AMO = Namespace("http://purl.org/spar/amo/")
UI = Namespace("https://example.org/research-workflow/ui#")
ID = Namespace("urn:argumenta:")
TOULMIN_ROLES = ("hasEvidence", "hasWarrant", "hasBacking", "hasQualifier", "hasRebuttal")
MODEL = Graph().parse(ROOT / "model.ttl", format="turtle")
SHAPES = Graph().parse(ROOT / "shapes.ttl", format="turtle")
FILES = {
    "/": ("index.html", "text/html; charset=utf-8"),
    "/app.js": ("app.js", "text/javascript; charset=utf-8"),
    "/map-layout.js": ("map-layout.js", "text/javascript; charset=utf-8"),
    "/modeling-prompt.js": ("modeling-prompt.js", "text/javascript; charset=utf-8"),
    "/styles.css": ("styles.css", "text/css; charset=utf-8"),
}
MAX_BODY = 8 * 1024 * 1024


def identifier():
    return ID[uuid4().hex]


def wire_term(term):
    if isinstance(term, Literal):
        value = ["literal", str(term)]
        if term.language:
            value += [term.language]
        elif term.datatype:
            value += [None, str(term.datatype)]
        return value
    return ["blank" if isinstance(term, BNode) else "iri", str(term)]


def from_wire(value):
    kind, lexical, *qualifiers = value
    if not isinstance(lexical, str):
        raise ValueError("O valor de um termo RDF deve ser texto.")
    if kind == "iri":
        return URIRef(lexical)
    if kind == "blank":
        return BNode(lexical)
    if kind == "literal":
        language, datatype = (qualifiers + [None, None])[:2]
        return Literal(lexical, lang=language, datatype=datatype, normalize=False)
    raise ValueError("Tipo de termo RDF desconhecido.")


def to_wire(graph):
    return [[wire_term(s), str(p), wire_term(o)] for s, p, o in graph]


def upgrade_arguments(graph):
    arguments = set(graph.subjects(RDF.type, RW.Argument)) | set(graph.subjects(RDF.type, AMO.Argument))
    for argument in sorted(arguments):
        claims = set(graph.objects(argument, AMO.hasClaim))
        targets = {target for claim in claims for target in graph.objects(claim, RW.expresses)}
        if len(targets) > 1:
            raise ValueError("Um argumento antigo aponta para mais de uma afirmação. Corrija os vínculos antes de importar o mapa.")
        owner = next(iter(targets), argument)
        graph.remove((argument, RDF.type, RW.Argument))
        graph.remove((argument, RDF.type, AMO.Argument))
        if owner == argument:
            graph.add((owner, RDF.type, RW.Hypothesis))
            if (owner, RDFS.label, None) not in graph:
                graph.add((owner, RDFS.label, Literal("Afirmação em aberto", lang="pt-BR")))

        warrants = list(graph.objects(argument, AMO.hasWarrant))
        if len(warrants) == 1:
            for backing in graph.objects(argument, AMO.hasBacking):
                if (backing, AMO.backs, None) not in graph:
                    graph.add((backing, AMO.backs, warrants[0]))
        for role in TOULMIN_ROLES:
            for occurrence in list(graph.objects(argument, AMO[role])):
                graph.add((owner, RW[role], occurrence))
            graph.remove((argument, AMO[role], None))
        for premise in list(graph.objects(argument, RW.assumes)):
            graph.add((owner, RW.assumesHypothesis, premise))
            if (premise, RDF.type, RW.Assumption) in graph:
                graph.remove((premise, RDF.type, RW.Assumption))
                graph.add((premise, RDF.type, RW.Hypothesis))
        graph.remove((argument, RW.assumes, None))
        graph.remove((argument, AMO.hasClaim, None))
        for claim in claims:
            if (None, AMO.hasClaim, claim) not in graph:
                graph.remove((claim, RDF.type, AMO.Claim))
                graph.remove((claim, RW.expresses, None))

        if owner != argument:
            for predicate, value in list(graph.predicate_objects(argument)):
                single = predicate in (RDFS.label, RW.description, RW.report, UI.x, UI.y)
                if not single or (owner, predicate, None) not in graph:
                    graph.add((owner, predicate, value))
                graph.remove((argument, predicate, value))
            for subject, predicate in list(graph.subject_predicates(argument)):
                graph.remove((subject, predicate, argument))
                graph.add((subject, predicate, owner))
    return bool(arguments)


def upgrade_hypothesis_statuses(graph):
    legacy = {RW.Draft, RW.InReview, RW.Reviewed}
    upgraded = False
    for hypothesis in set(graph.subjects(RDF.type, RW.Hypothesis)):
        statuses = set(graph.objects(hypothesis, RW.status))
        if len(statuses) == 1 and statuses <= legacy:
            graph.remove((hypothesis, RW.status, None))
            upgraded = True
    return upgraded


def upgrade_map(graph):
    arguments_upgraded = upgrade_arguments(graph)
    return upgrade_hypothesis_statuses(graph) or arguments_upgraded


def to_graph(triples):
    graph = Graph()
    for subject, predicate, value in triples:
        resource = from_wire(subject)
        if isinstance(resource, Literal):
            raise ValueError("O sujeito RDF deve ser um recurso.")
        graph.add((resource, URIRef(predicate), from_wire(value)))
    return graph


def version_of(graph):
    versions = list(graph.subjects(RDF.type, RW.MapVersion))
    if len(versions) != 1 or not isinstance(versions[0], URIRef):
        raise ValueError("O arquivo Turtle deve conter uma única versão do mapa.")
    return versions[0]


def new_graph():
    graph = Graph()
    version, project = identifier(), identifier()
    graph.add((version, RDF.type, RW.MapVersion))
    graph.add((version, PROV.specializationOf, project))
    graph.add((version, RDFS.label, Literal("Pesquisa sem título", lang="pt-BR")))
    return graph


def stamp(graph, parent, now):
    old = version_of(graph)
    version = identifier()
    activity = identifier()
    # Remove os metadados exclusivos do snapshot anterior.
    generation = graph.value(old, PROV.wasGeneratedBy)
    if generation is not None and set(graph.subjects(PROV.wasGeneratedBy, generation)) == {old}:
        for predicate in (RDF.type, PROV.endedAtTime):
            graph.remove((generation, predicate, None))
    for predicate, value in list(graph.predicate_objects(old)):
        graph.remove((old, predicate, value))
        if predicate not in (PROV.wasGeneratedBy, PROV.wasRevisionOf, PROV.generatedAtTime):
            graph.add((version, predicate, value))
    graph.add((version, PROV.wasGeneratedBy, activity))
    graph.add((version, PROV.generatedAtTime, Literal(now, datatype=XSD.dateTime)))
    graph.add((activity, RDF.type, PROV.Activity))
    graph.add((activity, PROV.endedAtTime, Literal(now, datatype=XSD.dateTime)))
    if parent:
        graph.add((version, PROV.wasRevisionOf, URIRef(parent)))
    return version


def serialize(graph):
    for prefix, namespace in {
        "rw": RW, "ui": UI, "prov": PROV, "amo": AMO,
        "cito": Namespace("http://purl.org/spar/cito/"), "qudt": Namespace("http://qudt.org/schema/qudt/"),
        "unit": Namespace("http://qudt.org/vocab/unit/"),
    }.items():
        graph.bind(prefix, namespace)
    return graph.serialize(format="turtle")


def validate_graph(graph):
    conforms, report, _ = validate(graph, shacl_graph=SHAPES, ont_graph=MODEL, inference="none")
    issues = []
    for result in report.subjects(RDF.type, SH.ValidationResult):
        messages = sorted(str(message) for message in report.objects(result, SH.resultMessage))
        issues.append({
            "focus": str(report.value(result, SH.focusNode) or ""),
            "path": str(report.value(result, SH.resultPath) or ""),
            "severity": str(report.value(result, SH.resultSeverity) or SH.Violation).rsplit("#", 1)[-1],
            "message": " ".join(messages),
        })
    return {"conforms": bool(conforms), "issues": sorted(issues, key=lambda issue: (issue["focus"], issue["path"], issue["message"]))}


class VersionStorage:
    def __init__(self, path):
        self.path = path
        path.parent.mkdir(parents=True, exist_ok=True)
        with self.connect() as db:
            db.execute(
                "CREATE TABLE IF NOT EXISTS versions ("
                "number INTEGER PRIMARY KEY, iri TEXT UNIQUE NOT NULL, "
                "project TEXT NOT NULL, title TEXT NOT NULL, created TEXT NOT NULL, turtle TEXT NOT NULL)"
            )

    def connect(self):
        connection = sqlite3.connect(self.path)
        connection.row_factory = sqlite3.Row
        return connection

    def list(self):
        with self.connect() as db:
            rows = db.execute("SELECT number, iri, project, title, created FROM versions ORDER BY number DESC").fetchall()
        return [dict(row) for row in rows]

    def read(self, number):
        with self.connect() as db:
            row = db.execute("SELECT * FROM versions WHERE number = ?", (number,)).fetchone()
        if row is None:
            return None
        version = dict(row)
        graph = Graph().parse(data=version.pop("turtle"), format="turtle")
        upgraded = upgrade_map(graph)
        return {**version, "triples": to_wire(graph), "upgraded": upgraded}

    def write(self, graph, parent):
        now = datetime.now(timezone.utc).isoformat()
        version = stamp(graph, parent, now)
        project = str(graph.value(version, PROV.specializationOf) or "")
        title = str(graph.value(version, RDFS.label) or "Pesquisa sem título")
        with self.connect() as db:
            cursor = db.execute(
                "INSERT INTO versions (iri, project, title, created, turtle) VALUES (?, ?, ?, ?, ?)",
                (str(version), project, title, now, serialize(graph)),
            )
            number = cursor.lastrowid
        return {
            "number": number, "iri": str(version), "project": project,
            "title": title, "created": now, "triples": to_wire(graph),
        }


class Handler(BaseHTTPRequestHandler):
    def respond(self, data, status=HTTPStatus.OK):
        if not isinstance(data, bytes):
            body = json.dumps(data, ensure_ascii=False).encode("utf-8")
            mime = "application/json; charset=utf-8"
        else:
            mime, body = FILES[self.path][1], data
        self.send_response(status)
        self.send_header("Content-Type", mime)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        self.wfile.write(body)

    def body(self):
        if self.headers.get_content_type() != "application/json":
            raise ValueError("Envie um corpo JSON.")
        size = int(self.headers.get("Content-Length", "0"))
        if not 0 < size <= MAX_BODY:
            raise ValueError("O tamanho máximo da solicitação é 8 MB.")
        data = json.loads(self.rfile.read(size))
        if not isinstance(data, dict):
            raise ValueError("Envie um objeto JSON.")
        return data

    def do_GET(self):
        if self.path in FILES:
            self.respond((ROOT / "web" / FILES[self.path][0]).read_bytes())
        elif self.path == "/api/blank":
            self.respond({"triples": to_wire(new_graph())})
        elif self.path == "/api/versions":
            self.respond(self.server.storage.list())
        elif self.path.startswith("/api/versions/") and self.path.rsplit("/", 1)[-1].isdecimal():
            try:
                version = self.server.storage.read(int(self.path.rsplit("/", 1)[-1]))
            except ValueError as error:
                self.respond({"error": str(error)}, HTTPStatus.BAD_REQUEST)
                return
            if version is None:
                self.respond({"error": "Versão não encontrada."}, HTTPStatus.NOT_FOUND)
            else:
                self.respond(version)
        else:
            self.respond({"error": "Recurso não encontrado."}, HTTPStatus.NOT_FOUND)

    def do_POST(self):
        actions = ("/api/import", "/api/export", "/api/validate", "/api/versions")
        if self.path not in actions:
            self.respond({"error": "Recurso não encontrado."}, HTTPStatus.NOT_FOUND)
            return
        try:
            data = self.body()
            if self.path == "/api/import":
                try:
                    graph = Graph().parse(data=data["turtle"], format="turtle")
                except Exception as error:
                    raise ValueError(f"Turtle inválido. {error}") from error
                version = version_of(graph)
                upgraded = upgrade_map(graph)
                self.respond({"triples": to_wire(graph), "iri": str(version), "upgraded": upgraded})
                return

            graph = to_graph(data["triples"])
            version_of(graph)
            upgrade_map(graph)
            if self.path == "/api/validate":
                self.respond(validate_graph(graph))
            elif self.path == "/api/versions":
                self.respond(self.server.storage.write(graph, data.get("parent")), HTTPStatus.CREATED)
            else:
                if data.get("draft"):
                    stamp(graph, data.get("parent"), datetime.now(timezone.utc).isoformat())
                self.respond({"turtle": serialize(graph)})
        except (ValueError, TypeError, KeyError) as error:
            self.respond({"error": str(error)}, HTTPStatus.BAD_REQUEST)


def main():
    parser = ArgumentParser(description="Editor local de argumentos científicos")
    parser.add_argument("--port", type=int, default=0, help="porta local (0 escolhe uma porta livre)")
    parser.add_argument("--database", type=Path, default=ROOT / ".argumenta" / "versions.sqlite")
    options = parser.parse_args()
    with ThreadingHTTPServer(("127.0.0.1", options.port), Handler) as server:
        server.storage = VersionStorage(options.database)
        print(f"Editor disponível em http://127.0.0.1:{server.server_port}", flush=True)
        server.serve_forever()


if __name__ == "__main__":
    main()
