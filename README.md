# TarouFoot — Plateforme de Réservation de Terrains (Commune de Taroudant)

Plateforme web full-stack de gestion et de réservation des terrains de football municipaux de la **Commune de Taroudant**, reliant l'administration communale aux capitaines d'équipes.

---

## Fonctionnalités Principales

### Espace Capitaine (`PLAYER`)
- **Expérience d'accueil 3D interactive (`/`)** : Scène 3D pilotée au scroll (Three.js + GSAP ScrollTrigger) présentant le ballon, le stade animé avec joueurs 5v5, les remparts de Taroudant et les terrains disponibles en temps réel.
- **Découverte des terrains (`/terrains`, `/terrains/[id]`)** : Filtrage par ville, format (`5v5`, `7v7`, `11v11`), tarif, éclairage/couverture et consultation des créneaux horaires disponibles.
- **Gestion d'équipe (`/equipes`, `/equipes/[id]`)** : Création d'équipe par le capitaine, configuration de la taille d'effectif et téléversement du logo du club.
- **Organisation de matchs (`/matches`, `/matches/[id]`)** : Création de confrontations contre une autre équipe enregistrée et suivi des matchs.
- **Réservation & Billet QR (`/reserver`, `/mes-reservations`, `/ticket`)** :
  - Réservation d'un créneau horaire avec protection anti-chevauchement en base PostgreSQL (contrainte d'exclusion GiST `excl_bookings_overlap`).
  - Génération d'un **QR code réel scannable** renvoyant vers la page de vérification officielle `/ticket`.
  - **Téléchargement du ticket en image PNG**.

### Console Administration — Commune de Taroudant (`ADMIN`)
- **Gestion des terrains (`/admin?tab=fields`)** : Création, modification, publication/désactivation et gestion des photos des terrains municipaux.
- **Gestion des réservations (`/admin?tab=bookings`)** : Confirmation, refus (avec motif) ou annulation des réservations.
- **Gestion des comptes (`/admin?tab=users`)** : Filtrage, activation/suspension/bannissement des utilisateurs et réinitialisation temporaire de mot de passe.
- **Statistiques (`/admin?tab=stats`)** : Suivi des recettes confirmées, équipes, matchs et statuts des terrains/réservations.

---

## Architecture & Technologies

### Backend (`backend/`)
- **Java 17** & **Jakarta EE** (JAX-RS / RESTEasy, JPA / Hibernate, CDI)
- **Serveur d'application** : WildFly 41
- **Base de données** : PostgreSQL 17 + migrations **Flyway** (`V1__schema.sql`, `V2__team_max_members_and_logo.sql`, `V3__commune_admin_and_captain_only.sql`)
- **Sécurité** : Authentification JWT (`JwtService`), hachage **BCrypt**, contrôle d'accès par rôles (`@RolesAllowed("ADMIN")`, `@RolesAllowed("PLAYER")`)

### Frontend (`frontend/`)
- **Next.js 16** (App Router) · **React 19** · **TypeScript**
- **Tailwind CSS v4** (thème sombre TarouFoot)
- **TanStack React Query** · **React Hook Form** + **Zod**
- **Three.js** + **GSAP ScrollTrigger** + **Framer Motion**
- **QRCode** + **html-to-image** (billets QR scannables & export PNG)

---

## Installation & Lancement

### 1. Prérequis
- **JDK 17**
- **Maven 3.9+**
- **WildFly 41**
- **PostgreSQL 17** (avec une base `football_booking` créée)
- **Node.js 20+** & **npm**

### 2. Configuration & Démarrage du Backend
1. Créer la base PostgreSQL :
   ```sql
   CREATE DATABASE football_booking;
   ```
2. Copier `backend/src/main/resources/META-INF/microprofile-config.properties.example` vers `microprofile-config.properties` et renseigner `jwt.secret` (minimum 32 caractères) et `cors.allowed.origins`.
3. Configurer les options JVM de WildFly (`standalone.conf.bat` ou IntelliJ Run Configuration) :
   ```text
   -Ddb.url=jdbc:postgresql://localhost:5432/football_booking
   -Ddb.user=postgres
   -Ddb.password=admin
   ```
4. Compiler et lancer les tests unitaires :
   ```powershell
   cd backend
   mvn clean package
   ```
5. Déployer le `.war` généré sur WildFly (`http://localhost:8080`).

> **Compte Administrateur initial (Commune de Taroudant)**  
> Créé automatiquement au premier démarrage par `AdminBootstrapService` (personnalisable via `ADMIN_EMAIL` / `ADMIN_PASSWORD`) :
> - **Email** : `ensiasd@admin.ma`
> - **Mot de passe** : `ENSIASD2026`

### 3. Configuration & Démarrage du Frontend
```powershell
cd frontend
npm install
npm run dev
```
L'application est accessible sur `http://localhost:3000`.

Pour un build de production :
```powershell
cd frontend
npm run build
npm start
```

---

## Structure du Projet

```text
football-booking 2/
├── backend/
│   ├── src/main/java/com/sports/footballbooking/
│   │   ├── config/        # FlywayMigrator, JacksonConfig
│   │   ├── dto/           # Records de requêtes/réponses API
│   │   ├── entity/        # User, Field, Team, TeamMember, Match, Booking
│   │   ├── repository/    # Accès JPA
│   │   ├── resource/      # Endpoints JAX-RS (/auth, /fields, /teams, /matches, /bookings, /admin, /stats)
│   │   ├── security/      # AuthFilter, JwtService, AdminBootstrapService
│   │   └── service/       # Logique métier
│   └── src/main/resources/db/migration/
└── frontend/
    └── src/
        ├── app/           # Pages Next.js (/, /terrains, /equipes, /matches, /reserver, /mes-reservations, /ticket, /admin)
        ├── components/    # Composants UI, 3D (cinematic/) et billets QR (booking/)
        ├── context/       # AuthContext
        ├── lib/           # API client, types, formatters
        └── services/      # Appels API typés
```
