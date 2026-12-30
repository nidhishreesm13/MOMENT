# MOMENT

**Every Celebration, One Destination.**

MOMENT is a light luxury editorial wedding and event planning marketplace built with Next.js, React, TypeScript, Tailwind CSS, and Supabase.

## Current Status
- **Phase 1 (Complete):** Project setup, light luxury design system, responsive navigation, editorial homepage, honest empty states, and centralized replaceable media manifest.
- **Phase 2 (Awaiting Approval):** Database schema, authentication, roles, RLS, and database-level security tests.

## Local Development
```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

## Scripts
- `npm run dev` — Start local development server
- `npm run build` — Production build
- `npm run start` — Start production server
- `npm run typecheck` — Run TypeScript type checks
- `npm run lint` — Run ESLint

## Design Tokens
- Warm Ivory: `#FAF8F3`
- Royal Blue: `#173B5B`
- Champagne Gold: `#C9A66B`
- White: `#FFFFFF`
- Powder Blue: `#DCE6EB`
- Soft Beige: `#E9E1D8`

## Media Replacement
Editorial photography paths live in `src/lib/constants/editorial-media.ts`. Replace image files or URLs there when final brand photography is supplied.
