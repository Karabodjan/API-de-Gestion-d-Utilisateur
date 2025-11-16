
# # 🚀 User API – NestJS, Prisma, PostgreSQL & Auth JWT

API moderne, sécurisée et performante, intégrant : authentification JWT + refresh token rotation, gestion des utilisateurs, API tierce d'adresses françaises, caching, rate-limiting et tests unitaires.

Cette API offre une architecture moderne basée sur NestJS, Prisma et PostgreSQL.  
Elle inclut un système d'authentification avancé (JWT + rotation des tokens), un contrôle d'accès RBAC, une API pour les adresses françaises, et une base solide pour les tests unitaires.  




## Badges

![NestJS](https://img.shields.io/badge/NestJS-E0234E?style=for-the-badge&logo=nestjs&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-2D3748?style=for-the-badge&logo=prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)
![Jest](https://img.shields.io/badge/Jest-C21325?style=for-the-badge&logo=jest&logoColor=white)



## Features

### 🔐 Authentification JWT
- Access token courte durée
- Refresh token longue durée (hashé en BDD)
- Rotation sécurisée des refresh tokens
- Logout sécurisé
- Guards : AuthGuard('jwt'), RolesGuard
- Décorateur @Roles(Role.ADMIN, USER, GUEST)

### 👤 Gestion des utilisateurs
- CRUD complet (ADMIN)
- Gestion des rôles
- Profil utilisateur : GET /users/me, PATCH /users/me
- Protection des données sensibles

### 🗺 API d’adresses françaises
- GET /address/search
- Utilise adresse.data.gouv.fr
- Cache (TTL 60s)
- Normalisation des résultats

### 🧱 Qualité & sécurité
- ValidationPipe global
- Rate limiting
- Cache interceptor
- Architecture modulaire NestJS
- Tests unitaires (Jest)

## Tech Stack

- NestJS
- Prisma ORM
- PostgreSQL
- Docker / Docker Compose
- Passport & JWT
- Swagger / OpenAPI
- Throttler (rate limit)
- Cache Interceptor
- Jest (tests unitaires)
## API Reference

### 🔐 Auth
POST /auth/register  
POST /auth/login  
POST /auth/refresh  
POST /auth/logout  

### 👤 Users (ADMIN)
POST   /users  
GET    /users  
GET    /users/:id  
PATCH  /users/:id  
DELETE /users/:id  

### 👥 Profil utilisateur
GET /users/me  
PATCH /users/me  

### 🗺 Adresses
GET /address/search?q=<texte>&limit=<nombre>

## Folder Structure

```bash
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
 ```

## Run Locally

Lancer PostgreSQL

```bash
  docker-compose up -d

```

Appliquer les migrations Prisma

```bash
  npx prisma migrate dev
```

Installer & démarrer

```bash
  npm install
  npm run start:dev
```

Start the server

```bash
  npm run start
```


## Running Tests

To run tests, run the following command

```bash
  npm run test
  npm run test:cov
```
Controllers testés :

AuthController

UsersController

AddressController

Avec services mockés pour isolation totale.

## Usage/Examples

```bash
### Exemple : recherche d’adresse
GET /address/search?q=10 rue de Paris

### Exemple : login
POST /auth/login
{
  "email": "test@mail.com",
  "password": "123456"
}

### Exemple : modifier le profil
PATCH /users/me
{
  "name": "Nouvel utilisateur"
}

```


## Documentation

Swagger disponible ici :
http://localhost:3000/api/v1/docs

Base URL de l’API :
http://localhost:3000/api/v1

