# Production Deployment

## Before deployment

1. Copy `.env.production.example` to `.env.production`.
2. Replace every placeholder secret with a strong unique random value.
3. Set `CORS_ORIGINS` to the exact public HTTPS origin.
4. Terminate HTTPS at a reverse proxy or load balancer.
5. Never run `npm run seed` or set `ALLOW_TEST_SEED=true` in production.

Registration lets users request a non-admin role. Every new account remains pending until a Master Admin reviews and approves it; Master Admin cannot be requested through public registration. Passwords must be at least 8 characters and contain a lowercase letter, uppercase letter, number, and symbol.

## Local full-system staging test

Use an isolated stack and disposable credentials before preparing the university deployment:

1. Install and start Docker Desktop.
2. Copy `.env.staging.example` to `.env.staging`, replace every placeholder with unique test secrets, and use an email address you control for the initial test administrator.
3. From the repository root, start a separate project and volume:

   ```sh
   docker compose --env-file .env.staging -p lms-staging up -d --build
   docker compose --env-file .env.staging -p lms-staging ps
   ```

4. Open `http://localhost:8080`, sign in with the staging administrator, and exercise each role and workflow using test accounts and data only.
5. Inspect failures with `docker compose --env-file .env.staging -p lms-staging logs --tail=200`.

The `-p lms-staging` project name keeps its containers and database volume separate from the university deployment. Do not use real student or staff data in staging.

## Start

```sh
docker compose --env-file .env.production up -d --build
docker compose --env-file .env.production ps
curl -f https://your-domain/api/health
curl -f https://your-domain/api/ready
```

The backend container runs setup and migrations before the application starts.

## TLS

Redirect HTTP to HTTPS, terminate TLS outside or in front of the Compose stack, and forward requests to port 8080. Do not publish MySQL to the host network.

## Backups

Set database variables in the shell, then run:

```sh
sh scripts/backup-mysql.sh
```

Test restoration regularly with a separate disposable database. Retain at least 30 daily backups and periodic off-site copies.

## Monitoring

Monitor health/readiness endpoints, container restarts, MySQL storage and connections, 4xx/5xx rates, authentication failures, migration failures, and backup freshness.
