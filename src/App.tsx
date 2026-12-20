import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Droplets,
  FileText,
  FlaskConical,
  Leaf,
  Menu,
  MessageCircle,
  ShieldCheck,
  X,
} from 'lucide-react'
import { SiFacebook, SiInstagram, SiTiktok, SiWhatsapp } from 'react-icons/si'
import { getProductImageUrl, type ProductRecord } from './lib/products'
import { defaultHomeSections, defaultSiteSettings, type HomeSection, type PublicProductCardData, type SiteSettings } from './lib/siteContent'
import HomePageRenderer, { homeSectionAnchor } from './components/HomePageRenderer'
import './App.css'

const AdminApp = lazy(() => import('./admin/AdminApp'))

type ProductCardData = PublicProductCardData

const fallbackProducts: ProductCardData[] = [
  { id: 'legacy-1', name: 'DiaReshape Body', category: 'Cuidado corporal', number: '01', imagePath: '/images/products/diareshape-showcase.png' },
  { id: 'legacy-2', name: 'DiaExo Restore', category: 'Cuidado facial', number: '02', imagePath: '/images/products/diaexo-showcase.png' },
  { id: 'legacy-3', name: 'RevitaFirm Pro', category: 'Línea profesional', number: '03', imagePath: '/images/products/revitafirmpro.png' },
]

const principles = [
  {
    icon: FileText,
    number: '01',
    title: 'Información clara',
    copy: 'Finalidad cosmética, composición y modo de uso explicados con orden.',
  },
  {
    icon: ShieldCheck,
    number: '02',
    title: 'Responsabilidad',
    copy: 'Contenido cuidado y presentado sin promesas exageradas.',
  },
  {
    icon: MessageCircle,
    number: '03',
    title: 'Atención cercana',
    copy: 'Un espacio para conocer la línea y resolver consultas.',
  },
]

const fichaFields = [
  { icon: Droplets, title: 'Finalidad cosmética', copy: 'Qué es cada producto y para qué está destinado.' },
  { icon: FlaskConical, title: 'Ingredientes / INCI', copy: 'La composición indicada en su información oficial.' },
  { icon: BookOpen, title: 'Modo de uso', copy: 'Instrucciones de aplicación y zonas correspondientes.' },
  { icon: ShieldCheck, title: 'Precauciones', copy: 'Indicaciones importantes antes de utilizar el producto.' },
  { icon: FileText, title: 'Presentación', copy: 'El formato y contenido de cada referencia.' },
  { icon: Leaf, title: 'Origen y registro', copy: 'Fabricante, origen y NSO cuando corresponda.' },
]

const articles = [
  { number: '01', label: 'GUÍA DE LECTURA', title: 'Cómo leer una ficha de producto cosmético', icon: FileText },
  { number: '02', label: 'COMPOSICIÓN', title: 'Qué significa INCI en el etiquetado', icon: FlaskConical },
  { number: '03', label: 'USO RESPONSABLE', title: 'Dónde encontrar el modo de uso y las precauciones', icon: ShieldCheck },
]

function Reveal({
  children,
  className,
  delay = 0,
  hoverLift = false,
}: {
  children: ReactNode
  className?: string
  delay?: number
  hoverLift?: boolean
}) {
  const reduceMotion = useReducedMotion()

  return (
    <motion.div
      className={className}
      initial={reduceMotion ? false : { opacity: 0, y: 38, filter: 'blur(4px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      whileHover={hoverLift && !reduceMotion ? { y: -5, transition: { duration: 0.2 } } : undefined}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: reduceMotion ? 0.01 : 0.78, delay: reduceMotion ? 0 : delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}

function BrandMark({ settings = defaultSiteSettings }: { settings?: SiteSettings }) {
  return (
    <a className="brand" href="#inicio" aria-label="Diafanee, inicio">
      <span className="brand__monogram">D</span>
      <span className="brand__wordmark">
        <span className="brand__name">{settings.content.brand_name}</span>
        <span className="brand__descriptor">{settings.content.brand_subtitle}</span>
      </span>
    </a>
  )
}

function safeSocialUrl(value: string, domain: 'instagram.com' | 'tiktok.com' | 'facebook.com') {
  try {
    const parsed = new URL(value)
    if (parsed.protocol !== 'https:' || (parsed.hostname !== domain && parsed.hostname !== `www.${domain}`)) return ''
    return parsed.toString()
  } catch {
    return ''
  }
}

function PublicSite() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [showIntro, setShowIntro] = useState(true)
  const [cmsProducts, setCmsProducts] = useState<ProductRecord[] | null>(null)
  const [homeSections, setHomeSections] = useState<HomeSection[]>(defaultHomeSections)
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(defaultSiteSettings)
  const [sectionContentReady, setSectionContentReady] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<ProductCardData | null>(null)
  const reduceMotion = useReducedMotion()
  const carouselRef = useRef<HTMLDivElement>(null)
  const closeMenu = () => setMenuOpen(false)

  useEffect(() => {
    let active = true

    const loadPublishedProducts = async () => {
      const { supabase: client } = await import('./lib/supabase')
      if (!client || !active) return
      const [productResult, sectionResult, settingResult] = await Promise.all([
        client.from('products').select('id, name, slug, category, summary, description, ingredients, instructions, precautions, image_path, is_published, display_order, created_at, updated_at').eq('is_published', true).order('display_order', { ascending: true }).order('name', { ascending: true }),
        client.from('home_sections').select('id, section_type, internal_name, content, is_visible, display_order').eq('is_visible', true).order('display_order', { ascending: true }),
        client.from('site_settings').select('id, content').eq('id', 'global').maybeSingle(),
      ])

      if (!active) return
      if (!productResult.error) setCmsProducts((productResult.data ?? []) as ProductRecord[])
      if (!sectionResult.error) {
        setHomeSections((sectionResult.data ?? []) as HomeSection[])
        setSectionContentReady(true)
      }
      if (!settingResult.error && settingResult.data?.content) {
        setSiteSettings({ content: { ...defaultSiteSettings.content, ...settingResult.data.content } as SiteSettings['content'] })
      }
    }

    void loadPublishedProducts()
    return () => { active = false }
  }, [])

  const visibleProducts: ProductCardData[] = cmsProducts === null
    ? fallbackProducts
    : cmsProducts.map((product, index) => ({
      id: product.id,
      name: product.name,
      category: product.category,
      number: String(index + 1).padStart(2, '0'),
      imagePath: product.image_path,
      summary: product.summary,
      description: product.description,
      ingredients: product.ingredients,
      instructions: product.instructions,
      precautions: product.precautions,
    }))

  const visibleHomeSections = homeSections.filter((section) => section.is_visible).sort((a, b) => a.display_order - b.display_order)
  const navigationSections = visibleHomeSections.filter((section) => !['hero', 'principles', 'contact'].includes(section.section_type)).slice(0, 5)
  const contactSection = visibleHomeSections.find((section) => section.section_type === 'contact')
  const contactAnchor = contactSection ? homeSectionAnchor(contactSection, visibleHomeSections.indexOf(contactSection), visibleHomeSections) : 'contacto'

  useEffect(() => {
    const timeout = window.setTimeout(() => setShowIntro(false), reduceMotion ? 100 : 1250)
    return () => window.clearTimeout(timeout)
  }, [reduceMotion])

  const moveCarousel = (direction: -1 | 1) => {
    const viewport = carouselRef.current
    const card = viewport?.querySelector<HTMLElement>('.product-card')
    if (viewport && card) {
      viewport.scrollBy({
        left: (card.getBoundingClientRect().width + 22) * direction,
        behavior: reduceMotion ? 'auto' : 'smooth',
      })
    }
  }

  return (
    <div className="site-shell">
      <AnimatePresence>
        {showIntro && (
          <motion.div
            className="intro-loader"
            key="diafanee-intro"
            role="status"
            aria-label="Cargando Diafanee"
            initial={{ opacity: 1 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0.12 : 0.48, ease: 'easeInOut' }}
          >
            <div className="intro-loader__content">
              <motion.div
                className="intro-loader__brand"
                initial={reduceMotion ? false : { opacity: 0, y: 10, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: reduceMotion ? 0.01 : 0.65, ease: [0.22, 1, 0.36, 1] }}
              >
                <span className="intro-loader__mark">D</span>
                <span className="intro-loader__wordmark"><strong>DIAFANEE</strong><small>DERMO SALUD</small></span>
              </motion.div>
              <span className="intro-loader__progress" aria-hidden="true"><span /></span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <a className="skip-link" href="#contenido">Saltar al contenido</a>
      <div className="announcement">
        <span className="announcement__spark">✳</span>
        <span>{siteSettings.content.announcement}</span>
      </div>

      <header className="site-header" id="inicio">
        <div className="site-header__inner">
          <BrandMark settings={siteSettings} />
          <button
            className="menu-toggle"
            type="button"
            aria-expanded={menuOpen}
            aria-controls="primary-navigation"
            aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <nav
            className={'primary-nav' + (menuOpen ? ' primary-nav--open' : '')}
            id="primary-navigation"
            aria-label="Navegación principal"
          >
            {(sectionContentReady ? navigationSections : [
              { id: 'nosotros', internal_name: 'Nosotros', section_type: 'about' as const },
              { id: 'productos', internal_name: 'Productos', section_type: 'products' as const },
              { id: 'informacion', internal_name: 'Información', section_type: 'information' as const },
              { id: 'conocimiento', internal_name: 'Conocimiento', section_type: 'knowledge' as const },
            ]).map((section) => {
              const anchor = sectionContentReady
                ? homeSectionAnchor(section as HomeSection, visibleHomeSections.indexOf(section as HomeSection), visibleHomeSections)
                : section.id
              return <a href={`#${anchor}`} key={section.id} onClick={closeMenu}>{section.internal_name}</a>
            })}
            {(!sectionContentReady || contactSection) && <a className="nav-contact" href={`#${contactAnchor}`} onClick={closeMenu}>{siteSettings.content.contact_label || 'Contactar'} <ArrowUpRight size={16} /></a>}
          </nav>
        </div>
      </header>

      {sectionContentReady ? (
        <HomePageRenderer sections={visibleHomeSections} products={visibleProducts} onSelectProduct={setSelectedProduct} whatsappNumber={siteSettings.content.whatsapp_number} contactEmail={siteSettings.content.contact_email} />
      ) : <main id="contenido">
        <section className="hero" aria-labelledby="hero-title">
          <motion.div
            className="hero__copy"
            initial={reduceMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0.01 : 0.72, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="eyebrow"><span className="eyebrow__line" /> DERMO SALUD · PERÚ</p>
            <h1 id="hero-title">El cuidado de la piel merece <em>información clara.</em></h1>
            <p className="hero__description">
              Productos cosméticos de uso profesional, presentados con
              transparencia, criterio y una atención cercana.
            </p>
            <div className="hero__actions">
              <a className="button button--primary" href="#productos">Explorar productos <ArrowRight size={17} /></a>
              <a className="button button--quiet" href="#nosotros">Conocer Diafanee</a>
            </div>
            <div className="hero__promise">
              <span className="promise-icon"><Leaf size={17} strokeWidth={1.5} /></span>
              <span>Una marca serena.<br /><strong>Una web que inspira confianza.</strong></span>
            </div>
          </motion.div>

          <motion.div
            className="hero__visual"
            initial={reduceMotion ? false : { opacity: 0, scale: 0.97, x: 18 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            transition={{ duration: reduceMotion ? 0.01 : 0.9, delay: reduceMotion ? 0 : 0.12, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="hero__orbit hero__orbit--one" />
            <div className="hero__orbit hero__orbit--two" />
            <div className="hero__photo">
              <img
                src="/images/productos-diafanee.png"
                alt="Productos Diafanee presentados en una mesa de laboratorio"
                fetchPriority="high"
              />
              <div className="hero__photo-caption">
                <span>La línea Diafanee</span>
                <span>Información · Cuidado · Confianza</span>
              </div>
            </div>
            <div className="hero__floating-card">
              <span className="floating-card__icon"><FlaskConical size={17} /></span>
              <span><strong>Uso profesional</strong><small>Una línea, información transparente</small></span>
            </div>
            <span className="hero__index">01 <i /> 03</span>
          </motion.div>
        </section>

        <section className="principles-band" aria-label="Principios de Diafanee">
          <div className="section-wrap principles-grid">
            {principles.map((item, index) => {
              const Icon = item.icon
              return (
                <Reveal className="principle" key={item.number} delay={index * 0.14} hoverLift>
                  <span className="principle__icon"><Icon size={19} strokeWidth={1.5} /></span>
                  <span className="principle__number">{item.number}</span>
                  <div>
                    <h2>{item.title}</h2>
                    <p>{item.copy}</p>
                  </div>
                </Reveal>
              )
            })}
          </div>
        </section>

        <section className="about section-wrap section-space" id="nosotros">
          <Reveal className="about__heading">
            <p className="eyebrow"><span className="eyebrow__line" /> NUESTRA ESENCIA</p>
            <h2>La confianza no se promete.<br /><em>Se construye.</em></h2>
            <p className="about__lead">
              Diafanee acerca al mercado productos cosméticos de uso
              profesional con una comunicación transparente, atenta y cercana.
            </p>
            <a className="text-link" href="#informacion">Así trabajamos <ArrowRight size={16} /></a>
          </Reveal>
          <Reveal className="about__story" delay={0.18}>
            <motion.div className="story-card story-card--mission" whileHover={reduceMotion ? undefined : { y: -7, transition: { duration: 0.24 } }}>
              <span className="story-card__kicker"><span>01</span> PROPÓSITO</span>
              <h3>Ciencia accesible.<br /><em>Confianza real.</em></h3>
              <p>
                Presentar cada producto con información comprensible y
                responsable, para que las personas puedan conocer lo que eligen.
              </p>
              <Leaf className="story-card__watermark" size={72} strokeWidth={0.8} aria-hidden="true" />
            </motion.div>
            <motion.div className="story-card story-card--quote" whileHover={reduceMotion ? undefined : { y: -7, transition: { duration: 0.24 } }}>
              <span className="quote-mark">“</span>
              <p>No creemos en promesas exageradas.</p>
              <span className="quote-attribution">TRANSPARENCIA · RESPONSABILIDAD · RIGOR</span>
            </motion.div>
          </Reveal>
          <Reveal className="about__values">
            <span>TRANSPARENCIA</span><span>RESPONSABILIDAD</span><span>RIGOR</span><span>EVOLUCIÓN</span>
          </Reveal>
        </section>

        <section className="products section-space" id="productos">
          <div className="section-wrap">
            <Reveal className="section-heading section-heading--row">
              <div>
                <p className="eyebrow"><span className="eyebrow__line" /> NUESTRA LÍNEA</p>
                <h2>Conoce nuestros <em>productos.</em></h2>
              </div>
              <p className="section-intro">
                Cada referencia tendrá una ficha propia, con información
                organizada y fácil de consultar.
              </p>
            </Reveal>

            <div className={'carousel-toolbar' + (visibleProducts.length === 0 ? ' carousel-toolbar--hidden' : '')}>
              <p><span /> Desliza para descubrir la línea Diafanee</p>
              <div className="carousel-controls" aria-label="Controles del carrusel de productos">
                <button type="button" onClick={() => moveCarousel(-1)} aria-label="Producto anterior"><ChevronLeft size={19} /></button>
                <button type="button" onClick={() => moveCarousel(1)} aria-label="Siguiente producto"><ChevronRight size={19} /></button>
              </div>
            </div>
            <div className={'product-grid' + (visibleProducts.length === 0 ? ' product-grid--hidden' : '')} ref={carouselRef} role="region" aria-label="Carrusel de productos Diafanee" tabIndex={0}>
              {visibleProducts.map((product, index) => (
                <motion.article
                  className="product-card"
                  key={product.id}
                  initial={reduceMotion ? false : { opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: reduceMotion ? 0.01 : 0.6, delay: reduceMotion ? 0 : index * 0.1, ease: [0.22, 1, 0.36, 1] }}
                >
                  <button className="product-card__image" type="button" onClick={() => setSelectedProduct(product)} aria-label={'Ver información sobre ' + product.name}>
                    <img
                      src={getProductImageUrl(product.imagePath)}
                      alt={product.imagePath ? product.name : 'Línea de productos Diafanee'}
                      loading="lazy"
                      style={product.position ? { objectPosition: product.position } : undefined}
                    />
                    <span className="product-card__number">{product.number}</span>
                    <span className="product-card__arrow"><ArrowUpRight size={17} /></span>
                  </button>
                  <div className="product-card__meta"><span>{product.category}</span><span>Uso profesional</span></div>
                  <h3>{product.name}</h3>
                  <button className="product-card__link" type="button" onClick={() => setSelectedProduct(product)}>Conocer su ficha <ArrowRight size={15} /></button>
                </motion.article>
              ))}
            </div>
            {visibleProducts.length === 0 && (
              <div className="catalog-empty">
                <FlaskConical size={23} strokeWidth={1.5} />
                <span><strong>Estamos preparando la línea Diafanee.</strong> Los productos aparecerán aquí cuando se publiquen desde el panel.</span>
              </div>
            )}
            <p className="catalog-note">
              <ShieldCheck size={17} />
              Las fichas completas se publicarán con información revisada por Diafanee para cada producto.
            </p>
          </div>
        </section>

        <section className="information section-space" id="informacion">
          <div className="section-wrap information__layout">
            <Reveal className="information__intro">
              <p className="eyebrow"><span className="eyebrow__line" /> INFORMACIÓN DE PRODUCTO</p>
              <h2>Cada ficha.<br /><em>Una guía clara.</em></h2>
              <p>
                La misma estructura para cada referencia ayuda a encontrar
                siempre la información importante en el mismo lugar.
              </p>
              <div className="information__note">
                <span className="information__note-icon"><CircleHelp size={17} /></span>
                <span>Los datos finales se revisarán con la documentación oficial de cada producto.</span>
              </div>
            </Reveal>
            <div className="info-grid">
              {fichaFields.map((field, index) => {
                const Icon = field.icon
                return (
                  <Reveal className="info-item" key={field.title} delay={index * 0.045}>
                    <span className="info-item__icon"><Icon size={19} strokeWidth={1.5} /></span>
                    <span className="info-item__number">0{index + 1}</span>
                    <h3>{field.title}</h3>
                    <p>{field.copy}</p>
                  </Reveal>
                )
              })}
            </div>
          </div>
        </section>

        <section className="knowledge section-space" id="conocimiento">
          <div className="section-wrap">
            <Reveal className="section-heading section-heading--row knowledge__heading">
              <div>
                <p className="eyebrow"><span className="eyebrow__line" /> DIARIO DIAFANEE</p>
                <h2>La confianza también <em>se escribe.</em></h2>
              </div>
              <p className="section-intro">
                Estamos preparando contenidos educativos para explicar la
                información cosmética con lectura sencilla.
              </p>
            </Reveal>
            <div className="article-grid">
              {articles.map((article, index) => {
                const Icon = article.icon
                return (
                  <Reveal className="article-card" key={article.number} delay={index * 0.08}>
                    <div className="article-card__top">
                      <span className="article-card__icon"><Icon size={20} strokeWidth={1.5} /></span>
                      <span className="article-card__number">{article.number}</span>
                    </div>
                    <span className="article-card__label">{article.label} · PRÓXIMAMENTE</span>
                    <h3>{article.title}</h3>
                    <span className="article-card__bottom">Lectura clara <ArrowUpRight size={16} /></span>
                  </Reveal>
                )
              })}
            </div>
          </div>
        </section>

        <section className="how-to section-wrap section-space" id="como-pedir">
          <Reveal className="how-to__heading">
            <p className="eyebrow"><span className="eyebrow__line" /> CÓMO PEDIR</p>
            <h2>Conoce la línea.<br /><em>Consulta con confianza.</em></h2>
            <p>Explora la línea y escríbenos por WhatsApp o correo si tienes alguna consulta.</p>
          </Reveal>
          <div className="how-to__steps">
            {[
              ['01', 'Explora', 'Conoce las referencias disponibles y sus fichas.'],
              ['02', 'Infórmate', 'Revisa finalidad, ingredientes y modo de uso.'],
              ['03', 'Consulta', 'Contáctanos por WhatsApp o correo para resolver tus consultas.'],
            ].map(([number, title, copy], index) => (
              <Reveal className="step" key={number} delay={index * 0.08}>
                <span className="step__number">{number}</span>
                <div><h3>{title}</h3><p>{copy}</p></div>
                <ArrowUpRight size={17} />
              </Reveal>
            ))}
          </div>
        </section>

        <section className="faq">
          <div className="section-wrap faq__layout">
            <Reveal>
              <p className="eyebrow"><span className="eyebrow__line" /> PREGUNTAS FRECUENTES</p>
              <h2>Un poco más<br /><em>de claridad.</em></h2>
            </Reveal>
            <div className="faq__list">
              <details>
                <summary>¿Puedo comprar desde esta página?<span><ArrowRight size={16} /></span></summary>
                <p>Por ahora es un sitio informativo. El proceso de consulta y compra se definirá más adelante.</p>
              </details>
              <details>
                <summary>¿Qué información tendrá cada ficha?<span><ArrowRight size={16} /></span></summary>
                <p>Finalidad cosmética, ingredientes, modo de uso, precauciones y datos de presentación, origen y NSO cuando corresponda.</p>
              </details>
              <details>
                <summary>¿Los productos se presentan como tratamientos médicos?<span><ArrowRight size={16} /></span></summary>
                <p>No. El contenido del sitio se enfocará en información cosmética y en los datos oficiales de cada referencia.</p>
              </details>
            </div>
          </div>
        </section>

        <section className="contact" id="contacto">
          <div className="section-wrap contact__inner">
            <div className="contact__ornament"><Leaf size={32} strokeWidth={1} /></div>
            <p className="eyebrow"><span className="eyebrow__line" /> ESTAMOS PARA AYUDARTE</p>
            <div className="contact__main">
              <h2>Hablemos de <em>Diafanee.</em></h2>
              <p>Escríbenos por WhatsApp o correo. Estamos para ayudarte.</p>
              {siteSettings.content.contact_email && <a className="contact__email" href={`mailto:${siteSettings.content.contact_email}`}>{siteSettings.content.contact_email}</a>}
            </div>
            <a className="button button--light" href={`https://wa.me/${siteSettings.content.whatsapp_number}?text=Hola%2C%20quisiera%20conocer%20m%C3%A1s%20sobre%20los%20productos%20Diafanee`} target="_blank" rel="noreferrer">Escribir por WhatsApp <ArrowUpRight size={17} /></a>
          </div>
        </section>
      </main>}

      <footer className="site-footer">
        <div className="section-wrap site-footer__top">
          <BrandMark settings={siteSettings} />
          <p>{siteSettings.content.footer_tagline}</p>
          <a className="back-to-top" href="#inicio">Volver arriba <ArrowUpRight size={16} /></a>
        </div>
        <div className="section-wrap site-footer__bottom">
          <span>© {new Date().getFullYear()} DIAFANEE DERMO SALUD</span>
          <div className="social-links" aria-label="Redes sociales">
            {safeSocialUrl(siteSettings.content.instagram_url, 'instagram.com') ? <a href={safeSocialUrl(siteSettings.content.instagram_url, 'instagram.com')} target="_blank" rel="noreferrer" aria-label="Instagram de Diafanee"><SiInstagram /></a> : <span className="social-links__pending" title="Agrega el enlace en el panel privado" aria-label="Instagram, enlace pendiente"><SiInstagram /></span>}
            {safeSocialUrl(siteSettings.content.tiktok_url, 'tiktok.com') ? <a href={safeSocialUrl(siteSettings.content.tiktok_url, 'tiktok.com')} target="_blank" rel="noreferrer" aria-label="TikTok de Diafanee"><SiTiktok /></a> : <span className="social-links__pending" title="Agrega el enlace en el panel privado" aria-label="TikTok, enlace pendiente"><SiTiktok /></span>}
            {safeSocialUrl(siteSettings.content.facebook_url, 'facebook.com') ? <a href={safeSocialUrl(siteSettings.content.facebook_url, 'facebook.com')} target="_blank" rel="noreferrer" aria-label="Facebook de Diafanee"><SiFacebook /></a> : <span className="social-links__pending" title="Agrega el enlace en el panel privado" aria-label="Facebook, enlace pendiente"><SiFacebook /></span>}
            <a href={`https://wa.me/${siteSettings.content.whatsapp_number}?text=Hola%2C%20quisiera%20conocer%20m%C3%A1s%20sobre%20los%20productos%20Diafanee`} target="_blank" rel="noreferrer" aria-label="Contactar a Diafanee por WhatsApp"><SiWhatsapp /></a>
          </div>
          <span>Información responsable · Atención cercana</span>
        </div>
      </footer>
      <a
        className="whatsapp-float"
        href={`https://wa.me/${siteSettings.content.whatsapp_number}?text=Hola%2C%20quisiera%20conocer%20m%C3%A1s%20sobre%20los%20productos%20Diafanee`}
        target="_blank"
        rel="noreferrer"
        aria-label={`Escribir a Diafanee por WhatsApp al ${siteSettings.content.whatsapp_number}`}
        title="Escríbenos por WhatsApp"
      >
        <SiWhatsapp aria-hidden="true" />
      </a>
      {selectedProduct && <ProductDetails product={selectedProduct} onClose={() => setSelectedProduct(null)} />}
    </div>
  )
}

function ProductDetails({ product, onClose }: { product: ProductCardData; onClose: () => void }) {
  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [onClose])

  const details = [
    { icon: FlaskConical, title: 'Ingredientes / INCI', text: product.ingredients },
    { icon: BookOpen, title: 'Modo de uso', text: product.instructions },
    { icon: ShieldCheck, title: 'Precauciones', text: product.precautions },
  ]

  return (
    <div className="product-details-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className="product-details" role="dialog" aria-modal="true" aria-labelledby="product-details-title">
        <button className="product-details__close" type="button" onClick={onClose} aria-label="Cerrar ficha"><X size={20} /></button>
        <div className="product-details__image"><img src={getProductImageUrl(product.imagePath)} alt={product.imagePath ? product.name : 'Línea de productos Diafanee'} /></div>
        <div className="product-details__content">
          <p className="eyebrow"><span className="eyebrow__line" /> {product.category}</p>
          <h2 id="product-details-title">{product.name}</h2>
          {(product.summary || product.description) && <p className="product-details__intro">{product.summary || product.description}</p>}
          <div className="product-details__fields">
            {details.map(({ icon: Icon, title, text }) => (
              <div className="product-details__field" key={title}>
                <span><Icon size={17} /></span>
                <div><h3>{title}</h3><p>{text || 'Información pendiente de completar con la documentación oficial del producto.'}</p></div>
              </div>
            ))}
          </div>
          <p className="product-details__note">Consulta siempre el etiquetado y las indicaciones oficiales del producto.</p>
        </div>
      </section>
    </div>
  )
}

function App() {
  // GitHub Pages mantiene la ruta del repositorio delante de la ruta SPA.
  const basePath = import.meta.env.BASE_URL.replace(/\/$/, '')
  const routePath = window.location.pathname.startsWith(`${basePath}/`)
    ? window.location.pathname.slice(basePath.length)
    : window.location.pathname

  if (!routePath.startsWith('/admin')) return <PublicSite />
  return (
    <Suspense fallback={<div className="admin-loading">Cargando panel privado…</div>}>
      <AdminApp />
    </Suspense>
  )
}

export default App
