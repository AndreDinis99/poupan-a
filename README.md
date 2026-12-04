# Poupança

App pessoal para registar despesas e receitas, com descrição e categoria, e ver o total acumulado e o resumo de cada mês.

- **Backend:** ASP.NET Core Minimal API (.NET 10) + EF Core 10 + SQLite — `backend/Poupanca.Api`
- **Frontend:** Vite + React + React Router (JavaScript) — `frontend`

## Requisitos

- .NET SDK 10
- Node.js (versão LTS recente)

## Arrancar em desenvolvimento

Em dois terminais:

```bash
# 1) Backend — http://localhost:5112
cd backend/Poupanca.Api
dotnet run
```

```bash
# 2) Frontend — http://localhost:5173
cd frontend
npm install   # só na primeira vez
npm run dev
```

Abra <http://localhost:5173>. O Vite encaminha os pedidos `/api` para o backend.

A base de dados (`backend/Poupanca.Api/poupanca.db`) é criada automaticamente no primeiro arranque, já com as categorias pré-definidas. Para fazer cópia de segurança, basta copiar esse ficheiro (com o backend parado).

## API

| Método | Caminho | Descrição |
|---|---|---|
| GET | `/api/categorias?tipo=Despesa\|Receita` | Lista as categorias |
| GET | `/api/movimentos?ano=&mes=&tipo=` | Lista os movimentos (do mês, se indicado) |
| GET | `/api/movimentos/{id}` | Um movimento |
| POST | `/api/movimentos` | Cria um movimento |
| PUT | `/api/movimentos/{id}` | Atualiza um movimento |
| DELETE | `/api/movimentos/{id}` | Apaga um movimento |
| GET | `/api/resumo?ano=&mes=` | Total geral + resumo do mês (com totais por categoria) |

Exemplo de corpo para criar/atualizar:

```json
{ "tipo": "Despesa", "valor": 42.30, "data": "2026-12-03", "descricao": "Supermercado", "categoriaId": 1 }
```

Em desenvolvimento, a especificação OpenAPI está em <http://localhost:5112/openapi/v1.json>.

## Alterar o modelo de dados

O `dotnet-ef` está instalado como ferramenta local (`dotnet-tools.json` na raiz):

```bash
dotnet tool restore
cd backend/Poupanca.Api
dotnet ef migrations add NomeDaAlteracao
```

As migrations são aplicadas automaticamente ao arrancar o backend.
