// Perfil 0.3 do mapa, conforme GUIA-MODELAGEM.md.
export const modelingPrompt = `Leia o artigo anexado ou os materiais que descrevem a pesquisa. Transforme o argumento científico em um mapa RDF 1.1 Turtle seguindo o perfil de importação 0.3 descrito abaixo. Se tiver acesso a GUIA-MODELAGEM.md, model.ttl e shapes.ttl, consulte esses arquivos para conferir o vocabulário e as regras.

## Leia as fontes e identifique o argumento

1. Formule em uma frase a afirmação central que os autores defendem ou que a pesquisa pretende investigar. Preserve o escopo e o grau de certeza. Identifique hipóteses subordinadas, premissas, testes, o trabalho necessário para executá-los e as evidências que sustentam ou contrariam as afirmações.
2. Distinga planos, resultados observados e interpretações. Use o registro de decisões mais recente quando houver versões divergentes e documente divergências relevantes no relatório do nó. Fundamente cada avaliação em informação rastreável. Omita detalhes sem apoio nas fontes e aponte lacunas. Se nenhum material estiver disponível, solicite o artigo ou o contexto antes de gerar o mapa.

## Modele o mapa

- Use IRIs estáveis e distintos em um namespace do projeto. Crie exatamente um recurso com IRI do tipo rw:MapVersion, com rdfs:label, prov:specializationOf apontando para o IRI estável do mapa e rw:rootThesis apontando para a hipótese central.
- Declare cada nó referenciado como rw:Hypothesis, rw:Test, rw:Development ou rw:Resource, com um único rdfs:label curto. Use rw:description para o enunciado ou escopo e rw:report para resultados, interpretação, pendências e localização nas fontes. Use rw:reportResource para apontar para DOI, URL ou um recurso com dct:identifier contendo o caminho relativo do documento.
- Em rw:status, use IRIs do vocabulário rw. Hipótese aceita Unsubstantiated, Assumed, Corroborated ou Refuted. Omita o status quando o juízo estiver em aberto. Teste exige Planned, InProgress, Completed, Passed, Failed ou Waived. Desenvolvimento exige Planned, InProgress ou Completed. Recurso exige Draft ou Recorded. Use Draft para saídas previstas. Em recursos, rw:resourceKind pode ser rw:Source, rw:Dataset, rw:Result ou rw:Analysis.
- Inclua rw:report em testes Completed, Passed ou Failed e em desenvolvimentos Completed. Use rw:waiverReason em testes Waived. Registre o juízo científico sobre a hipótese separadamente do status do teste.
- Use rw:tests de teste para hipótese ou desenvolvimento, rw:enables de desenvolvimento para teste ou desenvolvimento e rw:requiresVerification da atividade dependente para o teste de verificação. Use rw:assumesHypothesis de hipótese ou desenvolvimento para a premissa, rw:uses e rw:produces de teste para recurso e rw:supports de recurso para hipótese quando o apoio direto estiver documentado. Grave as relações na direção indicada e evite ciclos de pré-requisitos e premissas.
- Quando houver um critério documentado, ligue o teste via rw:criterion a um rw:Criterion com rw:metric e, se pertinente, rw:scope. Limites quantitativos usam rw:comparator (rw:LessThanOrEqual, rw:GreaterThanOrEqual ou rw:Equal) junto com rw:threshold, um qudt:QuantityValue com qudt:numericValue decimal e qudt:hasUnit com IRI da unidade.
- Quando as fontes documentarem uma avaliação, crie um rw:Assessment por par teste–hipótese. Use rw:basedOnTest para um teste Completed, Passed ou Failed que investigue a hipótese em rw:tests. Use rw:assessedHypothesis para a mesma hipótese, rw:outcome (rw:Supports, rw:Contradicts ou rw:Inconclusive) e rw:rationale com o juízo fundamentado.
- Na própria hipótese, vincule os papéis de Toulmin sustentados pelas fontes. Use rw:hasEvidence para amo:Evidence, rw:hasWarrant para amo:Warrant, rw:hasBacking para amo:Backing, rw:hasQualifier para amo:Qualifier e rw:hasRebuttal para amo:Rebuttal. Dê um IRI próprio a cada ocorrência. A evidência usa rw:expresses para um recurso ou hipótese. Nos demais papéis, escolha entre rw:roleText e rw:expresses. Se o respaldo fundamentar uma garantia identificada, ligue a ocorrência de respaldo à garantia via amo:backs. Omita os papéis em aberto.

## Namespaces do mapa

@prefix rw: <https://example.org/research-workflow/v1#> .
@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .
@prefix prov: <http://www.w3.org/ns/prov#> .
@prefix amo: <http://purl.org/spar/amo/> .
@prefix dct: <http://purl.org/dc/terms/> .
@prefix qudt: <http://qudt.org/schema/qudt/> .
@prefix unit: <http://qudt.org/vocab/unit/> .

## Entregue e confira

Entregue um único arquivo .ttl em UTF-8, com um único grafo e até 2 MiB. Se a interface só permitir texto, entregue o Turtle em um único bloco de código pronto para salvar. Confira a sintaxe, a versão única, os tipos e rótulos dos nós, as direções das relações e a rastreabilidade das evidências. Se tiver acesso ao editor do mapa ou ao validador SHACL com shapes.ttl e model.ttl, valide o arquivo, corrija os erros e informe o resultado da validação. Fora do Turtle, liste o que ficou pendente, inconclusivo ou depende de confirmação.

## Material da pesquisa

[Anexe o artigo ou cole aqui o texto, os links ou o contexto da pesquisa.]`;
