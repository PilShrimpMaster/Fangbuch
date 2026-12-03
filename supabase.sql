create table public.items (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  id text not null,
  data jsonb not null,
  deleted boolean not null default false,
  synced_at timestamptz not null default now(),
  primary key (user_id, id)
);
alter table public.items enable row level security;
create policy "own items" on public.items for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create index items_sync on public.items (user_id, synced_at);
create function public.touch_synced() returns trigger language plpgsql as $$
begin new.synced_at = now(); return new; end $$;
create trigger items_touch before insert or update on public.items
  for each row execute function public.touch_synced();

insert into storage.buckets (id, name, public) values ('photos', 'photos', false)
  on conflict do nothing;
create policy "own photos select" on storage.objects for select
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "own photos insert" on storage.objects for insert
  with check (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "own photos update" on storage.objects for update
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "own photos delete" on storage.objects for delete
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);
