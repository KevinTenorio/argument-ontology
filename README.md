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
