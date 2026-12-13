-- Ejecuta esto en Supabase > SQL Editor > New query > Run
create table if not exists public.games (
  user_id        uuid primary key references auth.users(id) on delete cascade,
  state          jsonb not null,
  schema_version int not null default 1,
  revision       bigint not null default 1,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  constraint games_state_is_object check (jsonb_typeof(state) = 'object'),
  constraint games_state_size check (pg_column_size(state) < 500000)
);

alter table public.games enable row level security;

drop policy if exists games_select_own on public.games;
drop policy if exists games_insert_own on public.games;
drop policy if exists games_update_own on public.games;
drop policy if exists games_delete_own on public.games;

create policy games_select_own on public.games for select to authenticated using (auth.uid() = user_id);
create policy games_insert_own on public.games for insert to authenticated with check (auth.uid() = user_id);
create policy games_update_own on public.games for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy games_delete_own on public.games for delete to authenticated using (auth.uid() = user_id);

-- Control de conflictos: cada UPDATE sube la revisión; el cliente solo escribe si la revisión que conoce sigue vigente.
create or replace function public.games_bump() returns trigger language plpgsql as $$
begin
  new.revision   := old.revision + 1;
  new.updated_at := now();
  new.user_id    := old.user_id;
  return new;
end $$;

drop trigger if exists games_bump_trg on public.games;
create trigger games_bump_trg before update on public.games
for each row execute function public.games_bump();
