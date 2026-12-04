-- VISION account data isolation
-- Run in Supabase Dashboard -> SQL Editor for project ixamlnbwiloljjausfhi.
-- Assumes public.vision_data.user_id is UUID.

alter table public.vision_data enable row level security;

-- Remove every existing policy on this table. A permissive "everyone" policy
-- can override a new restrictive-looking policy because permissive policies OR together.
do $$
declare p record;
begin
  for p in
    select policyname
    from pg_policies
    where schemaname = 'public' and tablename = 'vision_data'
  loop
    execute format('drop policy if exists %I on public.vision_data', p.policyname);
  end loop;
end
$$;

create policy "vision_data_owner_only"
on public.vision_data
for all
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

revoke all on table public.vision_data from anon;
grant select, insert, update, delete on table public.vision_data to authenticated;

-- Verify: this should return one policy named vision_data_owner_only.
select policyname, roles, cmd, qual, with_check
from pg_policies
where schemaname = 'public' and tablename = 'vision_data';
