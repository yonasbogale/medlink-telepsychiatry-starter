# MedLink – Telepsychiatry Platform

A multi-institution telepsychiatry starter with a **standalone React Native (TypeScript)** frontend and a **standalone Node.js (TypeScript)** backend connected to **Supabase PostgreSQL**.

## Project structure

```text
medlink-telepsychiatry/
├── backend/                 # Standalone Node.js + Express + TypeScript + Prisma API
│   ├── prisma/
│   │   ├── migrations/
│   │   └── schema.prisma
│   ├── src/
│   │   ├── config/env.ts
│   │   ├── lib/prisma.ts
│   │   ├── middleware/errorHandler.ts
│   │   ├── routes/
│   │   ├── types/index.ts
│   │   ├── app.ts
│   │   └── server.ts
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
└── frontend/                # Standalone React Native (Expo) + TypeScript mobile app
    ├── src/
    │   ├── components/
    │   ├── config/env.ts
    │   ├── data/mockDashboard.ts
    │   ├── lib/
    │   ├── screens/
    │   ├── theme/colors.ts
    │   └── types/navigation.ts
    ├── App.tsx
    ├── app.json
    ├── babel.config.js
    ├── index.ts
    ├── .env.example
    ├── package.json
    └── tsconfig.json
```

## Run backend alone

```powershell
cd medlink-telepsychiatry\backend
npm install
npx prisma generate
npm run dev
```

- Health check: `http://localhost:4000/api/health`

## Run frontend alone

```powershell
cd medlink-telepsychiatry\frontend
npm install
npm start
```

- Press `a` for Android, `i` for iOS, `w` for Web, or scan the QR code with **Expo Go**.
- Make sure `EXPO_PUBLIC_API_URL` in `frontend/.env` points to your backend URL (e.g. `http://localhost:4000` on web/emulator, or your machine's LAN IP on a physical phone).
