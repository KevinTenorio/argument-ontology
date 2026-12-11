# Guia de modelagem e importação de mapas

Use este guia para transformar um projeto de pesquisa em um arquivo **Turtle (.ttl)** que possa ser aberto no editor. O guia descreve o perfil 0.3 do app. As definições formais ficam em [model.ttl](model.ttl) e as regras de validação em [shapes.ttl](shapes.ttl).

## Instrução para o agente que preencherá o mapa

1. Leia as fontes do projeto e identifique a afirmação principal, as hipóteses subordinadas, os pressupostos necessários, os testes e o trabalho que os habilita. Use o registro mais recente de decisões e mantenha divergências relevantes no relatório do nó.
2. Declare entradas e saídas reutilizáveis como recursos. Para cada teste, diga o que ele investiga, quais recursos usa, quais produz e qual critério permite interpretar o resultado.
3. Indique a origem das informações e se cada trabalho está previsto, em andamento ou concluído. Uma saída planejada pode aparecer como recurso em rascunho. Registre resultados e vereditos científicos quando estiverem sustentados pelas fontes.
4. Vincule os papéis de Toulmin pertinentes à própria hipótese. Deixe de fora papéis cujo conteúdo ainda esteja em aberto. Se já houver teste concluído e avaliação documentada, vincule ambos à hipótese.
5. Entregue um único arquivo `.ttl` com o mapa inteiro e informe, separadamente, o que ficou pendente, inconclusivo ou dependente de confirmação do usuário.

## Tipos de nó

| Nome no app | Classe RDF | Quando usar |
|---|---|---|
| Hipótese | `rw:Hypothesis` | Uma afirmação investigável, uma premissa assumida ou a conclusão principal. Use hipóteses separadas quando os enunciados puderem ser avaliados independentemente. |
| Teste | `rw:Test` | Uma atividade que investiga uma hipótese ou um desenvolvimento, como simulação, benchmark, ensaio ou comparação com a literatura. Um teste também pode servir como verificação necessária para liberar outra atividade. |
| Desenvolvimento | `rw:Development` | Trabalho que habilita um teste ou outro desenvolvimento, como implementar um método, preparar uma ferramenta ou consolidar um conjunto de dados indispensável. |
| Recurso | `rw:Resource` | Informação reutilizável, como uma publicação, conjunto de dados de entrada, figura de resultado ou análise. Um recurso pode ser usado em vários testes e desempenhar um papel no argumento. |

A tese é indicada por `rw:rootThesis` na versão do mapa. Um pressuposto é uma hipótese com status `rw:Assumed`. A relação `rw:assumesHypothesis` registra **quem depende dela como premissa**, independentemente do status escolhido.

### Atributos de um nó

| Propriedade | Cardinalidade | Preenchimento |
|---|---|---|
| IRI do nó e `rdf:type` | Um identificador e um tipo de canvas | Use um IRI estável, como `ex:comparacao-2d-3d`, e um dos quatro tipos da tabela. |
| `rdfs:label` | Exatamente um | Nome curto, legível no canvas. |
| `rw:description` | Opcional, até um | Enunciado completo, escopo, objetivo ou conteúdo do nó. |
| `rw:report` | Opcional, até um, sujeito ao status | O que foi feito, o que se observou, a interpretação, as pendências ou a seção da fonte. É obrigatório para testes em `rw:Completed`, `rw:Passed` ou `rw:Failed` e desenvolvimentos em `rw:Completed`. |
| `rw:status` | Até um. Obrigatório fora de Hipótese. | Use os IRIs da tabela de status, como `rw:Planned`. |
| `rw:reportResource` | Zero ou mais | IRIs de fontes e arquivos associados ao nó. Use DOI ou URL quando disponível. Um documento local pode ser representado por um IRI com `dct:identifier` contendo o caminho relativo à pasta da pesquisa. |
| `rw:resourceKind` | Opcional, até um, em Recurso | `rw:Source` (referência), `rw:Dataset` (dados), `rw:Result` (resultado) ou `rw:Analysis` (análise). |
| `rw:waiverReason` | Exatamente um em teste `rw:Waived` | Justificativa da dispensa. Nos demais estados, omita a propriedade. |
| `ui:x`, `ui:y` | Opcionais, use um par | Posição no canvas. Use valores numéricos, por exemplo `ui:x 250.0 ; ui:y 150.0`. O app atribui posições quando o par está ausente. |

Use texto não vazio, com etiqueta de idioma quando apropriado, como `"Comparar os modelos"@pt-BR`. O status em branco da hipótese é representado pela ausência de `rw:status`.

| Tipo | Valores de `rw:status` |
|---|---|
| Hipótese | `rw:Unsubstantiated` (não fundamentada), `rw:Assumed` (assumida), `rw:Corroborated` (corroborada), `rw:Refuted` (refutada) ou em branco. |
| Teste | `rw:Planned` (planejado), `rw:InProgress` (em andamento), `rw:Completed` (concluído), `rw:Passed` (aprovado), `rw:Failed` (reprovado), `rw:Waived` (dispensado). |
| Desenvolvimento | `rw:Planned`, `rw:InProgress` ou `rw:Completed`. |
| Recurso | `rw:Draft` (rascunho) ou `rw:Recorded` (registrado). |

**Bloqueado** é um estado visual calculado a partir dos pré-requisitos. A **avaliação de um teste** e o **status científico da hipótese** são registros independentes. Se a hipótese estiver inconclusiva ou à espera de evidência, é possível deixar seu status em branco e registrar a situação no relatório.

## Relações entre nós

| Predicado | Direção no RDF | Significado |
|---|---|---|
| `rw:tests` | Teste → Hipótese ou Desenvolvimento | Investiga a afirmação ou verifica a implementação. O inverso no painel é “é investigado por”. |
| `rw:enables` | Desenvolvimento → Desenvolvimento ou Teste | O trabalho na origem habilita a atividade no destino. A origem precisa estar `rw:Completed`. |
| `rw:requiresVerification` | Teste ou Desenvolvimento → Teste | A atividade na origem exige que a verificação no destino esteja `rw:Passed` ou `rw:Waived` com justificativa. |
| `rw:assumesHypothesis` | Hipótese ou Desenvolvimento → Hipótese | A origem assume o destino como premissa necessária. Uma premissa refutada, inclusive indiretamente, sinaliza a necessidade de reavaliar a origem. |
| `rw:uses` | Teste → Recurso | O teste usa o recurso como entrada, referência, protocolo ou outro insumo. |
| `rw:produces` | Teste → Recurso | O teste tem esse recurso como resultado, análise ou outra saída. Se a saída ainda é prevista, use `rw:Draft` e identifique isso no nome ou relatório. |
| `rw:supports` | Recurso → Hipótese | O recurso oferece evidência direta para a hipótese. O vínculo aparece como **sustenta** e o status da hipótese continua sendo avaliado manualmente. |

Grave somente a direção da tabela. Evite ciclos nos pré-requisitos combinados e na cadeia de premissas. Para documentar que um teste verifica um desenvolvimento, use `rw:tests`. Para exigir a aprovação desse teste antes de outra atividade, use `rw:requiresVerification` nessa atividade posterior. Assim, o desenvolvimento verificado pode habilitar o teste que o verifica, sem criar um ciclo de execução.

### Critérios e avaliações de teste

Um teste pode vincular vários critérios com `rw:criterion`. Cada `rw:Criterion` tem uma `rw:metric` textual obrigatória e pode ter um `rw:scope` textual. Para um limite quantitativo, informe juntos `rw:comparator` e `rw:threshold`.

- Os comparadores disponíveis são `rw:LessThanOrEqual` (≤), `rw:GreaterThanOrEqual` (≥) e `rw:Equal` (=). Para desigualdade estrita ou regra composta, escreva o critério em texto.
- O limite é um `qudt:QuantityValue`, com um `qudt:numericValue` decimal e um IRI em `qudt:hasUnit`. Para 5%, use `5.0` com `unit:PERCENT`.
- Uma `rw:Assessment` liga um teste executado em `rw:basedOnTest` à hipótese em `rw:assessedHypothesis`. A hipótese precisa estar em `rw:tests` do próprio teste, cujo status deve ser `rw:Completed`, `rw:Passed` ou `rw:Failed`.
- Toda avaliação tem um `rw:outcome` entre `rw:Supports`, `rw:Contradicts` e `rw:Inconclusive`, além de um texto `rw:rationale`. Prefira uma avaliação por par teste–hipótese. O painel da hipótese mostra as avaliações vinculadas, com acesso ao teste e suas saídas.

### Quando registrar apoio

- Se o apoio vem de um teste executado, registre as saídas com `rw:produces` e o juízo sobre a hipótese em `rw:Assessment`. O painel já permite chegar às saídas a partir da avaliação.
- Use `rw:hasEvidence` para indicar qual achado desempenha o papel de evidência no raciocínio de Toulmin da hipótese. Isso é útil quando o teste tem várias saídas e apenas parte delas sustenta a afirmação.
- Use `rw:supports` para um vínculo direto entre recurso e hipótese quando bastar indicar o apoio no canvas. Se o mesmo par já aparece como evidência de Toulmin, esse vínculo pode ser omitido.

A avaliação do teste não gera uma seta de apoio para cada saída. Quando precisar indicar uma saída específica, declare seu vínculo com a hipótese. O status científico da hipótese é editado manualmente.

## Decomposição de Toulmin

A hipótese já contém a afirmação. Ligue a ela cada **ocorrência de papel** de Toulmin e preencha o conteúdo na ocorrência. Use um IRI próprio por ocorrência, mesmo quando o mesmo recurso for usado em hipóteses diferentes.

| Ligação na hipótese | Tipo da ocorrência | Preenchimento |
|---|---|---|
| `rw:hasEvidence` | `amo:Evidence` | Dado ou resultado apresentado em apoio à afirmação. Use `rw:expresses` para vincular um recurso ou outra hipótese. |
| `rw:hasWarrant` | `amo:Warrant` | Regra ou justificativa que liga a evidência à afirmação. |
| `rw:hasBacking` | `amo:Backing` | Fundamento como literatura, teoria ou análise. Use `amo:backs` na ocorrência de respaldo para indicar qual garantia da hipótese ela fundamenta. |
| `rw:hasQualifier` | `amo:Qualifier` | Escopo, condições de validade ou grau de certeza da afirmação. |
| `rw:hasRebuttal` | `amo:Rebuttal` | Exceção ou condição em que a afirmação deixa de valer. |

Para garantia, respaldo, qualificador e exceção, use **um** entre `rw:roleText` com o texto e `rw:expresses` com o IRI de uma hipótese ou recurso. Os papéis podem se repetir e permanecer ausentes enquanto estiverem em aberto.

No canvas, a garantia aponta para a hipótese e o respaldo aponta para a garantia indicada em `amo:backs`. Quando esse vínculo estiver em aberto, o canvas mostra **respaldo sem garantia definida** junto à hipótese.

`prov:wasDerivedFrom` pode documentar a origem de um dado ou análise. Use CiTO para qualificar uma citação entre documentos quando o tipo de citação puder ser sustentado pela fonte. Para a proveniência do mapa, use os campos de versão abaixo. Registre materiais internos com um caminho relativo em `dct:identifier`, como no exemplo, para preservar uma referência legível em outra máquina.

## Arquivo de importação

- O importador recebe um arquivo **RDF 1.1 Turtle**, em UTF-8, com até **2 MiB** no seletor da interface. Coloque as triplas em um único grafo.
- Preserve os IRIs dos vocabulários do exemplo. O prefixo `rw:` continua apontando para `https://example.org/research-workflow/v1#`. Escolha um namespace próprio para os dados do projeto.
- Inclua **exatamente um** recurso IRI com tipo `rw:MapVersion`. Ele tem um `prov:specializationOf` que aponta para o IRI estável do mapa e pode ter um título em `rdfs:label`, uma hipótese principal em `rw:rootThesis` e uma versão anterior em `prov:wasRevisionOf`. A versão anterior pode ser referenciada pelo IRI sem carregar suas triplas no arquivo.
- `prov:generatedAtTime` registra a data e hora da versão. `prov:wasGeneratedBy` aponta para a atividade que gerou a versão. O editor preenche esses campos ao salvar uma nova versão. Para um mapa inicial, eles são opcionais.
- Declare os nós referenciados por relações do mapa com seus tipos e nomes. Use IRIs nos nós do canvas e nas ocorrências de Toulmin. Um nó em branco é suficiente para o valor de quantidade de um critério.
- A interface **Importar Turtle** abre o arquivo para edição. **Validar SHACL** confere o grafo sob demanda. **Salvar versão** grava o rascunho no histórico.

### Compatibilidade com mapas anteriores

Os mapas antigos podem conter `rw:Thesis` (tese), `rw:Statement` (enunciado genérico), `rw:Assumption` (pressuposto), `rw:EvidenceSummary` (resumo de evidência) e `rw:Verification` (verificação). Em mapas novos, use os quatro tipos da seção inicial.

Ao importar um Turtle ou reabrir uma versão antiga, o app move os papéis do `rw:Argument` para a afirmação identificada por `amo:hasClaim` e `rw:expresses`. Rascunhos sem afirmação vinculada viram hipóteses editáveis com status em branco. A migração grava em `amo:backs` o vínculo antes exibido quando um respaldo sem destino tinha uma única garantia no mesmo argumento. Exporte ou salve a versão aberta para obter o Turtle atualizado.

| Relação de mapas antigos | Direção e significado |
|---|---|
| `rw:refines` | Hipótese → Tese ou Hipótese. Detalha uma afirmação. Uma premissa necessária é expressa por `rw:assumesHypothesis`. |
| `rw:requires` | Teste → Desenvolvimento ou Verificação, ou Verificação → Desenvolvimento. Registra um pré-requisito. Nos mapas novos, use `rw:enables` ou `rw:requiresVerification` conforme o caso. |
| `rw:assumes` | No perfil anterior, ligava o argumento ao pressuposto. A migração registra `rw:assumesHypothesis` na afirmação e converte o pressuposto em hipótese assumida. |

### Exemplo completo

Os dados abaixo são fictícios. O exemplo mostra uma premissa, um desenvolvimento, sua verificação, um teste com entradas e saídas, uma avaliação e os papéis de Toulmin da hipótese.

```turtle
@prefix ex: <urn:pesquisa:exemplo:> .
@prefix rw: <https://example.org/research-workflow/v1#> .
@prefix ui: <https://example.org/research-workflow/ui#> .
@prefix amo: <http://purl.org/spar/amo/> .
@prefix prov: <http://www.w3.org/ns/prov#> .
@prefix dct: <http://purl.org/dc/terms/> .
@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .
@prefix qudt: <http://qudt.org/schema/qudt/> .
@prefix unit: <http://qudt.org/vocab/unit/> .

ex:versao-01 a rw:MapVersion ;
    rdfs:label "Comparação numérica de células"@pt-BR ;
    prov:specializationOf ex:mapa ;
    rw:rootThesis ex:hipotese .

ex:mapa a prov:Entity .

ex:hipotese a rw:Hypothesis ;
    rdfs:label "Equivalência no caso verificado"@pt-BR ;
    rw:description "A estratégia A reproduz o resultado de referência com erro de até 5% neste caso."@pt-BR ;
    rw:status rw:Corroborated ;
    rw:assumesHypothesis ex:linear ;
    rw:hasEvidence ex:evidencia ;
    rw:hasWarrant ex:garantia ;
    rw:hasBacking ex:respaldo ;
    rw:hasQualifier ex:qualificador ;
    ui:x 250.0 ; ui:y 0.0 .

ex:linear a rw:Hypothesis ;
    rdfs:label "Elasticidade linear"@pt-BR ;
    rw:status rw:Assumed .

ex:implementacao a rw:Development ;
    rdfs:label "Implementar a estratégia A"@pt-BR ;
    rw:status rw:Completed ;
    rw:report "A implementação está disponível para as comparações."@pt-BR ;
    rw:enables ex:verificacao, ex:comparacao .

ex:verificacao a rw:Test ;
    rdfs:label "Verificar a implementação contra solução conhecida"@pt-BR ;
    rw:status rw:Passed ;
    rw:tests ex:implementacao ;
    rw:report "A solução conhecida foi reproduzida no caso de controle."@pt-BR .

ex:comparacao a rw:Test ;
    rdfs:label "Comparar as estratégias"@pt-BR ;
    rw:status rw:Completed ;
    rw:report "O erro medido foi de 3% no caso analisado."@pt-BR ;
    rw:requiresVerification ex:verificacao ;
    rw:tests ex:hipotese ;
    rw:uses ex:entradas ;
    rw:produces ex:resultado ;
    rw:criterion ex:limite .

ex:limite a rw:Criterion ;
    rw:metric "Módulo do erro relativo frente à referência"@pt-BR ;
    rw:scope "Caso analisado"@pt-BR ;
    rw:comparator rw:LessThanOrEqual ;
    rw:threshold [ a qudt:QuantityValue ;
        qudt:numericValue 5.0 ; qudt:hasUnit unit:PERCENT ] .

ex:entradas a rw:Resource ;
    rdfs:label "Geometria e parâmetros da comparação"@pt-BR ;
    rw:status rw:Recorded ;
    rw:resourceKind rw:Dataset ;
    rw:reportResource ex:registro-entradas .

ex:registro-entradas a prov:Entity ;
    dct:identifier "estudo/modelo.csv" .

ex:resultado a rw:Resource ;
    rdfs:label "Resultado da comparação"@pt-BR ;
    rw:status rw:Recorded ;
    rw:resourceKind rw:Result ;
    rw:report "Erro de 3% no caso analisado."@pt-BR .

ex:avaliacao a rw:Assessment ;
    rw:basedOnTest ex:comparacao ;
    rw:assessedHypothesis ex:hipotese ;
    rw:outcome rw:Supports ;
    rw:rationale "O erro observado ficou dentro do limite fixado para o caso."@pt-BR .

ex:evidencia a amo:Evidence ; rw:expresses ex:resultado .
ex:garantia a amo:Warrant ;
    rw:roleText "A concordância dentro da tolerância sustenta a equivalência para a grandeza comparada."@pt-BR .
ex:respaldo a amo:Backing ;
    amo:backs ex:garantia ;
    rw:roleText "A tolerância foi definida com base na sensibilidade da grandeza comparada."@pt-BR .
ex:qualificador a amo:Qualifier ;
    rw:roleText "A conclusão se restringe ao caso analisado sob elasticidade linear."@pt-BR .
```

### Conferência antes de entregar

- Verifique se toda afirmação concluída tem evidência rastreável, se os resultados planejados aparecem como rascunhos e se nenhuma avaliação usa um teste pendente.
- Confira que o arquivo tenha uma versão do mapa, IRIs distintos para os nós, relações na direção correta e fontes suficientes para o leitor retomar o trabalho.
- Valide pelo editor ou rode o comando abaixo na raiz do projeto com as dependências instaladas. O resultado esperado é `Conforms: True`.

```powershell
.\.venv\Scripts\python.exe -m pyshacl -s shapes.ttl -e model.ttl .\meu-mapa.ttl
```

