# Turnos Ministerios v1.0

Next.js 15 + Supabase Auth (@supabase/ssr). Datos en el esquema `turnos`.

1. `cp .env.local.example .env.local` y completa URL y clave anon/publishable.
2. `npm install`
3. `npm run dev` → http://localhost:3000

En Supabase → Authentication → URL Configuration:
- Site URL: http://localhost:3000
- Redirect URLs: http://localhost:3000/auth/callback
