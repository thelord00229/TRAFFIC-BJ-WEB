# TRAFFIQ BJ - Interfaces Web

Dashboard de supervision et controle mobile pour le systeme de gestion intelligente du trafic urbain.

## Routes

- `/dashboard` - supervision desktop
- `/mobile` - telecommande mobile

## Installation

```bash
npm install
cp .env.example .env.local
npm run dev
```

Sur Windows PowerShell, si `npm` est bloque par la policy d'execution:

```bash
npm.cmd install
npm.cmd run dev
```

## Commandes et jeton

Le dashboard et `/mobile` pilotent le serveur (scénario, urgence, mode dégradé). Ces commandes exigent
le jeton `TRAFFIQ_API_TOKEN` du serveur : il est demandé une fois, puis gardé dans le navigateur.

## Configuration API

Le front lit l'URL du serveur Flask depuis:

```bash
VITE_API_BASE_URL=http://10.211.171.243:5000
```

Copiez `.env.example` vers `.env.local`, puis adaptez l'IP selon la machine qui heberge le serveur TRAFFIQ BJ.

## Mode local avec mock

Pour lancer un clone sans serveur Flask reel:

```bash
npm run start
```

Ce script lance le mock local sur `http://localhost:5000` et Vite sur `http://localhost:5173`.
