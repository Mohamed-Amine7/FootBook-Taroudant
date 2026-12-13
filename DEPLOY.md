# Déploiement Docker & Cloud — FootBook Taroudant

## 1. Lancer en local ou sur un VPS avec Docker Compose

1. Copier `.env.example` vers `.env` à la racine du dépôt et modifier `DB_PASSWORD`, `JWT_SECRET` et `NEXT_PUBLIC_API_URL` (pour un VPS, remplacer `localhost` par l'IP ou le nom de domaine).
2. Construire et démarrer les 3 services (`db`, `backend`, `frontend`) :

```bash
docker compose up -d --build
```

3. Vérifier l'état des conteneurs :

```bash
docker compose ps
docker compose logs -f backend
```

- Frontend : `http://localhost:3000`
- Backend API : `http://localhost:8080/football-booking-1.0-SNAPSHOT/api/v1`

---

## 2. Déploiement Cloud automatique sur Render (Blueprint `render.yaml`)

1. Pousser le dépôt sur GitHub avec `render.yaml` à la racine.
2. Sur [Render](https://dashboard.render.com), cliquer sur **New + → Blueprint** et sélectionner le dépôt `FootBook-Taroudant`.
3. Render va créer automatiquement :
   - La base PostgreSQL managée `footbook-db`
   - Le service Docker `footbook-backend` (WildFly + `.war`)
   - Le service Docker `footbook-frontend` (Next.js standalone)
4. Après le premier déploiement, vérifier que :
   - `NEXT_PUBLIC_API_URL` sur `footbook-frontend` pointe vers l'URL publique exacte de `footbook-backend` (`/football-booking-1.0-SNAPSHOT/api/v1`), puis relancer un build du frontend si l'URL diffère.
   - `CORS_ALLOWED_ORIGINS` sur `footbook-backend` contient l'URL publique exacte de `footbook-frontend`.
