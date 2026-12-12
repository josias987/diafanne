update public.site_settings
set content = content || jsonb_build_object(
  'instagram_url', 'https://www.instagram.com/p/Dg06N_5B7YP/',
  'tiktok_url', 'https://www.tiktok.com/@diafanee.dermo.salud?_r=1&_t=ZN-9C9KgToOdPi',
  'facebook_url', 'https://www.facebook.com/profile.php?id=61597235784362&rdid=HXiKA3pkyS5PKX9A&share_url=https%3A%2F%2Fwww.facebook.com%2Fshare%2F1Ckj7NE1sU%2F#'
), updated_at = pg_catalog.now()
where id = 'global';

insert into public.products (
  name, slug, category, summary, description, ingredients, instructions, precautions,
  image_path, is_published, display_order
)
values
  ('RevitaFirm Pro', 'revitafirm-pro', 'Línea profesional', '', '', '', '', '', '/images/products/revitafirmpro.png', true, 1),
  ('DiaReshape Body', 'diareshape-body', 'Cuidado corporal', '', '', '', '', '', '/images/products/diareshapebody.png', true, 2),
  ('DiaExo Restore', 'diaexo-restore', 'Cuidado facial', '', '', '', '', '', '/images/products/diaexorestore.png', true, 3)
on conflict (slug) do nothing;
