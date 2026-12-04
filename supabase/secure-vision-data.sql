-- VISION account data isolation
-- Run this in Supabase Dashboard -> SQL Editor for project ixamlnbwiloljjausfhi.
-- Assumes public.vision_data.user_id is UUID and app_data is JSONB.

alter table public.vision_data enable row level security;

-- Remove permissive policies if they exist. Review any custom policies before running.
drop policy if exists "Allow all access to vision_data" on public.vision_data;
drop policy if exists "Public access to vision_data" on public.vision_data;
drop policy if exists "Users can manage their own VISION data" on public.vision_data;

create policy "Users can manage their own VISION data"
on public.vision_data
for all
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

-- Do not grant anon access. Authenticated users can only access rows whose
-- user_id equals their verified Supabase auth.uid().
revoke all on table public.vision_data from anon;
grant select, insert, update, delete on table public.vision_data to authenticated;
