# FootBook Taroudant — Plateforme de Réservation de Terrains (Commune de Taroudant)

Plateforme web full-stack de gestion et de réservation des terrains de football municipaux de la **Commune de Taroudant**, reliant l'administration communale aux capitaines d'équipes.

---

## Fonctionnalités Principales

### Espace Capitaine (`PLAYER`)
- **Accueil public & personnalisé (`/`)** :
  - Visiteurs non authentifiés : présentation de la plateforme et affichage en direct des terrains disponibles depuis la base de données avec filtrage par format (`5v5`, `7v7`, `11v11`).
  - Capitaines connectés : prochain match avec compte à rebours et raccourcis *« Rejouer au même terrain »*.
- **Découverte des terrains (`/terrains`, `/terrains/[id]`)** : Filtrage par format (`5v5`, `7v7`, `11v11`), tarif, éclairage nocturne et terrain couvert, puis consultation des créneaux horaires sur une frise horizontale (`Timeline`).
- **Gestion d'équipe (`/equipes`, `/equipes/[id]`)** : Création d'équipe par le capitaine, configuration de la taille d'effectif et téléversement du logo du club.
- **Organisation de matchs (`/matches`, `/matches/[id]`)** : Création de confrontations contre une autre équipe enregistrée et suivi des matchs.
- **Réservation & Billet QR (`/reserver`, `/mes-reservations`, `/ticket`)** :
  - Réservation d'un créneau horaire avec protection anti-chevauchement en base PostgreSQL (contrainte d'exclusion GiST `excl_bookings_overlap`).
  - Feuille de match / Ticket avec QR code scannable, simulateur de partage du coût entre joueurs et export en image PNG.

### Console Administration — Commune de Taroudant (`ADMIN`)
- **Gestion des terrains (`/admin?tab=fields`)** : Création, modification, publication/désactivation, gestion des photos et suppression sécurisée des terrains municipaux (avec vérification des réservations actives).
- **Gestion des réservations (`/admin?tab=bookings`)** : Confirmation, refus (avec motif) ou annulation des réservations.
- **Gestion des comptes (`/admin?tab=users`)** : Filtrage, activation/suspension/bannissement des utilisateurs et réinitialisation temporaire de mot de passe.
- **Statistiques (`/admin?tab=stats`)** : Suivi des recettes confirmées, équipes, matchs et statuts des terrains/réservations.

---

## Architecture & Technologies

### Backend (`backend/`)
- **Java 17 & Jakarta EE 10** (JAX-RS / RESTEasy, EJB, CDI, JPA / Hibernate, Bean Validation)
- **Serveur d'application** : WildFly 34
- **Base de données** : PostgreSQL 16/17 + migrations Flyway (`V1__schema.sql`, `V2__team_max_members_and_logo.sql`, `V3__commune_admin_and_captain_only.sql`)
- **Sécurité** : Authentification JWT (`JwtService`, `AuthFilter`), hachage BCrypt, contrôle d'accès par rôles (`@RolesAllowed("ADMIN")`, `@RolesAllowed("PLAYER")`), règle CORS configurable (`CORS_ALLOWED_ORIGINS`)

### Frontend (`frontend/`)
- **Next.js 16** (App Router, `output: "standalone"`) · **React 19** · **TypeScript**
- **Tailwind CSS v4** (Design System *Stadium Night* : `#0B1F14`, `#C6FF3D`, `#F4F1E8`, `#FF4B2B`)
- **TanStack React Query** · **React Hook Form + Zod** · **Framer Motion** · **Phosphor Icons**
- **QRCode + html-to-image** (billets QR scannables & export PNG)

---

## Installation & Lancement

### Option 1 — Docker Compose (Recommandé)
1. Copier `.env.example` vers `.env` à la racine du dépôt et renseigner vos propres secrets (`DB_PASSWORD`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`).
2. Démarrer la base PostgreSQL, le backend WildFly et le frontend Next.js :
   ```bash
   docker compose up -d --build
   ```
- Frontend : `http://localhost:3000`
- Backend API : `http://localhost:8080/football-booking-1.0-SNAPSHOT/api/v1`

### Option 2 — Déploiement Cloud (Render + Vercel)
Consultez [DEPLOY.md](./DEPLOY.md) et `render.yaml` pour déployer le backend Docker + PostgreSQL sur **Render** et le frontend Next.js sur **Vercel**.

### Option 3 — Lancement manuel (Local)
1. **Backend** :
   - Créer la base PostgreSQL `football_booking`.
   - Copier `backend/src/main/resources/META-INF/microprofile-config.properties.example` vers `microprofile-config.properties` et renseigner `jwt.secret` (minimum 32 caractères) et `cors.allowed.origins`.
   - Configurer les propriétés JVM de WildFly :
     ```text
     -Ddb.url=jdbc:postgresql://localhost:5432/football_booking
     -Ddb.user=postgres
     -Ddb.password=<votre_mot_de_passe>
     ```
   - Compiler et déployer :
     ```bash
     cd backend
     mvn clean package
     ```
2. **Frontend** :
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

### Compte Administrateur initial (Commune de Taroudant)
Le compte administrateur est créé automatiquement au premier démarrage par `AdminBootstrapService` uniquement si aucun compte `ADMIN` n'existe en base.
Pour des raisons de sécurité, configurez les identifiants via les variables d'environnement **`ADMIN_EMAIL`** et **`ADMIN_PASSWORD`** (ne jamais commiter de mots de passe en clair dans le dépôt).

---

## Structure du Projet

```text
FootBook-Taroudant/
├── backend/
│   ├── Dockerfile
│   ├── configure-wildfly.cli
│   ├── docker-entrypoint.sh
│   ├── src/main/java/com/sports/footballbooking/
│   │   ├── config/        # FlywayMigrator, JacksonConfig
│   │   ├── dto/           # Records de requêtes/réponses API
│   │   ├── entity/        # User, Field, Team, TeamMember, Match, Booking
│   │   ├── repository/    # Accès JPA
│   │   ├── resource/      # Endpoints JAX-RS (/auth, /fields, /teams, /matches, /bookings, /admin, /stats)
│   │   ├── security/      # AuthFilter, JwtService, AdminBootstrapService
│   │   └── service/       # Logique métier
│   └── src/main/resources/db/migration/
├── frontend/
│   ├── Dockerfile
│   ├── vercel.json
│   └── src/
│       ├── app/           # Pages Next.js (/, /terrains, /equipes, /matches, /reserver, /mes-reservations, /ticket, /admin)
│       ├── components/    # Composants UI et billets QR (booking/)
│       ├── context/       # AuthContext
│       ├── lib/           # API client, types, formatters
│       └── services/      # Appels API typés
├── docker-compose.yml
├── render.yaml
├── DEPLOY.md
└── README.md
```
