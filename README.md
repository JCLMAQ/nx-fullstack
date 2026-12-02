# Nx Fullstack — Utilisateurs

Monorepo TypeScript avec Angular 22, NestJS 12 et PostgreSQL 18. La page Utilisateurs permet de créer, consulter, modifier et supprimer des utilisateurs. Elle charge sa route à la demande et utilise les signaux Angular. L’API valide les entrées et renvoie notamment 400, 404 ou 409 selon le cas.

| Outil | Version épinglée |
|---|---|
| Nx et ses plugins | 24.0.6 |
| Angular / builder Angular | 22.2.6 / 22.2.7 |
| NestJS | 12.5.1 |
| esbuild backend | 0.28.2 |
| Prisma CLI / client PostgreSQL | 8.0.0-rc.34 / 8.0.0-rc.24 |
| TypeScript | 6.0.3 |
| pnpm | 12.11.2 |

Prisma 8 est une [version candidate](https://www.prisma.io/docs/orm/release-status). Le client utilisé est `@prisma/orm-postgres`. Les versions du CLI et du client sont indépendantes. Angular 22 requiert TypeScript 6.0.x. Utiliser Node.js 24 LTS (24.15 ou plus récent dans la branche 24) ou Node.js 26.

## Démarrage local

Prérequis : Node.js, pnpm 12.11.2 et Docker avec Compose.

```sh
pnpm install --frozen-lockfile
cp .env.example .env
pnpm db:docker:up
pnpm db:migrate
pnpm dev
```

Ouvrir <http://localhost:4200/users>. Le serveur Angular redirige `/api/*` vers NestJS sur le port 3000. Le backend est lié à l’interface locale par défaut. Après une modification du backend, relancer la tâche de développement pour le reconstruire.

La base locale écoute sur `127.0.0.1:55432` par défaut. Si le port est occupé, définir `POSTGRES_PORT` dans `.env` et modifier le port de `DATABASE_URL` en conséquence. Les scripts qui utilisent `.env` passent par dotenvx pour charger aussi les variables chiffrées. En production, servir `dist/apps/frontend/browser` avec un repli vers `index.html` pour les routes Angular et rediriger `/api` vers NestJS via le même domaine. Utiliser une base et des secrets de production distincts. Le CRUD de démonstration n’implémente pas l’authentification.

## Vérifications

```sh
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm db:verify
pnpm test:integration
```

Le build backend produit `dist/apps/backend/main.mjs` ; `pnpm start:api` le démarre avec les dépendances du projet installées. esbuild regroupe les bibliothèques du workspace et laisse les dépendances npm externes. Les injections NestJS utilisent des jetons explicites, car esbuild n’émet pas les métadonnées TypeScript de décorateurs.

Le test d’intégration lance le bundle NestJS sur le port 33001 (`TEST_PORT` pour le changer), utilise la base configurée et vérifie les routes HTTP contre PostgreSQL. Utiliser une base de développement. La route `GET /api/health` confirme que l’API répond ; `pnpm db:verify` vérifie la base.

## Organisation

- `apps/frontend` : amorçage Angular et routes.
- `apps/backend` : assemblage de l’API NestJS.
- `libs/frontend` : client HTTP et fonctionnalité Users.
- `libs/backend` : configuration, module Users et adaptateur Prisma.
- `libs/shared` : contrats HTTP et utilitaires sans dépendance à un framework.
- `prisma` : contrat PSL (`schema.prisma`) et migrations versionnées.

`pnpm exec nx graph` affiche les dépendances. ESLint interdit notamment les imports frontend vers le backend, et les imports des fonctionnalités vers l’adaptateur de données. Le module métier définit le contrat du dépôt Users ; NestJS y injecte l’adaptateur Prisma.

## Évolution de la base

Modifier les fichiers du contrat dans `prisma/`, puis exécuter :

```sh
pnpm db:emit
pnpm exec prisma migration plan --name nom_de_la_migration
pnpm db:migrate
pnpm db:verify
```

Relire la migration avant de l’appliquer. Versionner le contrat émis et les fichiers sous `prisma/migrations`. Le contrat émis est inclus dans le dépôt pour que les builds fonctionnent sans connexion à PostgreSQL.

Vérifié le 17 novembre 2026 sous Node.js 26.13.1 et PostgreSQL 17.12 : installation avec le lockfile, builds de production, vérification TypeScript, ESLint, neuf tests Vitest, migration sur base vide et test HTTP du CRUD. Le proxy du serveur Angular a également été vérifié sur les routes `/api/health` et `/api/users`.
