# Déploiement Docker & Cloud — FootBook Taroudant

## 1. Lancer en local avec Docker Compose

1. Copier `.env.example` vers `.env` à la racine du dépôt et modifier `DB_PASSWORD` et `JWT_SECRET`.
2. Construire et démarrer les 3 services (`db`, `backend`, `frontend`) :

```bash
docker compose up -d --build
```

- Frontend : `http://localhost:3000`
- Backend API : `http://localhost:8080/football-booking-1.0-SNAPSHOT/api/v1`

---

## 2. Déploiement Cloud : Backend + Base de données sur Render

Le fichier `render.yaml` est configuré pour déployer uniquement la base PostgreSQL et le backend Docker sur Render :

1. Pousser le dépôt sur GitHub.
2. Sur [Render](https://dashboard.render.com), cliquer sur **New + → Blueprint** et sélectionner le dépôt `FootBook-Taroudant`.
3. Render crée automatiquement :
   - `footbook-db` (PostgreSQL managé)
   - `footbook-backend` (service Docker WildFly + `.war`)
4. Une fois déployé, noter l'URL publique du backend, par exemple :
   `https://footbook-backend.onrender.com`

---

## 3. Déploiement Cloud : Frontend sur Vercel

1. Sur [Vercel](https://vercel.com/new), importer le dépôt GitHub `FootBook-Taroudant`.
2. Dans **Configure Project** :
   - **Root Directory** : `frontend`
   - **Framework Preset** : `Next.js` (détecté automatiquement)
3. Ajouter la variable d'environnement :
   - **Name** : `NEXT_PUBLIC_API_URL`
   - **Value** : `https://footbook-backend.onrender.com/football-booking-1.0-SNAPSHOT/api/v1` *(remplacer par l'URL exacte de votre service Render)*
4. Cliquer sur **Deploy** et noter l'URL Vercel générée (ex. `https://footbook-taroudant.vercel.app`).

---

## 4. Connecter CORS entre Vercel et Render

1. Sur Render, ouvrir **footbook-backend → Environment**.
2. Mettre à jour `CORS_ALLOWED_ORIGINS` avec l'URL exacte de votre site Vercel (ex. `https://footbook-taroudant.vercel.app`, sans `/` final).
3. Sauvegarder pour redémarrer le backend avec la règle CORS à jour.
