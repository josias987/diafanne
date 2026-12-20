import { useState, type ReactNode } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import {
  ArrowRight, ArrowUpRight, BookOpen, ChevronLeft, ChevronRight, Droplets,
  CircleHelp, FileText, FlaskConical, Leaf, MessageCircle, ShieldCheck,
} from 'lucide-react'
import { getProductImageUrl } from '../lib/products'
import type { HomeSection, PublicProductCardData } from '../lib/siteContent'

type Props = {
  sections: HomeSection[]
  products: PublicProductCardData[]
  onSelectProduct: (product: PublicProductCardData) => void
  whatsappNumber: string
  contactEmail: string
}

function str(content: Record<string, unknown>, key: string, fallback = ''): string {
  const value = content[key]
  return typeof value === 'string' ? value : fallback
}

function items(content: Record<string, unknown>, key = 'items'): Record<string, string>[] {
  const value = content[key]
  if (!Array.isArray(value)) return []
  return value.filter((item): item is Record<string, string> => typeof item === 'object' && item !== null)
}

function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const reduceMotion = useReducedMotion()
  return (
    <motion.div
      className={className}
      initial={reduceMotion ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{ duration: reduceMotion ? 0.01 : 0.66, delay: reduceMotion ? 0 : delay, ease: [0.22, 1, 0.36, 1] }}
    >{children}</motion.div>
  )
}

export function homeSectionAnchor(section: HomeSection, index: number, sections: HomeSection[]) {
  const semanticAnchors: Record<string, string> = {
    about: 'nosotros', products: 'productos', information: 'informacion', knowledge: 'conocimiento', contact: 'contacto',
  }
  if (sections.findIndex((item) => item.section_type === section.section_type) === index && semanticAnchors[section.section_type]) {
    return semanticAnchors[section.section_type]
  }
  return `section-${section.id}`
}

export default function HomePageRenderer({ sections, products, onSelectProduct, whatsappNumber, contactEmail }: Props) {
  const reduceMotion = useReducedMotion()
  const [activeProductIndex, setActiveProductIndex] = useState(0)

  return (
    <main id="contenido">
      {sections.map((section, index) => {
        const content = section.content ?? {}
        const id = homeSectionAnchor(section, index, sections)
        const eyebrow = str(content, 'eyebrow', section.internal_name.toUpperCase())
        const title = str(content, 'title')
        const emphasis = str(content, 'emphasis')

        if (section.section_type === 'hero') {
          const imagePath = str(content, 'image_path') || null
          return (
            <section className="hero" aria-labelledby={`hero-${section.id}`} id={id} key={section.id}>
              <motion.div className="hero__copy" initial={reduceMotion ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0.01 : 0.72, ease: [0.22, 1, 0.36, 1] }}>
                <p className="eyebrow"><span className="eyebrow__line" /> {eyebrow}</p>
                <h1 id={`hero-${section.id}`}>{title} <em>{emphasis}</em></h1>
                <p className="hero__description">{str(content, 'description')}</p>
                <div className="hero__actions">
                  <a className="button button--primary" href={`#${str(content, 'primary_anchor', 'productos')}`}>{str(content, 'primary_label', 'Explorar')} <ArrowRight size={17} /></a>
                  <a className="button button--quiet" href={`#${str(content, 'secondary_anchor', 'nosotros')}`}>{str(content, 'secondary_label', 'Conocer más')}</a>
                </div>
                <div className="hero__promise"><span className="promise-icon"><Leaf size={17} strokeWidth={1.5} /></span><span>{str(content, 'promise_title', 'Una marca serena.')}<br /><strong>{str(content, 'promise_copy', 'Una web que inspira confianza.')}</strong></span></div>
              </motion.div>
              <motion.div className="hero__visual" initial={reduceMotion ? false : { opacity: 0, scale: 1.02 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: reduceMotion ? 0.01 : 0.9 }}>
                <div className="hero__photo"><img src={getProductImageUrl(imagePath)} alt="Productos Diafanee" fetchPriority="high" /></div>
              </motion.div>
            </section>
          )
        }

        if (section.section_type === 'principles') {
          const icons = [FileText, ShieldCheck, MessageCircle]
          return <section className="principles-band" aria-label={section.internal_name} key={section.id} id={id}><div className="section-wrap principles-grid">{items(content).map((item, itemIndex) => { const Icon = icons[itemIndex % icons.length]; return <Reveal className="principle" key={`${section.id}-${itemIndex}`} delay={itemIndex * 0.1}><span className="principle__icon"><Icon size={19} strokeWidth={1.5} /></span><span className="principle__number">{String(itemIndex + 1).padStart(2, '0')}</span><div><h2>{item.title}</h2><p>{item.copy}</p></div></Reveal> })}</div></section>
        }

        if (section.section_type === 'about') {
          const values = Array.isArray(content.values) ? content.values.filter((value): value is string => typeof value === 'string') : []
          return (
            <section className="about section-wrap section-space" id={id} key={section.id}>
              <Reveal className="about__heading"><p className="eyebrow"><span className="eyebrow__line" /> {eyebrow}</p><h2>{title}<br /><em>{emphasis}</em></h2><p className="about__lead">{str(content, 'description')}</p><a className="text-link" href={`#${str(content, 'link_anchor', 'informacion')}`}>{str(content, 'link_label', 'Conocer más')} <ArrowRight size={16} /></a></Reveal>
              <Reveal className="about__story" delay={0.12}><motion.div className="story-card story-card--mission" whileHover={reduceMotion ? undefined : { y: -6 }}><span className="story-card__kicker"><span>01</span> {str(content, 'mission_label', 'PROPÓSITO')}</span><h3>{str(content, 'mission_title')}<br /><em>{str(content, 'mission_emphasis')}</em></h3><p>{str(content, 'mission_copy')}</p><Leaf className="story-card__watermark" size={72} strokeWidth={0.8} aria-hidden="true" /></motion.div><motion.div className="story-card story-card--quote" whileHover={reduceMotion ? undefined : { y: -6 }}><span className="quote-mark">“</span><p>{str(content, 'quote')}</p><span className="quote-attribution">TRANSPARENCIA · RESPONSABILIDAD · RIGOR</span></motion.div></Reveal>
              <Reveal className="about__values">{values.map((value) => <span key={value}>{value}</span>)}</Reveal>
            </section>
          )
        }

        if (section.section_type === 'products') {
          const currentProducts = products.length > 2
            ? [products[activeProductIndex % products.length], products[(activeProductIndex + 1) % products.length]]
            : products
          const moveProducts = (direction: -1 | 1) => setActiveProductIndex((index) => (index + direction + products.length) % products.length)
          return (
            <section className="products products--showcase section-space" id={id} key={section.id}>
              <div className="section-wrap">
                <Reveal className="products-showcase__heading">
                  <p className="products-showcase__eyebrow">{eyebrow}</p>
                  <h2>{title} <em>{emphasis}</em></h2>
                  <p>{str(content, 'description')}</p>
                </Reveal>
                <Reveal className="products-showcase__values" delay={0.08}>
                  <span><ShieldCheck size={20} /><span>Información<br />clara</span></span>
                  <span><FlaskConical size={20} /><span>Uso<br />profesional</span></span>
                  <span><MessageCircle size={20} /><span>Atención<br />cercana</span></span>
                </Reveal>
                {products.length ? <>
                  <div className="products-showcase__carousel">
                    <button className="products-showcase__arrow products-showcase__arrow--previous" type="button" onClick={() => moveProducts(-1)} aria-label="Productos anteriores"><ChevronLeft size={22} /></button>
                    <div className="product-grid product-grid--showcase" role="region" aria-label="Carrusel de productos Diafanee" aria-live="polite">
                      {currentProducts.map((product, productIndex) => <motion.article className="product-card product-card--showcase" key={`${activeProductIndex}-${product.id}`} initial={reduceMotion ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0.01 : 0.4, delay: productIndex * 0.07 }}>
                        <button className="product-card__image" type="button" onClick={() => onSelectProduct(product)} aria-label={`Ver información sobre ${product.name}`}>
                          <img src={getProductImageUrl(product.imagePath)} alt={product.imagePath ? product.name : 'Línea de productos Diafanee'} loading="lazy" style={product.position ? { objectPosition: product.position } : undefined} />
                          {!product.imagePath?.includes('showcase') && <span className="product-showcase__category">{product.category}</span>}
                          <span className="product-card__number">{product.number}</span>
                        </button>
                        <div className="product-card__content">
                          <span className="product-card__accent" />
                          <h3>{product.name}</h3>
                          <p>{product.summary || 'Conoce esta referencia de la línea Diafanee.'}</p>
                          <div className="product-card__bottom">
                            <span><ShieldCheck size={18} /> Información<br />en su ficha</span>
                            <span><Leaf size={18} /> Línea<br />Diafanee</span>
                            <button className="product-card__cta" type="button" onClick={() => onSelectProduct(product)}>Ver más <ArrowRight size={16} /></button>
                          </div>
                        </div>
                      </motion.article>)}
                    </div>
                    <button className="products-showcase__arrow products-showcase__arrow--next" type="button" onClick={() => moveProducts(1)} aria-label="Siguientes productos"><ChevronRight size={22} /></button>
                  </div>
                  <div className="products-showcase__dots" aria-label="Elegir productos">
                    {products.map((product, index) => <button key={product.id} type="button" className={index === activeProductIndex ? 'is-active' : ''} aria-label={`Mostrar productos desde ${product.name}`} aria-current={index === activeProductIndex ? 'true' : undefined} onClick={() => setActiveProductIndex(index)} />)}
                  </div>
                  <a className="products-showcase__all" href={`https://wa.me/${whatsappNumber}?text=Hola%2C%20quisiera%20conocer%20la%20l%C3%ADnea%20completa%20de%20productos%20Diafanee`} target="_blank" rel="noreferrer">Consultar la línea completa <ArrowRight size={17} /></a>
                </> : <div className="catalog-empty"><FlaskConical size={23} /><span><strong>{str(content, 'empty_title', 'Estamos preparando la línea Diafanee.')}</strong>{str(content, 'empty_copy', 'Los productos aparecerán aquí cuando se publiquen desde el panel.')}</span></div>}
              <p className="catalog-note"><ShieldCheck size={17} /> Las fichas completas se publicarán con información revisada por Diafanee para cada producto.</p>
              </div>
            </section>
          )
        }

        if (section.section_type === 'information') {
          const icons = [Droplets, FlaskConical, BookOpen, ShieldCheck, FileText, Leaf]
          return <section className="information section-space" id={id} key={section.id}><div className="section-wrap information__layout"><Reveal className="information__intro"><p className="eyebrow"><span className="eyebrow__line" /> {eyebrow}</p><h2>{title}<br /><em>{emphasis}</em></h2><p>{str(content, 'description')}</p><div className="information__note"><span className="information__note-icon"><CircleHelp size={17} /></span><span>Los datos finales se revisarán con la documentación oficial de cada producto.</span></div></Reveal><div className="info-grid">{items(content).map((item, itemIndex) => { const Icon = icons[itemIndex % icons.length]; return <Reveal className="info-item" key={`${section.id}-${itemIndex}`} delay={itemIndex * 0.045}><span className="info-item__icon"><Icon size={19} strokeWidth={1.5} /></span><span className="info-item__number">{String(itemIndex + 1).padStart(2, '0')}</span><h3>{item.title}</h3><p>{item.copy}</p></Reveal> })}</div></div></section>
        }

        if (section.section_type === 'knowledge' || section.section_type === 'highlights') {
          const cards = items(content)
          return <section className="knowledge section-space" id={id} key={section.id}><div className="section-wrap"><Reveal className="section-heading section-heading--row knowledge__heading"><div><p className="eyebrow"><span className="eyebrow__line" /> {eyebrow}</p><h2>{title} <em>{emphasis}</em></h2></div><p className="section-intro">{str(content, 'description')}</p></Reveal><div className="article-grid">{cards.map((item, itemIndex) => <Reveal className="article-card" key={`${section.id}-${itemIndex}`} delay={itemIndex * 0.07}><div className="article-card__top"><span className="article-card__icon"><FileText size={20} strokeWidth={1.5} /></span><span className="article-card__number">{String(itemIndex + 1).padStart(2, '0')}</span></div><span className="article-card__label">{item.label || 'DIAFANEE'} · {section.section_type === 'knowledge' ? 'PRÓXIMAMENTE' : 'DESTACADO'}</span><h3>{item.title || item.heading}</h3><span className="article-card__bottom">{item.copy || 'Información clara'} <ArrowUpRight size={16} /></span></Reveal>)}</div></div></section>
        }

        if (section.section_type === 'how_to') {
          return <section className="how-to section-wrap section-space" id={id} key={section.id}><Reveal className="how-to__heading"><p className="eyebrow"><span className="eyebrow__line" /> {eyebrow}</p><h2>{title}<br /><em>{emphasis}</em></h2><p>{str(content, 'description')}</p></Reveal><div className="how-to__steps">{items(content).map((item, itemIndex) => <Reveal className="step" key={`${section.id}-${itemIndex}`} delay={itemIndex * 0.08}><span className="step__number">{String(itemIndex + 1).padStart(2, '0')}</span><div><h3>{item.title}</h3><p>{item.copy}</p></div><ArrowUpRight size={17} /></Reveal>)}</div></section>
        }

        if (section.section_type === 'faq') {
          return <section className="faq" id={id} key={section.id}><div className="section-wrap faq__layout"><Reveal><p className="eyebrow"><span className="eyebrow__line" /> {eyebrow}</p><h2>{title}<br /><em>{emphasis}</em></h2></Reveal><div className="faq__list">{items(content).map((item, itemIndex) => <details key={`${section.id}-${itemIndex}`}><summary>{item.question}<span><ArrowRight size={16} /></span></summary><p>{item.answer}</p></details>)}</div></div></section>
        }

        if (section.section_type === 'contact') {
          return <section className="contact" id={id} key={section.id}><div className="section-wrap contact__inner"><div className="contact__ornament"><Leaf size={32} strokeWidth={1} /></div><p className="eyebrow"><span className="eyebrow__line" /> {eyebrow}</p><div className="contact__main"><h2>{title} <em>{emphasis}</em></h2><p>{str(content, 'description')}</p>{contactEmail && <a className="contact__email" href={`mailto:${contactEmail}`}>{contactEmail}</a>}</div><a className="button button--light" href={`https://wa.me/${whatsappNumber}?text=Hola%2C%20quisiera%20conocer%20m%C3%A1s%20sobre%20los%20productos%20Diafanee`} target="_blank" rel="noreferrer">{str(content, 'button_label', 'Contactar')} <ArrowUpRight size={17} /></a></div></section>
        }

        if (section.section_type === 'text') {
          return <section className="cms-text-section section-space" id={id} key={section.id}><div className="section-wrap"><Reveal className="cms-text-section__card"><p className="eyebrow"><span className="eyebrow__line" /> {eyebrow}</p><h2>{title} <em>{emphasis}</em></h2><p>{str(content, 'description')}</p>{str(content, 'button_label') && <a className="button button--primary" href={`#${str(content, 'button_anchor', 'contacto')}`}>{str(content, 'button_label')} <ArrowRight size={16} /></a>}</Reveal></div></section>
        }

        return null
      })}
    </main>
  )
}
