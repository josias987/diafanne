update public.site_settings
set content = content || jsonb_build_object(
  'whatsapp_number', '51933329904',
  'contact_email', 'diafanee.dermosalud@gmail.com'
),
updated_at = pg_catalog.now()
where id = 'global';

update public.home_sections
set content = jsonb_set(
  content,
  '{description}',
  to_jsonb('Escríbenos por WhatsApp o correo. Estamos para ayudarte.'::text),
  true
), updated_at = pg_catalog.now()
where section_type = 'contact';
