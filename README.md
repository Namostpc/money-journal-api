# money-journal-api

Personal income and expense journal as a REST API.
Users keep accounts (where money is) and categories (what it is for, income or expense), record transactions with a note and a slip image, and get totals for any month, year, account or category.

## Tech stack

- Node.js 24 + TypeScript
- Fastify 5
- TypeORM + PostgreSQL 16
- Joi (validates body, query and params of every request)
- Docker Compose (database)

## How to run

Requirements: Node.js 24, npm, Docker.

1. Start PostgreSQL:
   ```bash
   docker compose up -d
   ```
2. Install packages:
   ```bash
   npm install
   ```
3. Create a `.env` file in the project root (see [Environment variables](#environment-variables)). Example for the database in `docker-compose.yml`:
   ```env
   NODE_ENV=development
   HOST=0.0.0.0
   PORT=3000
   LOG_LEVEL=info
   DATABASE_URL=postgres://money:money@localhost:5432/money_journal
   ```
4. Start the server:
   ```bash
   npm run dev
   ```
   Migrations run automatically on start (`migrationsRun: true`), so the tables are created on the first run.
5. Check it works:
   ```bash
   curl http://localhost:3000/health
   ```
   → `{"status":"ok"}`

Production build:
```bash
npm run build
npm start
```

### Environment variables

`.env` is not committed. Create it yourself.

| Name | Required | Default | Description |
|---|---|---|---|
| `DATABASE_URL` | yes | – | PostgreSQL connection string |
| `PORT` | no | `3000` | HTTP port |
| `HOST` | no | `0.0.0.0` | Address to listen on |
| `LOG_LEVEL` | no | `info` | Fastify log level (`debug`, `info`, `warn`, `error`) |
| `NODE_ENV` | no | `development` | Environment name |

### Scripts

| Script | What it does |
|---|---|
| `npm run dev` | Run with tsx in watch mode |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run the compiled build |
| `npm run migration:generate -- src/db/migrations/<Name>` | Generate a migration from entity changes |
| `npm run migration:run` | Run pending migrations |
| `npm run migration:revert` | Revert the last migration |

## Trying the API

Ready-made requests:
- Postman: import `postman/money-journal-api.postman_collection.json`. Run Register, then Login. Login saves the token into the collection, and the create requests save the new ids.
- `request-http/` for VS Code REST Client or JetBrains HTTP Client.

Log in first: the login request saves the token, and the other requests use it.

## Authentication

Custom session tokens, no JWT.

- `POST /auth/login` returns a random token (32 bytes). The database stores only its SHA-256 hash.
- Send it as `Authorization: Bearer <token>` on every protected route.
- A token is valid for 1 day.
- Each login is a separate session, saved with the device's `User-Agent`. A user can list their sessions, log out one device or log out all devices.
- Passwords are hashed with scrypt.

Rules:
- `username`: 3–30 characters, letters, digits or `-`.
- `password`: 8–128 characters, at least one uppercase letter, one digit and one special character.

## Endpoints

All routes except `/health`, `/auth/register` and `/auth/login` need a Bearer token.
Every list is paginated with `page` (default `1`) and `limit` (`10`, `20`, `50` or `100`, default `10`).
A user can only see and change their own data. Another user's resource returns `404`.

### Health
| Method | Path | Description |
|---|---|---|
| GET | `/health` | Server and database check |

### Auth
| Method | Path | Body / Query | Description |
|---|---|---|---|
| POST | `/auth/register` | `{ username, email, password }` | Create a user (201) |
| POST | `/auth/login` | `{ identifier, password }` | `identifier` is username or email. Returns `{ token, expireDate }` |
| GET | `/auth/me` | – | Current user |
| GET | `/auth/sessions` | `page`, `limit` | Logged-in devices. `current: true` marks this one |
| POST | `/auth/logout` | – | Log out this device |
| POST | `/auth/logout-all` | – | Log out every device |

### Accounts
| Method | Path | Body / Query | Description |
|---|---|---|---|
| GET | `/account/me` | `page`, `limit` | List accounts |
| POST | `/account/create` | `{ name }` | Create an account |
| DELETE | `/account/:id` | – | Delete an account and its transactions |

### Categories
| Method | Path | Body / Query | Description |
|---|---|---|---|
| GET | `/category` | `page`, `limit` | List categories |
| POST | `/category/create` | `{ name, type }` | `type` is `income` or `expense` |
| DELETE | `/category/:id` | – | Delete a category and its transactions |

Names are unique per user: account by `name`, category by `name` + `type` (so "Other" can exist as both income and expense). A duplicate returns `409`.

### Transactions
| Method | Path | Body / Query | Description |
|---|---|---|---|
| POST | `/transactions/create` | `{ account_id, category_id, amount, date, note? }` | `amount` > 0, `date` as `YYYY-MM-DD`, `note` up to 500 characters |
| GET | `/transactions/me` | `page`, `limit`, `year`, `month`, `account_id`, `category_id` | List, newest date first |
| GET | `/transactions/summary` | `year`, `month`, `account_id`, `category_id` | `{ income, expense, balance }` |
| POST | `/transactions/:id/slip` | `multipart/form-data`, one file | Attach a slip image (JPEG or PNG, max 5 MB) |
| DELETE | `/transactions/:id` | – | Delete a transaction |

Filters:
- All filters are optional and can be combined.
- `month` needs `year`. `year` alone covers the whole year.
- Income or expense comes from the transaction's category `type`.

Examples:
```
GET /transactions/me?year=2026&month=12&category_id=3&page=1&limit=20
GET /transactions/summary?year=2026&month=12
```

## Profanity filter

Rude words in a transaction note, an account name or a category name are replaced with `***` before saving.
The word list is in `src/utils/profanity/profanity.ts`.

## Errors

All errors use one shape:
```json
{ "error": { "code": "VALIDATION_ERROR", "message": "Invalid request", "details": [{ "path": "limit", "message": "\"limit\" must be one of [10, 20, 50, 100]" }] } }
```

| Status | When |
|---|---|
| 400 | Invalid body, query or params |
| 401 | Missing, invalid or expired token |
| 404 | Not found, or belongs to another user |
| 409 | Duplicate username, email, account or category |
| 413 | Slip file too large |

## Project structure

```
src/
  app.ts              Fastify setup, Joi validator, error handler, routes
  server.ts           Start and graceful shutdown
  config/             Reads .env
  db/                 Data source and migrations
  entities/           TypeORM entities
  modules/            One folder per feature: route, service, schema, type
  utils/              Errors, hashing, pagination, profanity filter
request-http/         Sample requests
```

## Known limitations

- The slip file type is checked from the `Content-Type` the client sends, not from the file content.
- Uploading a new slip, or deleting a transaction, leaves the old file in `uploads/`.
- There is no route to download a slip yet. Its path is returned as `slip_path`.
- The Thai profanity filter matches inside longer words, because Thai has no spaces between words.
- Accounts and categories cannot be renamed. Delete and create again.

## Not done

- Dockerfile for the API (only the database runs in Docker)
- Daily spending allowance until month end
- Export (CSV / JSON / XLSX) and import
- Multiple languages (th / en)
- Google Sheets integration
- Automated tests
