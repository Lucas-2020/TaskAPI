✅ CRUD de Tarefas (Node.js) + Importação via CSV

API simples em **Node.js (Express)** para gerenciamento de tarefas (**CRUD completo**) com persistência em arquivo **JSON (`db.json`)** e rotina de **importação em massa** via **CSV** usando `csv-parse`.

-------------------------------------------//-------------------------------------------

📦 Tecnologias e dependências


• **Node.js** (recomendado: LTS recente)

• **Yarn** como gerenciador de pacotes

• **Express** (API HTTP)

• **csv-parse** (leitura e parse do CSV)

• Persistência local com **fs/promises** em `db.json`

-------------------------------------------//-------------------------------------------

📁 Estrutura do projeto


• 🗂️ `src/server.js` → inicializa o servidor e middlewares

• 🗂️ `src/routes.js` → define as rotas da API

• 🗂️ `src/controllers/task/crudController.js` → regras de negócio + validações

• 🗂️ `src/database/persist.js` → CRUD no `db.json` (sem banco de dados)

• 🧾 `db.json` → arquivo criado automaticamente na raiz (persistência)

• 📄 `import-csv.js` → script para importar tarefas em massa via `tasks.csv`

• 📄 `tasks.csv` → arquivo CSV de exemplo para importação

• 📄 `insomnia-tests.json` (exemplo) → coleção do Insomnia com as rotas

-------------------------------------------//-------------------------------------------

🧠 Modelo da Task (estrutura)

Cada tarefa possui:


• `id` (UUID)

• `title`

• `description`

• `completed_at` (null ou data ISO)

• `created_at` (data ISO)

• `updated_at` (data ISO)

-------------------------------------------//-------------------------------------------

🚀 Como instalar e rodar

🟢 1) Instalar dependências

• Na raiz do projeto:

`yarn add express`

`yarn add csv-parse`

🟢 2) Subir a API

• Rodando em modo watch:

`yarn cache clean && yarn dev`

• A API sobe em:

`http://localhost:3333`

-------------------------------------------//-------------------------------------------

🧪 Rotas disponíveis (CRUD)

✅ Criar tarefa

• POST /tasks

• Body (JSON):

✅ Listar tarefas (com filtros)

• GET /tasks

• Filtros via query:

• /tasks?search=texto

• /tasks?title=algo

• /tasks?description=algo

✅ Atualizar tarefa

• PUT /tasks/:id

• Body (JSON) — pode enviar title e/ou description:

✅ Alternar concluída / não concluída

• PATCH /tasks/:id/complete

• Alterna completed_at entre null e data ISO

✅ Remover tarefa

• DELETE /tasks/:id

-------------------------------------------//-------------------------------------------

📥 Importação de tarefas via CSV (script)

Esse projeto faz importação via script (não é upload por rota).

✅ Formato esperado do CSV

• Arquivo com header:

`title,description
Task 01,Descrição da Task 01
Task 02,Descrição da Task 02`

✅ Como importar (Windows / CMD)

⚠️ A API precisa estar rodando antes.

• Suba a API:

`yarn dev`

• Em outro terminal, rode:

`node import-csv.js tasks.csv`

✅ O script vai:

• Ler o CSV

• Para cada linha, fazer POST /tasks

• Ignorar linhas inválidas

• Mostrar quantas tarefas foram importadas

💡 Se der erro ECONNREFUSED, significa que a API não estava acessível em http://localhost:3333.

-------------------------------------------//-------------------------------------------

🧪 Como testar no Insomnia

✅ Você pode importar o JSON da coleção `CRUD_INSOMNIA.json` (na raiz do projeto) no Insomnia:

• Insomnia → Import/Export

• Import Data

• Selecione o arquivo .json (coleção)

📌 Dica:

• Rode primeiro POST /tasks

• Copie o id retornado

• Use esse id nas rotas PUT, PATCH, DELETE

-------------------------------------------//-------------------------------------------

📌 Observações importantes

• db.json é criado automaticamente na raiz na primeira execução

• Não há banco de dados — é persistência via arquivo

• Projeto usando ESM ("type": "module")