# EventHub — Gestion d'Événements

Test technique pour Développeur Fullstack Web & Mobile.
Une plateforme complète comprenant un backend API, une interface Web (Dashboard Admin/Client) et une application Mobile (Expo).

## Architecture

- `/web` : Application Next.js (Frontend Web + API REST)
- `/mobile` : Application Expo (React Native)

## 🚀 Installation & Lancement

### 1. Prérequis

- Node.js & npm
- Un compte [Neon.tech](https://neon.tech) (Base de données PostgreSQL gratuite)

### 2. Configuration du Backend & Web

1. Allez dans le dossier `/web` :
   ```bash
   cd web
   ```
2. Installez les dépendances :
   ```bash
   npm install
   ```
3. Créez un fichier `.env.local` et ajoutez votre chaîne de connexion Neon :
   ```env
   DATABASE_URL=votre_chaine_neon_ici
   JWT_SECRET=un_secret_aleatoire
   ```
4. Lancez l'application (Frontend + API) :
   ```bash
   npm run dev
   ```
   L'application sera accessible sur `http://localhost:3000`.

### 3. Lancement du Mobile (Expo)

1. Allez dans le dossier `/mobile` :
   ```bash
   cd mobile
   ```
2. Installez les dépendances :
   ```bash
   npm install
   ```
3. **Important** : Dans `mobile/context/AuthContext.tsx`, remplacez `localhost` par l'adresse IP locale de votre ordinateur si vous testez sur un appareil physique.
4. Lancez Expo :
   ```bash
   npx expo start
   ```

## 🛠️ Fonctionnalités implémentées

### Backend (API REST)
- Auth : Signin / Signup avec JWT & Bcrypt.
- Événements : Liste (GET), Création (POST), Suppression (DELETE).
- Inscriptions : Liste des inscrits par événement (GET), Inscription d'un client (POST).

### Interface Web (Next.js)
- Dashboard avec liste des événements.
- Création d'événements via modal.
- Suppression d'événements.
- Page de détails affichant la liste des clients inscrits par événement.

### Interface Mobile (Expo)
- Liste des événements avec pull-to-refresh.
- Authentification client (Inscription/Connexion).
- Page de détails d'événement.
- Inscription à un événement pour les clients connectés.

## 🎨 Design

Le projet utilise un thème **Dark Premium** avec une palette indigo/bleu profond, des animations fluides et une interface responsive sur toutes les plateformes.
