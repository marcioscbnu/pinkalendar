# PinKalendar — Agenda Unificada

Agenda pessoal e profissional para massoterapia em **React + Vite + Tailwind CSS + Supabase**.

## Como executar
1. Instale as dependências:
   ```bash
   npm install
   ```
2. Configure o Supabase:
   - Crie um projeto no Supabase e execute `supabase_schema.sql` no SQL Editor.
   - Preencha `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` no arquivo `.env` (enquanto não preencher, o app funciona automaticamente via `localStorage`).
3. Inicie o servidor de desenvolvimento:
   ```bash
   npm run dev
   ```
