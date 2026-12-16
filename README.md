# Homescreen

**Make an app. Publish it.** A Hack Club YSWS: build an app in Flutter or React Native, and we pay the $25 Google Play developer fee.

Live: https://homescreenysws.vercel.app

## What's here

- `/`: landing page
- `/guide`: beginner guide to building a todo app in Flutter
- `/dashboard`: your coins, hours and projects (log in with Hack Club Auth)
- `/projects/:id`: create, edit and submit a project (hours come from Hackatime)
- `/shop`: spend coins (10 per approved hour) and claim download prizes
- `/admin`: review queue, orders, shop items, users

Next.js (App Router) + Postgres. Tables are created automatically on first request.

## Setup

1. Create a developer app on Hack Club Auth with redirect URI `https://homescreenysws.vercel.app/api/auth/callback`.
2. Create an OAuth app on Hackatime (hackatime.hackclub.com/oauth/applications) with redirect URI `https://homescreenysws.vercel.app/api/hackatime/callback` and scopes `profile read`.
3. In Vercel, connect a Postgres database (Neon) from the Storage tab. It sets `POSTGRES_URL`.
4. Set the environment variables from `.env.example` in Vercel.

## Local development

```bash
npm install
cp .env.example .env.local   # fill in DATABASE_URL and SESSION_SECRET, set DEV_LOGIN=1
npm run dev
```

With `DEV_LOGIN=1`, `/api/auth/dev` logs in a test user and `/api/auth/dev?as=admin` an admin. Hackatime hours are faked. This never works on Vercel.
