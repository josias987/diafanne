create table public.home_sections (
  id uuid primary key default gen_random_uuid(),
  section_type text not null check (section_type in (
    'hero', 'principles', 'about', 'products', 'information', 'knowledge',
    'how_to', 'faq', 'contact', 'text', 'highlights'
  )),
  internal_name text not null check (length(pg_catalog.btrim(internal_name)) between 1 and 100),
  content jsonb not null default '{}'::jsonb check (pg_catalog.jsonb_typeof(content) = 'object'),
  is_visible boolean not null default true,
  display_order integer not null default 0 check (display_order >= 0),
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now()
);

create index home_sections_public_order_idx
  on public.home_sections (display_order, created_at)
  where is_visible;

alter table public.home_sections enable row level security;
revoke all on table public.home_sections from anon, authenticated;
grant select on table public.home_sections to anon, authenticated;
grant insert, update, delete on table public.home_sections to authenticated;

create policy "Visitors can read visible homepage sections and admins can read all"
  on public.home_sections
  for select
  to anon, authenticated
  using (is_visible or (select public.is_diafanee_admin()));

create policy "Diafanee admins can add homepage sections"
  on public.home_sections
  for insert
  to authenticated
  with check ((select public.is_diafanee_admin()));

create policy "Diafanee admins can update homepage sections"
  on public.home_sections
  for update
  to authenticated
  using ((select public.is_diafanee_admin()))
  with check ((select public.is_diafanee_admin()));

create policy "Diafanee admins can remove homepage sections"
  on public.home_sections
  for delete
  to authenticated
  using ((select public.is_diafanee_admin()));

create trigger home_sections_set_updated_at
  before update on public.home_sections
  for each row
  execute function public.set_product_updated_at();

create table public.site_settings (
  id text primary key check (id = 'global'),
  content jsonb not null check (pg_catalog.jsonb_typeof(content) = 'object'),
  updated_at timestamptz not null default pg_catalog.now()
);

alter table public.site_settings enable row level security;
revoke all on table public.site_settings from anon, authenticated;
grant select on table public.site_settings to anon, authenticated;
grant update on table public.site_settings to authenticated;

create policy "Anyone can read global site settings"
  on public.site_settings
  for select
  to anon, authenticated
  using (id = 'global');

create policy "Diafanee admins can update global site settings"
  on public.site_settings
  for update
  to authenticated
  using (id = 'global' and (select public.is_diafanee_admin()))
  with check (id = 'global' and (select public.is_diafanee_admin()));

insert into public.site_settings (id, content)
values (
  'global',
  '{"announcement":"Dermocosmética profesional / Información que inspira confianza","brand_name":"DIAFANEE","brand_subtitle":"DERMO SALUD","footer_tagline":"Una marca serena. Una web que inspira confianza.","whatsapp_number":"51969479360","contact_label":"Contactar","instagram_url":"","tiktok_url":""}'::jsonb
)
on conflict (id) do nothing;

insert into public.home_sections (section_type, internal_name, content, display_order)
values
  ('hero', 'Portada principal', '{"eyebrow":"DERMO SALUD · PERÚ","title":"El cuidado de la piel merece","emphasis":"información clara.","description":"Productos cosméticos de uso profesional, presentados con transparencia, criterio y una atención cercana.","primary_label":"Explorar productos","primary_anchor":"productos","secondary_label":"Conocer Diafanee","secondary_anchor":"nosotros","promise_title":"Una marca serena.","promise_copy":"Una web que inspira confianza.","image_path":null}', 1),
  ('principles', 'Principios de Diafanee', '{"items":[{"title":"Información clara","copy":"Finalidad cosmética, composición y modo de uso explicados con orden."},{"title":"Responsabilidad","copy":"Contenido cuidado y presentado sin promesas exageradas."},{"title":"Atención cercana","copy":"Un espacio para conocer la línea y resolver consultas."}]}', 2),
  ('about', 'Nuestra esencia', '{"eyebrow":"NUESTRA ESENCIA","title":"La confianza no se promete.","emphasis":"Se construye.","description":"Diafanee acerca al mercado productos cosméticos de uso profesional con una comunicación transparente, atenta y cercana.","link_label":"Así trabajamos","link_anchor":"informacion","mission_label":"PROPÓSITO","mission_title":"Ciencia accesible.","mission_emphasis":"Confianza real.","mission_copy":"Presentar cada producto con información comprensible y responsable, para que las personas puedan conocer lo que eligen.","quote":"No creemos en promesas exageradas.","values":["TRANSPARENCIA","RESPONSABILIDAD","RIGOR","EVOLUCIÓN"]}', 3),
  ('products', 'Catálogo de productos', '{"eyebrow":"NUESTRA LÍNEA","title":"Conoce nuestros","emphasis":"productos.","description":"Cada referencia tendrá una ficha propia, con información organizada y fácil de consultar.","empty_title":"Estamos preparando la línea Diafanee.","empty_copy":"Los productos aparecerán aquí cuando se publiquen desde el panel."}', 4),
  ('information', 'Información de producto', '{"eyebrow":"INFORMACIÓN DE PRODUCTO","title":"Cada ficha.","emphasis":"Una guía clara.","description":"La misma estructura para cada referencia ayuda a encontrar siempre la información importante en el mismo lugar.","items":[{"title":"Finalidad cosmética","copy":"Qué es cada producto y para qué está destinado."},{"title":"Ingredientes / INCI","copy":"La composición indicada en su información oficial."},{"title":"Modo de uso","copy":"Instrucciones de aplicación y zonas correspondientes."},{"title":"Precauciones","copy":"Indicaciones importantes antes de utilizar el producto."},{"title":"Presentación","copy":"El formato y contenido de cada referencia."},{"title":"Origen y registro","copy":"Fabricante, origen y NSO cuando corresponda."}]}', 5),
  ('knowledge', 'Conocimiento Diafanee', '{"eyebrow":"DIARIO DIAFANEE","title":"La confianza también","emphasis":"se escribe.","description":"Estamos preparando contenidos educativos para explicar la información cosmética con lectura sencilla.","items":[{"label":"GUÍA DE LECTURA","title":"Cómo leer una ficha de producto cosmético"},{"label":"COMPOSICIÓN","title":"Qué significa INCI en el etiquetado"},{"label":"USO RESPONSABLE","title":"Dónde encontrar el modo de uso y las precauciones"}]}', 6),
  ('how_to', 'Cómo pedir', '{"eyebrow":"CÓMO PEDIR","title":"Conoce la línea.","emphasis":"Consulta con confianza.","description":"El sitio empieza como un espacio informativo. Los canales oficiales de consulta se incorporarán cuando Diafanee los defina.","items":[{"title":"Explora","copy":"Conoce las referencias disponibles y sus fichas."},{"title":"Infórmate","copy":"Revisa finalidad, ingredientes y modo de uso."},{"title":"Consulta","copy":"Escríbenos cuando estén habilitados los canales oficiales."}]}', 7),
  ('faq', 'Preguntas frecuentes', '{"eyebrow":"PREGUNTAS FRECUENTES","title":"Un poco más","emphasis":"de claridad.","items":[{"question":"¿Puedo comprar desde esta página?","answer":"Por ahora es un sitio informativo. El proceso de consulta y compra se definirá más adelante."},{"question":"¿Qué información tendrá cada ficha?","answer":"Finalidad cosmética, ingredientes, modo de uso, precauciones y datos de presentación, origen y NSO cuando corresponda."},{"question":"¿Los productos se presentan como tratamientos médicos?","answer":"No. El contenido del sitio se enfocará en información cosmética y en los datos oficiales de cada referencia."}]}', 8),
  ('contact', 'Contacto', '{"eyebrow":"ESTAMOS PARA AYUDARTE","title":"Hablemos de","emphasis":"Diafanee.","description":"Los canales oficiales de atención se agregarán antes de publicar el sitio.","button_label":"Escribir por WhatsApp"}', 9)
on conflict do nothing;

create policy "Diafanee admins can view homepage image files"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'diafanee-products'
    and name like 'sections/%'
    and (select public.is_diafanee_admin())
  );

create policy "Diafanee admins can upload homepage image files"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'diafanee-products'
    and name like 'sections/%'
    and (select public.is_diafanee_admin())
  );

create policy "Diafanee admins can remove homepage image files"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'diafanee-products'
    and name like 'sections/%'
    and (select public.is_diafanee_admin())
  );
