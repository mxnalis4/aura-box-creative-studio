
-- Fix search_path on trigger functions
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'))
  on conflict (id) do nothing;
  return new;
end;
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Lock down SECURITY DEFINER triggers from direct execution
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.set_updated_at() from public, anon, authenticated;
revoke execute on function public.has_role(uuid, app_role) from public, anon;

-- Storage policies for aura-memories bucket
create policy "Public read aura-memories"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'aura-memories');

create policy "Authenticated upload to own folder"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'aura-memories'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Owners update own files"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'aura-memories'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Owners delete own files"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'aura-memories'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
