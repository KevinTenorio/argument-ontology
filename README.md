# Editor de mapas de argumentos

Editor local de argumentos científicos. Ao abrir o editor, você começa com um mapa vazio.

O [guia de modelagem e importação](GUIA-MODELAGEM.md) descreve o perfil RDF e traz um exemplo Turtle completo para quem vai preencher um mapa a partir de outro projeto.

## Executar no Windows

Use Python 3.10 ou superior e execute os comandos na pasta do projeto.

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe server.py
```

Abra o endereço `http://127.0.0.1:...` exibido no terminal. O servidor escolhe uma porta livre. Para usar uma porta específica, passe `--port 8080`.

## Editar e versionar

- Use **Novo nó** para adicionar um elemento, arraste-o no canvas e edite seus campos no painel **Detalhes**.
- Novos mapas usam **Hipótese**, **Teste**, **Desenvolvimento** e **Recurso**. A hipótese principal ocupa o papel de tese. Ao abrir mapas anteriores, o app migra os papéis dos antigos nós Argumento para as afirmações correspondentes.
- No painel do teste, **Entradas** e **Saídas** ligam recursos reutilizáveis. Na hipótese, use **Raciocínio de Toulmin** para adicionar garantias, qualificadores e exceções. No canvas, conecte evidências à hipótese e respaldos às garantias correspondentes.
- No painel da hipótese, **Avaliações dos testes** permite abrir cada teste, consultar suas saídas e editar o juízo sobre a hipótese. A seção **Fontes** reúne referências anexadas e proveniência em uma linha por fonte.
- Use **Conectar** e selecione a origem e o destino. O editor mostra as relações disponíveis para os dois tipos de nó.
- **Habilita** liga um desenvolvimento a outro desenvolvimento ou teste. **Requer aprovação de** torna um teste uma verificação que condiciona a liberação de outra atividade. **Assume que** registra uma premissa e sinaliza quando ela é refutada.
- **Salvar versão** grava o mapa completo, com as posições dos nós movidos, em `.argumenta/versions.sqlite`. **Versões** reabre um mapa salvo. Salvar depois de reabrir uma versão cria outra entrada no histórico.
- **Exportar Turtle** baixa o estado atual. **Importar Turtle** aceita arquivos Turtle com um único recurso `rw:MapVersion`.
- **Copiar prompt Turtle** copia instruções baseadas no guia de modelagem para usar com um agente e o artigo ou contexto da pesquisa. Abra o arquivo gerado com **Importar Turtle**.
- **Validar SHACL** executa a validação do estado atual com `model.ttl` e `shapes.ttl`. As pendências aparecem em um relatório e o botão de salvar continua disponível.

O app usa o navegador local e SQLite. Os dados e versões ficam na máquina em que você executa o servidor.

## Sugestões para próximas iterações

Estas sugestões vieram do mapa do manuscrito FVDAM e do mapeamento do projeto de geração automática de testes e de 13 artigos.

| Sugestão | Caso de uso |
|---|---|
| Qualificar o papel de cada entrada de teste | O T1 combina parâmetros de geometria e materiais da A61, uma referência numérica 3D e um protocolo que fixa o critério. Hoje todos entram por `rw:uses`. |
| Representar a execução separadamente do teste planejado | A A62 terá rodadas por sistema, idealização do cruzamento, malha e forma do fio. Cada execução pode fixar a configuração, a versão do código e a saída correspondente. |
| Vincular a avaliação aos recursos que sustentam seu juízo | O resultado da A13 sustenta H1 no caso-base, enquanto a A14 serve de exploração para H3. Uma avaliação poderia referenciar o resultado exato e explicitar o escopo desse uso. |
| Explicitar disponibilidade de entradas e estado da evidência | A geometria da A61 está incompleta e bloqueia a A62. O modelo atual representa o fechamento do conjunto de dados como trabalho preparatório. H2 também ilustra a falta de um estado inconclusivo na hipótese. |
| Representar perguntas abertas e sua hierarquia | No projeto de geração automática de testes, uma hipótese de trabalho atravessa parte das quatro perguntas de pesquisa. Perguntas e subperguntas precisam de vínculos próprios. |
| Registrar observações quantitativas junto ao resultado | No Req2Test-Bench, a taxa de passagem e a proporção de testes com detecção equivalente à referência têm condições e denominadores próprios. Uma observação precisa identificar a métrica, o valor, a população, o numerador, o denominador e a configuração aplicáveis. |
| Mostrar atribuição e tipo de avaliação e de investigação | O painel pode identificar quem realizou a avaliação e distinguir resultados relatados pelos autores, reanálises, replicações e interpretações bibliográficas. O tipo de investigação também permite identificar revisões de literatura. |
