User API – NestJS, Prisma, PostgreSQL, Auth JWT & API d’Adresses

Une API moderne construite avec NestJS, Prisma et PostgreSQL, intégrant une authentification sécurisée par JWT, une rotation de refresh token, une API tierce (adresses françaises), du caching, du rate-limiting et une base solide de tests unitaires.

1. Technologies

NestJS

Prisma ORM

PostgreSQL

Docker / Docker Compose

Passport JWT

Refresh Token Rotation

Swagger / OpenAPI

Cache Interceptor

Rate Limiting (Throttler)

Jest (tests unitaires)

2. Fonctionnalités
Authentification complète

Access token (durée courte)

Refresh token (durée longue, hashé en base)

Rotation des refresh tokens

Logout sécurisé

Guards : AuthGuard(JWT) + RolesGuard

Décorateur @Roles(Role.ADMIN, Role.USER, Role.GUEST)

Gestion des utilisateurs

CRUD administrateur

Gestion des rôles

Profil personnel (GET /users/me, PATCH /users/me)

Protection des données sensibles

API tierce – Recherche d’adresses

Endpoint : GET /api/v1/address/search

Utilise l’API officielle française (adresse.data.gouv.fr)

Cache (TTL 60s)

Normalisation des résultats

3. Structure du projet
src/
 ├── auth/
 │    ├── auth.controller.ts
 │    ├── auth.service.ts
 │    ├── jwt.strategy.ts
 │    ├── roles.guard.ts
 │    └── dto/
 │
 ├── users/
 │    ├── users.controller.ts
 │    ├── users.service.ts
 │    └── dto/
 │
 ├── address/
 │    ├── address.controller.ts
 │    ├── address.service.ts
 │    └── dto/
 │
 ├── prisma/
 │    └── prisma.service.ts
 │
 ├── app.module.ts
 └── main.ts

4. Endpoints principaux
Auth
POST /auth/register
POST /auth/login
POST /auth/refresh
POST /auth/logout

Users
POST   /users          (ADMIN)
GET    /users          (ADMIN)
GET    /users/:id      (ADMIN)
PATCH  /users/:id      (ADMIN)
DELETE /users/:id      (ADMIN)

GET    /users/me       (USER/GUEST/ADMIN)
PATCH  /users/me       (USER/ADMIN)

Address API
GET /address/search?q=<texte>&limit=<nombre>

5. Variables d’environnement

Créer un fichier .env :

DATABASE_URL="postgresql://postgres:password@localhost:5432/userdb"

JWT_AT_SECRET=changeme
JWT_RT_SECRET=changeme

ACCESS_TOKEN_TTL=900
REFRESH_TOKEN_TTL=604800

THROTTLE_TTL=10
THROTTLE_LIMIT=10

6. Docker & Base de données

Lancer la base PostgreSQL :

docker-compose up -d


Appliquer les migrations Prisma :

npx prisma migrate dev

7. Lancer le projet
npm install
npm run start:dev


API disponible :
http://localhost:3000/api/v1

Documentation Swagger :
http://localhost:3000/api/v1/docs

8. Tests unitaires

Exécuter tous les tests :

npm run test


Voir la couverture :

npm run test:cov


Tests fournis pour :

AuthController

AddressController

UsersController

Services mockés pour isolation totale.

9. RBAC – Rôles et permissions
Route	GUEST	USER	ADMIN
Login / Register	Oui	Oui	Oui
GET /users/me	Oui	Oui	Oui
PATCH /users/me	Non	Oui	Oui
CRUD /users	Non	Non	Oui
10. Qualité & bonnes pratiques

Architecture modulaire NestJS

Services isolés et testables

DTO + ValidationPipe global

Swagger complet

Intercepteurs (cache)

Rate limiting global

Séparation parfaite : Controller → Service → Prisma