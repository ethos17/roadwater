# Roadwater

A synth and music gear store. Term project for CSC 317.

Express 5, Pug, SQLite, plain CSS. The products are made up, the payment is fake, and no real card is ever accepted.

## Run it

Needs Node 22 or newer.

```sh
npm install
npm start        # http://localhost:3000
```

The database is created and filled with products on first start, at `data/roadwater.db`.

| Command | What it does |
| --- | --- |
| `npm run dev` | Restarts when a file changes |
| `npm test` | Runs the app against an in-memory database |
| `npm run db:reset` | Deletes the local database and starts over |
| `npm run draw` | Redraws the product pictures |

## Where things are

```
server.js            starts the server
src/
  app.js             middleware and route setup
  config.js          environment variables
  db/                schema.sql, product catalog, seeding
  models/            all SQL lives here: users, products, cart, orders
  routes/            one file per area of the site, plus api/ for JSON
  middleware/        login checks, page variables, errors
  lib/               sessions, mock payment, input cleanup, formatting
public/
  css/ js/ fonts/ images/
  views/             Pug templates: products/, account/, cart/, info/
scripts/             drawing and database tools
test/                end-to-end tests
```

`public/views` holds the Pug source and is not served to the browser.

## Changing the design

- Colors, type sizes, and spacing are variables at the top of `public/css/base.css`.
- Shared pieces (header, buttons, cards, forms) are in `components.css`. Page layouts are in `pages.css`.
- Products are in `src/db/catalog.js`. Restart to apply changes.
- Pictures are `public/images/products/<slug>.svg`.

## Look inside the database

```sh
sqlite3 -box data/roadwater.db "SELECT * FROM cart_view WHERE username = 'Nina';"
```

## Deploying to Railway

SQLite needs a disk that survives restarts, so the service needs a volume.

| Variable | Value |
| --- | --- |
| `NODE_ENV` | `production` |
| `SESSION_SECRET` | a long random string |
| `DATABASE_PATH` | `/data/roadwater.db`, with a volume mounted at `/data` |

Overpass is used under the SIL Open Font License (`public/fonts/OFL.txt`).
