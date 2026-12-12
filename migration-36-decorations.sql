-- ============================================================
-- Le Carnet · migration 36 : décors de fête (Noël, Halloween…)
--   Le réglage « decorations » de platform_settings est lisible par tous (visiteurs compris) pour que les
--   décors s'affichent sur le site. Les écritures restent réservées au Supra Admin (politiques de la migration 29).
--   Valeur : {"mode":"off"|"auto"|"manual","theme":"noel"|"halloween"|"nouvelan"|"valentin"|"paques"}
--   Sans danger si relancée.
-- ============================================================
drop policy if exists "réglages plateforme: propriétaire public" on public.platform_settings;
drop policy if exists "réglages plateforme: lecture publique ciblée" on public.platform_settings;
create policy "réglages plateforme: lecture publique ciblée" on public.platform_settings for select to anon, authenticated using (key in ('ownership', 'decorations'));
insert into public.platform_settings (key, value) values ('decorations', '{"mode":"off","theme":"noel"}'::jsonb) on conflict (key) do nothing;
