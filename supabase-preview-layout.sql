-- نسخة المعاينة فقط: تخزين مواقع الأغصان دون بيانات أفراد العائلة.
-- شغّل هذا الملف في Supabase SQL Editor للمشروع الحالي.
-- لا ينشئ هذا الملف أي تعديل على جدول public.family_tree.

create table if not exists public.family_tree_preview_layout (
  id text primary key default 'main' check (id = 'main'),
  layout_data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id)
);

alter table public.family_tree_preview_layout enable row level security;

grant select on public.family_tree_preview_layout to anon, authenticated;
grant insert, update on public.family_tree_preview_layout to authenticated;

drop policy if exists "preview layout is readable" on public.family_tree_preview_layout;
create policy "preview layout is readable"
on public.family_tree_preview_layout
for select
to anon, authenticated
using (true);

drop policy if exists "preview admins can insert layout" on public.family_tree_preview_layout;
create policy "preview admins can insert layout"
on public.family_tree_preview_layout
for insert
to authenticated
with check (
  id = 'main'
  and exists (
    select 1
    from public.family_members m
    where m.user_id = auth.uid()
      and m.role = 'admin'
  )
);

drop policy if exists "preview admins can update layout" on public.family_tree_preview_layout;
create policy "preview admins can update layout"
on public.family_tree_preview_layout
for update
to authenticated
using (
  id = 'main'
  and exists (
    select 1
    from public.family_members m
    where m.user_id = auth.uid()
      and m.role = 'admin'
  )
)
with check (
  id = 'main'
  and exists (
    select 1
    from public.family_members m
    where m.user_id = auth.uid()
      and m.role = 'admin'
  )
);
