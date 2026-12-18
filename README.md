# The Prevention Desk

The Prevention Desk is a project for ICC/NFPA exam-prep digital products. See
[`GOAL.md`](GOAL.md) for the project goal and its current framing.

## Repository layout

| Path | Contents |
| --- | --- |
| `.github/` | GitHub configuration and workflow definitions |
| `docs/` | Repository documentation, including the [repository map](docs/repo-map.md) |
| `files/` | Product, brand, and business documents and assets |
| `hidden_files/` | Internal research, audits, drafts, and build tooling |
| `mobile/` | Expo/React Native mobile application |
| `webapp/` | Next.js web application |
| `webapp/app/` | Web application routes and pages |

## Run the webapp locally

The webapp's scripts are defined in [`webapp/package.json`](webapp/package.json).
From `webapp/`, run:

```sh
npm run dev
```

Available scripts:

| Script | Purpose |
| --- | --- |
| `dev` | Start the development server |
| `build` | Build the webapp |
| `start` | Start the built webapp |
| `lint` | Run ESLint |
