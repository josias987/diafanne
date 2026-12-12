update public.products
set display_order = case slug
  when 'diareshape-body' then 1
  when 'diaexo-restore' then 2
  when 'revitafirm-pro' then 3
  else display_order
end,
image_path = case slug
  when 'diareshape-body' then '/images/products/diareshape-showcase.png'
  when 'diaexo-restore' then '/images/products/diaexo-showcase.png'
  else image_path
end
where slug in ('diareshape-body', 'diaexo-restore', 'revitafirm-pro');
