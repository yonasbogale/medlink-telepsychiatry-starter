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
└── frontend/                # Standalone React Native CLI + TypeScript mobile app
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
    ├── index.js
    ├── metro.config.js
    ├── package.json
    └── tsconfig.json
```

## Run backend alone

```powershell
cd backend
npm install
npx prisma generate
npm run dev
```

- Health check: `http://localhost:4000/api/health`

## Run frontend alone

```powershell
cd frontend
npm install
npm run dev
```

- Start Metro bundler with `npm run dev` (or `npm run android` / `npm run ios` after generating native folders).
- Update `apiUrl` in `frontend/src/config/env.ts` if testing on a physical device or Android emulator (`http://10.0.2.2:4000`).
