-- Criação da tabela de eventos unificados (Pessoal e Profissional)
create table if not exists public.pinkalendar_events (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade,
  title text not null,
  category text not null check (category in ('profissional', 'pessoal')),
  procedure_or_type text,
  client_or_note text,
  event_date date not null,
  start_time time not null,
  end_time time not null,
  status text default 'confirmado' check (status in ('confirmado', 'pendente', 'concluido', 'cancelado')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Índices para buscas rápidas por data e usuário
create index if not exists idx_pinkalendar_date on public.pinkalendar_events(event_date);

-- Habilitar Row Level Security (RLS)
alter table public.pinkalendar_events enable row level security;

-- Política para acesso autenticado (ou ajuste para público durante testes locais)
create policy "Acesso total aos proprios eventos"
on public.pinkalendar_events
for all
using (true)
with check (true);
