export const SECTION_TYPES = [
  'hero', 'principles', 'about', 'products', 'information', 'knowledge',
  'how_to', 'faq', 'contact', 'text', 'highlights',
] as const

export type HomeSectionType = typeof SECTION_TYPES[number]

export type HomeSection = {
  id: string
  section_type: HomeSectionType
  internal_name: string
  content: Record<string, unknown>
  is_visible: boolean
  display_order: number
}

export type SiteSettings = {
  id?: string
  content: {
    announcement: string
    brand_name: string
    brand_subtitle: string
    footer_tagline: string
    whatsapp_number: string
    contact_email: string
    contact_label: string
    instagram_url: string
    tiktok_url: string
    facebook_url: string
  }
}

export type PublicProductCardData = {
  id: string
  name: string
  category: string
  number: string
  imagePath: string | null
  position?: string
  summary?: string
  description?: string
  ingredients?: string
  instructions?: string
  precautions?: string
}

export const defaultSiteSettings: SiteSettings = {
  content: {
    announcement: 'Dermocosmética profesional / Información que inspira confianza',
    brand_name: 'DIAFANEE',
    brand_subtitle: 'DERMO SALUD',
    footer_tagline: 'Una marca serena. Una web que inspira confianza.',
    whatsapp_number: '51933329904',
    contact_email: 'diafanee.dermosalud@gmail.com',
    contact_label: 'Contactar',
    instagram_url: 'https://www.instagram.com/p/Dg06N_5B7YP/',
    tiktok_url: 'https://www.tiktok.com/@diafanee.dermo.salud?_r=1&_t=ZN-9C9KgToOdPi',
    facebook_url: 'https://www.facebook.com/profile.php?id=61597235784362&rdid=HXiKA3pkyS5PKX9A&share_url=https%3A%2F%2Fwww.facebook.com%2Fshare%2F1Ckj7NE1sU%2F#',
  },
}

export const defaultHomeSections: HomeSection[] = [
  {
    id: 'default-hero', section_type: 'hero', internal_name: 'Portada principal', is_visible: true, display_order: 1,
    content: { eyebrow: 'DERMO SALUD · PERÚ', title: 'El cuidado de la piel merece', emphasis: 'información clara.', description: 'Productos cosméticos de uso profesional, presentados con transparencia, criterio y una atención cercana.', primary_label: 'Explorar productos', primary_anchor: 'productos', secondary_label: 'Conocer Diafanee', secondary_anchor: 'nosotros', promise_title: 'Una marca serena.', promise_copy: 'Una web que inspira confianza.', image_path: null },
  },
  {
    id: 'default-principles', section_type: 'principles', internal_name: 'Principios de Diafanee', is_visible: true, display_order: 2,
    content: { items: [{ title: 'Información clara', copy: 'Finalidad cosmética, composición y modo de uso explicados con orden.' }, { title: 'Responsabilidad', copy: 'Contenido cuidado y presentado sin promesas exageradas.' }, { title: 'Atención cercana', copy: 'Un espacio para conocer la línea y resolver consultas.' }] },
  },
  {
    id: 'default-about', section_type: 'about', internal_name: 'Nuestra esencia', is_visible: true, display_order: 3,
    content: { eyebrow: 'NUESTRA ESENCIA', title: 'La confianza no se promete.', emphasis: 'Se construye.', description: 'Diafanee acerca al mercado productos cosméticos de uso profesional con una comunicación transparente, atenta y cercana.', link_label: 'Así trabajamos', link_anchor: 'informacion', mission_label: 'PROPÓSITO', mission_title: 'Ciencia accesible.', mission_emphasis: 'Confianza real.', mission_copy: 'Presentar cada producto con información comprensible y responsable, para que las personas puedan conocer lo que eligen.', quote: 'No creemos en promesas exageradas.', values: ['TRANSPARENCIA', 'RESPONSABILIDAD', 'RIGOR', 'EVOLUCIÓN'] },
  },
  {
    id: 'default-products', section_type: 'products', internal_name: 'Catálogo de productos', is_visible: true, display_order: 4,
    content: { eyebrow: 'NUESTRA LÍNEA', title: 'Conoce nuestros', emphasis: 'productos.', description: 'Cada referencia tendrá una ficha propia, con información organizada y fácil de consultar.', empty_title: 'Estamos preparando la línea Diafanee.', empty_copy: 'Los productos aparecerán aquí cuando se publiquen desde el panel.' },
  },
  {
    id: 'default-information', section_type: 'information', internal_name: 'Información de producto', is_visible: true, display_order: 5,
    content: { eyebrow: 'INFORMACIÓN DE PRODUCTO', title: 'Cada ficha.', emphasis: 'Una guía clara.', description: 'La misma estructura para cada referencia ayuda a encontrar siempre la información importante en el mismo lugar.', items: [{ title: 'Finalidad cosmética', copy: 'Qué es cada producto y para qué está destinado.' }, { title: 'Ingredientes / INCI', copy: 'La composición indicada en su información oficial.' }, { title: 'Modo de uso', copy: 'Instrucciones de aplicación y zonas correspondientes.' }, { title: 'Precauciones', copy: 'Indicaciones importantes antes de utilizar el producto.' }, { title: 'Presentación', copy: 'El formato y contenido de cada referencia.' }, { title: 'Origen y registro', copy: 'Fabricante, origen y NSO cuando corresponda.' }] },
  },
  {
    id: 'default-knowledge', section_type: 'knowledge', internal_name: 'Conocimiento Diafanee', is_visible: true, display_order: 6,
    content: { eyebrow: 'DIARIO DIAFANEE', title: 'La confianza también', emphasis: 'se escribe.', description: 'Estamos preparando contenidos educativos para explicar la información cosmética con lectura sencilla.', items: [{ label: 'GUÍA DE LECTURA', title: 'Cómo leer una ficha de producto cosmético' }, { label: 'COMPOSICIÓN', title: 'Qué significa INCI en el etiquetado' }, { label: 'USO RESPONSABLE', title: 'Dónde encontrar el modo de uso y las precauciones' }] },
  },
  {
    id: 'default-how-to', section_type: 'how_to', internal_name: 'Cómo pedir', is_visible: true, display_order: 7,
    content: { eyebrow: 'CÓMO PEDIR', title: 'Conoce la línea.', emphasis: 'Consulta con confianza.', description: 'El sitio empieza como un espacio informativo. Los canales oficiales de consulta se incorporarán cuando Diafanee los defina.', items: [{ title: 'Explora', copy: 'Conoce las referencias disponibles y sus fichas.' }, { title: 'Infórmate', copy: 'Revisa finalidad, ingredientes y modo de uso.' }, { title: 'Consulta', copy: 'Escríbenos cuando estén habilitados los canales oficiales.' }] },
  },
  {
    id: 'default-faq', section_type: 'faq', internal_name: 'Preguntas frecuentes', is_visible: true, display_order: 8,
    content: { eyebrow: 'PREGUNTAS FRECUENTES', title: 'Un poco más', emphasis: 'de claridad.', items: [{ question: '¿Puedo comprar desde esta página?', answer: 'Por ahora es un sitio informativo. El proceso de consulta y compra se definirá más adelante.' }, { question: '¿Qué información tendrá cada ficha?', answer: 'Finalidad cosmética, ingredientes, modo de uso, precauciones y datos de presentación, origen y NSO cuando corresponda.' }, { question: '¿Los productos se presentan como tratamientos médicos?', answer: 'No. El contenido del sitio se enfocará en información cosmética y en los datos oficiales de cada referencia.' }] },
  },
  {
    id: 'default-contact', section_type: 'contact', internal_name: 'Contacto', is_visible: true, display_order: 9,
    content: { eyebrow: 'ESTAMOS PARA AYUDARTE', title: 'Hablemos de', emphasis: 'Diafanee.', description: 'Escríbenos por WhatsApp o correo. Estamos para ayudarte.', button_label: 'Escribir por WhatsApp' },
  },
]

