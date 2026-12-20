import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { AlertCircle, ArrowDown, ArrowUp, CheckCircle2, Eye, EyeOff, ImagePlus, LoaderCircle, Pencil, Plus, Save, Settings2, Trash2, X } from 'lucide-react'
import { getProductImageUrl, PRODUCT_IMAGE_BUCKET } from '../lib/products'
import { defaultSiteSettings, type HomeSection, type HomeSectionType, type SiteSettings } from '../lib/siteContent'
import { supabase } from '../lib/supabase'

type FieldSpec = { key: string; label: string; multiline?: boolean; anchor?: boolean }

const typeLabels: Record<HomeSectionType, string> = {
  hero: 'Portada', principles: 'Principios', about: 'Nuestra esencia', products: 'Catálogo de productos', information: 'Información', knowledge: 'Contenido educativo', how_to: 'Pasos / proceso', faq: 'Preguntas frecuentes', contact: 'Contacto', text: 'Texto editorial', highlights: 'Tarjetas destacadas',
}

const templates: Partial<Record<HomeSectionType, { name: string; content: Record<string, unknown> }>> = {
  hero: { name: 'Nueva portada', content: { eyebrow: 'DIAFANEE', title: 'Título principal', emphasis: 'frase destacada.', description: 'Agrega una breve descripción.', primary_label: 'Explorar', primary_anchor: 'productos', secondary_label: 'Conocer más', secondary_anchor: 'nosotros', promise_title: 'Una marca serena.', promise_copy: 'Una web que inspira confianza.', image_path: null } },
  principles: { name: 'Nuevos principios', content: { items: [{ title: 'Nuevo principio', copy: 'Describe este principio.' }] } },
  about: { name: 'Nueva sección de marca', content: { eyebrow: 'DIAFANEE', title: 'Título de la sección', emphasis: 'frase destacada.', description: 'Escribe la descripción.', link_label: 'Conocer más', link_anchor: 'informacion', mission_label: 'PROPÓSITO', mission_title: 'Nuestra idea.', mission_emphasis: 'Nuestro propósito.', mission_copy: 'Describe el propósito.', quote: 'Escribe una frase.', values: ['TRANSPARENCIA'] } },
  products: { name: 'Catálogo de productos', content: { eyebrow: 'NUESTRA LÍNEA', title: 'Conoce nuestros', emphasis: 'productos.', description: 'Los productos publicados se mostrarán aquí.', empty_title: 'Estamos preparando la línea.', empty_copy: 'Los productos aparecerán al publicarse.' } },
  information: { name: 'Información de producto', content: { eyebrow: 'INFORMACIÓN', title: 'Cada ficha.', emphasis: 'Una guía clara.', description: 'Explica esta información.', items: [{ title: 'Información', copy: 'Describe este elemento.' }] } },
  knowledge: { name: 'Contenido educativo', content: { eyebrow: 'DIARIO DIAFANEE', title: 'Aprende más', emphasis: 'sobre cuidado.', description: 'Describe estos contenidos.', items: [{ label: 'GUÍA', title: 'Nuevo contenido' }] } },
  how_to: { name: 'Pasos / proceso', content: { eyebrow: 'CÓMO FUNCIONA', title: 'Conoce la línea.', emphasis: 'Paso a paso.', description: 'Explica el proceso.', items: [{ title: 'Primer paso', copy: 'Describe este paso.' }] } },
  faq: { name: 'Preguntas frecuentes', content: { eyebrow: 'PREGUNTAS FRECUENTES', title: 'Resolvemos', emphasis: 'tus dudas.', items: [{ question: 'Escribe una pregunta', answer: 'Escribe la respuesta.' }] } },
  contact: { name: 'Contacto', content: { eyebrow: 'CONTÁCTANOS', title: 'Hablemos de', emphasis: 'Diafanee.', description: 'Escribe un mensaje de contacto.', button_label: 'Escribir por WhatsApp' } },
  text: { name: 'Texto editorial', content: { eyebrow: 'DIAFANEE', title: 'Título de la sección', emphasis: 'frase destacada.', description: 'Escribe aquí el contenido de la sección.', button_label: '', button_anchor: 'contacto' } },
  highlights: { name: 'Tarjetas destacadas', content: { eyebrow: 'DESCUBRE DIAFANEE', title: 'Conoce más', emphasis: 'sobre nosotros.', description: 'Presenta información en tarjetas.', items: [{ title: 'Tarjeta nueva', copy: 'Describe esta tarjeta.' }] } },
}

const fieldsByType: Record<HomeSectionType, FieldSpec[]> = {
  hero: [{ key: 'eyebrow', label: 'Texto pequeño superior' }, { key: 'title', label: 'Título principal' }, { key: 'emphasis', label: 'Frase destacada' }, { key: 'description', label: 'Descripción', multiline: true }, { key: 'primary_label', label: 'Texto del botón principal' }, { key: 'primary_anchor', label: '¿A qué sección lleva el botón principal?', anchor: true }, { key: 'secondary_label', label: 'Texto del segundo botón' }, { key: 'secondary_anchor', label: '¿A qué sección lleva el segundo botón?', anchor: true }, { key: 'promise_title', label: 'Frase junto al ícono' }, { key: 'promise_copy', label: 'Segunda línea de la frase' }],
  principles: [],
  about: [{ key: 'eyebrow', label: 'Texto pequeño superior' }, { key: 'title', label: 'Título' }, { key: 'emphasis', label: 'Frase destacada' }, { key: 'description', label: 'Descripción', multiline: true }, { key: 'link_label', label: 'Texto del enlace' }, { key: 'link_anchor', label: '¿A qué sección lleva el enlace?', anchor: true }, { key: 'mission_label', label: 'Etiqueta de propósito' }, { key: 'mission_title', label: 'Título de tarjeta' }, { key: 'mission_emphasis', label: 'Frase destacada de tarjeta' }, { key: 'mission_copy', label: 'Texto de tarjeta', multiline: true }, { key: 'quote', label: 'Frase destacada', multiline: true }],
  products: [{ key: 'eyebrow', label: 'Texto pequeño superior' }, { key: 'title', label: 'Título' }, { key: 'emphasis', label: 'Frase destacada' }, { key: 'description', label: 'Descripción', multiline: true }, { key: 'empty_title', label: 'Mensaje sin productos' }, { key: 'empty_copy', label: 'Descripción sin productos', multiline: true }],
  information: [{ key: 'eyebrow', label: 'Texto pequeño superior' }, { key: 'title', label: 'Título' }, { key: 'emphasis', label: 'Frase destacada' }, { key: 'description', label: 'Descripción', multiline: true }],
  knowledge: [{ key: 'eyebrow', label: 'Texto pequeño superior' }, { key: 'title', label: 'Título' }, { key: 'emphasis', label: 'Frase destacada' }, { key: 'description', label: 'Descripción', multiline: true }],
  how_to: [{ key: 'eyebrow', label: 'Texto pequeño superior' }, { key: 'title', label: 'Título' }, { key: 'emphasis', label: 'Frase destacada' }, { key: 'description', label: 'Descripción', multiline: true }],
  faq: [{ key: 'eyebrow', label: 'Texto pequeño superior' }, { key: 'title', label: 'Título' }, { key: 'emphasis', label: 'Frase destacada' }],
  contact: [{ key: 'eyebrow', label: 'Texto pequeño superior' }, { key: 'title', label: 'Título' }, { key: 'emphasis', label: 'Frase destacada' }, { key: 'description', label: 'Descripción', multiline: true }, { key: 'button_label', label: 'Texto del botón' }],
  text: [{ key: 'eyebrow', label: 'Texto pequeño superior' }, { key: 'title', label: 'Título' }, { key: 'emphasis', label: 'Frase destacada' }, { key: 'description', label: 'Texto', multiline: true }, { key: 'button_label', label: 'Texto del botón (opcional)' }, { key: 'button_anchor', label: '¿A qué sección lleva el botón?', anchor: true }],
  highlights: [{ key: 'eyebrow', label: 'Texto pequeño superior' }, { key: 'title', label: 'Título' }, { key: 'emphasis', label: 'Frase destacada' }, { key: 'description', label: 'Descripción', multiline: true }],
}

function itemFields(type: HomeSectionType): FieldSpec[] {
  if (type === 'faq') return [{ key: 'question', label: 'Pregunta' }, { key: 'answer', label: 'Respuesta', multiline: true }]
  if (type === 'knowledge') return [{ key: 'label', label: 'Categoría' }, { key: 'title', label: 'Título' }, { key: 'copy', label: 'Texto breve' }]
  if (type === 'principles') return [{ key: 'title', label: 'Título' }, { key: 'copy', label: 'Descripción', multiline: true }]
  return [{ key: 'title', label: 'Título' }, { key: 'copy', label: 'Descripción', multiline: true }]
}

function sectionAnchor(section: HomeSection, index: number, sections: HomeSection[]) {
  const names: Partial<Record<HomeSectionType, string>> = {
    about: 'nosotros', products: 'productos', information: 'informacion', knowledge: 'conocimiento', contact: 'contacto',
  }
  if (sections.findIndex((item) => item.section_type === section.section_type) === index && names[section.section_type]) return names[section.section_type]
  return `section-${section.id}`
}

function HomePageBuilder() {
  const [sections, setSections] = useState<HomeSection[]>([])
  const [settings, setSettings] = useState<SiteSettings>(defaultSiteSettings)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editing, setEditing] = useState<HomeSection | null>(null)
  const [activateNewSectionOnSave, setActivateNewSectionOnSave] = useState(false)
  const [newType, setNewType] = useState<HomeSectionType>('text')
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  const load = async () => {
    if (!supabase) return
    setLoading(true)
    const [sectionResult, settingsResult] = await Promise.all([
      supabase.from('home_sections').select('*').order('display_order', { ascending: true }),
      supabase.from('site_settings').select('*').eq('id', 'global').maybeSingle(),
    ])
    setLoading(false)
    if (sectionResult.error) { setError('No pudimos cargar las secciones. Revisa que la segunda migración esté aplicada.'); return }
    setSections((sectionResult.data ?? []) as HomeSection[])
    if (settingsResult.data?.content) setSettings({ content: { ...defaultSiteSettings.content, ...settingsResult.data.content } })
    setError('')
  }

  useEffect(() => { void load() }, [])

  const sortedSections = useMemo(() => [...sections].sort((a, b) => a.display_order - b.display_order), [sections])

  const saveSettings = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!supabase) return
    if (settings.content.whatsapp_number.length < 8 || settings.content.whatsapp_number.length > 15) {
      setError('Ingresa un número de WhatsApp válido con código de país, por ejemplo 51933329904.')
      return
    }
    setSaving(true); setError(''); setNotice('')
    const { error: saveError } = await supabase.from('site_settings').update({ content: settings.content }).eq('id', 'global')
    setSaving(false)
    if (saveError) { setError('No se pudo guardar la información general.'); return }
    setNotice('Información general guardada.')
  }

  const toggleVisibility = async (section: HomeSection) => {
    if (!supabase) return
    const { error: updateError } = await supabase.from('home_sections').update({ is_visible: !section.is_visible }).eq('id', section.id)
    if (updateError) { setError('No se pudo cambiar la visibilidad.'); return }
    setSections((current) => current.map((item) => item.id === section.id ? { ...item, is_visible: !item.is_visible } : item))
    setNotice(section.is_visible ? `“${section.internal_name}” quedó oculta.` : `“${section.internal_name}” vuelve a mostrarse.`)
  }

  const deleteSection = async (section: HomeSection) => {
    if (!supabase || !window.confirm(`¿Eliminar la sección “${section.internal_name}”? Esta acción no se puede deshacer.`)) return
    setSaving(true); setError(''); setNotice('')
    const { error: deleteError } = await supabase.from('home_sections').delete().eq('id', section.id)
    setSaving(false)
    if (deleteError) { setError('No se pudo eliminar la sección.'); return }
    const imagePath = section.content.image_path
    if (typeof imagePath === 'string' && imagePath && !imagePath.startsWith('/')) {
      await supabase.storage.from(PRODUCT_IMAGE_BUCKET).remove([imagePath])
    }
    setSections((current) => current.filter((item) => item.id !== section.id))
    setNotice(`“${section.internal_name}” fue eliminada.`)
  }

  const moveSection = async (section: HomeSection, direction: -1 | 1) => {
    if (!supabase) return
    const index = sortedSections.findIndex((item) => item.id === section.id)
    const other = sortedSections[index + direction]
    if (!other) return
    const firstOrder = section.display_order
    const secondOrder = other.display_order
    const [firstUpdate, secondUpdate] = await Promise.all([
      supabase.from('home_sections').update({ display_order: secondOrder }).eq('id', section.id),
      supabase.from('home_sections').update({ display_order: firstOrder }).eq('id', other.id),
    ])
    if (firstUpdate.error || secondUpdate.error) { setError('No se pudo cambiar el orden.'); return }
    setSections((current) => current.map((item) => item.id === section.id ? { ...item, display_order: secondOrder } : item.id === other.id ? { ...item, display_order: firstOrder } : item))
  }

  const addSection = async () => {
    if (!supabase) return
    const template = templates[newType]
    if (!template) return
    setSaving(true); setError('')
    const { data, error: insertError } = await supabase.from('home_sections').insert({
      section_type: newType,
      internal_name: template.name,
      content: template.content,
      is_visible: false,
      display_order: (Math.max(0, ...sections.map((section) => section.display_order)) + 1),
    }).select('*').single()
    setSaving(false)
    if (insertError || !data) { setError('No se pudo añadir el bloque.'); return }
    const created = data as HomeSection
    setSections((current) => [...current, created])
    setEditing(created)
    setActivateNewSectionOnSave(true)
    setNotice('Sección añadida. Completa el contenido y guarda los cambios.')
  }

  const saveSection = async (section: HomeSection, content: Record<string, unknown>, name: string, imageFile: File | null, activateAfterSave: boolean) => {
    if (!supabase) throw new Error('Falta configurar Supabase.')
    setSaving(true); setError('')
    let newImagePath: string | null = null
    let nextContent = content
    try {
      if (imageFile) {
        const extension = imageFile.type === 'image/jpeg' ? 'jpg' : imageFile.type.split('/')[1]
        const path = `sections/${crypto.randomUUID()}.${extension}`
        const { data: upload, error: uploadError } = await supabase.storage.from(PRODUCT_IMAGE_BUCKET).upload(path, imageFile, { cacheControl: '3600', contentType: imageFile.type, upsert: false })
        if (uploadError) throw new Error('No se pudo subir la imagen. Revisa el acceso a Storage.')
        nextContent = { ...content, image_path: upload.path }
        newImagePath = upload.path
      }
      const { error: updateError } = await supabase.from('home_sections').update({ internal_name: name.trim(), content: nextContent, ...(activateAfterSave ? { is_visible: true } : {}) }).eq('id', section.id)
      if (updateError) throw new Error('No se pudieron guardar los cambios de la sección.')
      if (imageFile && typeof section.content.image_path === 'string') await supabase.storage.from(PRODUCT_IMAGE_BUCKET).remove([section.content.image_path])
      setSections((current) => current.map((item) => item.id === section.id ? { ...item, internal_name: name.trim(), content: nextContent, ...(activateAfterSave ? { is_visible: true } : {}) } : item))
      setEditing(null); setNotice(`“${name}” guardada.`)
      setActivateNewSectionOnSave(false)
    } catch (saveError) {
      if (newImagePath) await supabase.storage.from(PRODUCT_IMAGE_BUCKET).remove([newImagePath])
      throw saveError
    } finally { setSaving(false) }
  }

  return (
    <div className="page-builder">
      {notice && <div className="admin-alert admin-alert--success"><CheckCircle2 size={18} /> {notice}<button type="button" onClick={() => setNotice('')} aria-label="Cerrar aviso"><X size={16} /></button></div>}
      {error && <div className="admin-alert admin-alert--error"><AlertCircle size={18} /> {error}<button type="button" onClick={() => setError('')} aria-label="Cerrar aviso"><X size={16} /></button></div>}

      <section className="page-builder__settings">
        <div className="page-builder__section-heading"><div><span className="page-builder__icon"><Settings2 size={18} /></span><div><h2>Información general</h2><p>Marca, franja superior y canales de contacto.</p></div></div></div>
        <form className="page-builder__settings-grid" onSubmit={saveSettings}>
          <label>Texto de la franja superior<input value={settings.content.announcement} onChange={(event) => setSettings((current) => ({ content: { ...current.content, announcement: event.target.value } }))} /></label>
          <label>Nombre de marca<input required value={settings.content.brand_name} onChange={(event) => setSettings((current) => ({ content: { ...current.content, brand_name: event.target.value } }))} /></label>
          <label>Descriptor de marca<input value={settings.content.brand_subtitle} onChange={(event) => setSettings((current) => ({ content: { ...current.content, brand_subtitle: event.target.value } }))} /></label>
          <div className="page-builder__settings-wide page-builder__settings-subheading"><h3>Contacto y redes sociales</h3><p>Estos datos se muestran en el pie de página, el botón flotante y la sección de contacto.</p></div>
          <label>Correo corporativo<input type="email" value={settings.content.contact_email} onChange={(event) => setSettings((current) => ({ content: { ...current.content, contact_email: event.target.value } }))} placeholder="nombre@empresa.com" /></label>
          <label>WhatsApp con código de país<input required minLength={8} maxLength={15} inputMode="numeric" value={settings.content.whatsapp_number} onChange={(event) => setSettings((current) => ({ content: { ...current.content, whatsapp_number: event.target.value.replace(/\D/g, '') } }))} placeholder="51933329904" /></label>
          <label>Texto del botón de contacto<input value={settings.content.contact_label} onChange={(event) => setSettings((current) => ({ content: { ...current.content, contact_label: event.target.value } }))} /></label>
          <label>Enlace de Instagram<input type="url" value={settings.content.instagram_url} onChange={(event) => setSettings((current) => ({ content: { ...current.content, instagram_url: event.target.value } }))} placeholder="https://instagram.com/tu-cuenta" /></label>
          <label>Enlace de TikTok<input type="url" value={settings.content.tiktok_url} onChange={(event) => setSettings((current) => ({ content: { ...current.content, tiktok_url: event.target.value } }))} placeholder="https://tiktok.com/@tu-cuenta" /></label>
          <label>Enlace de Facebook<input type="url" value={settings.content.facebook_url} onChange={(event) => setSettings((current) => ({ content: { ...current.content, facebook_url: event.target.value } }))} placeholder="https://facebook.com/tu-pagina" /></label>
          <label className="page-builder__settings-wide">Frase del pie de página<input value={settings.content.footer_tagline} onChange={(event) => setSettings((current) => ({ content: { ...current.content, footer_tagline: event.target.value } }))} /></label>
          <div className="page-builder__settings-wide page-builder__form-actions"><button className="admin-button admin-button--primary" type="submit" disabled={saving}>{saving ? <LoaderCircle className="admin-spin" size={16} /> : <Save size={16} />} Guardar información</button></div>
        </form>
      </section>

      <section className="page-builder__sections">
        <div className="page-builder__section-heading page-builder__section-heading--blocks"><div><span className="page-builder__icon"><Settings2 size={18} /></span><div><h2>Secciones de la página</h2><p>Edítalas, cambia el orden, ocúltalas, elimínalas o agrega un bloque prediseñado.</p></div></div><div className="page-builder__add"><select value={newType} onChange={(event) => setNewType(event.target.value as HomeSectionType)} aria-label="Tipo de sección"><option value="text">Texto editorial</option><option value="highlights">Tarjetas destacadas</option><option value="faq">Preguntas frecuentes</option><option value="principles">Principios</option><option value="about">Nuestra esencia</option><option value="information">Información</option><option value="knowledge">Contenido educativo</option><option value="how_to">Pasos / proceso</option><option value="contact">Contacto</option><option value="hero">Portada</option><option value="products">Catálogo de productos</option></select><button className="admin-button admin-button--primary" type="button" disabled={saving} onClick={() => void addSection()}><Plus size={16} /> Añadir sección</button></div></div>
        {loading ? <div className="admin-loading admin-loading--compact"><LoaderCircle className="admin-spin" size={22} /> Cargando secciones…</div> : sections.length === 0 ? <div className="admin-empty"><p>No encontramos secciones en la página.</p><button className="admin-button admin-button--quiet" type="button" onClick={() => void load()}>Volver a cargar</button></div> : <div className="page-builder__list">{sortedSections.map((section, index) => <article className={'page-builder__row' + (!section.is_visible ? ' page-builder__row--hidden' : '')} key={section.id}><span className="page-builder__order">{String(index + 1).padStart(2, '0')}</span><div className="page-builder__row-copy"><span className="page-builder__type">{typeLabels[section.section_type]}</span><h3>{section.internal_name}</h3><p>{section.is_visible ? 'Visible en la página' : 'Oculta para visitantes'}</p></div><div className="page-builder__row-actions"><button className="admin-icon-button" type="button" onClick={() => void moveSection(section, -1)} disabled={index === 0 || saving} aria-label="Subir sección" title="Subir"><ArrowUp size={16} /></button><button className="admin-icon-button" type="button" onClick={() => void moveSection(section, 1)} disabled={index === sortedSections.length - 1 || saving} aria-label="Bajar sección" title="Bajar"><ArrowDown size={16} /></button><button className="admin-button admin-button--quiet" type="button" onClick={() => { setActivateNewSectionOnSave(false); setEditing(section) }} disabled={saving}><Pencil size={15} /> Editar</button><button className="admin-icon-button" type="button" onClick={() => void toggleVisibility(section)} disabled={saving} aria-label={section.is_visible ? 'Ocultar sección' : 'Mostrar sección'} title={section.is_visible ? 'Ocultar' : 'Mostrar'}>{section.is_visible ? <EyeOff size={16} /> : <Eye size={16} />}</button><button className="admin-icon-button page-builder__delete" type="button" onClick={() => void deleteSection(section)} disabled={saving} aria-label={`Eliminar ${section.internal_name}`} title="Eliminar sección"><Trash2 size={16} /></button></div></article>)}</div>}
      </section>
      <p className="admin-footnote"><CheckCircle2 size={15} /> Usa bloques prediseñados para mantener el estilo visual. No necesitas editar código.</p>
      {editing && <SectionEditor section={editing} sections={sortedSections.filter((section) => section.is_visible)} saving={saving} activateAfterSave={activateNewSectionOnSave} onClose={() => { if (!saving) { setEditing(null); setActivateNewSectionOnSave(false) } }} onSave={saveSection} />}
    </div>
  )
}

function SectionEditor({ section, sections, saving, activateAfterSave, onClose, onSave }: { section: HomeSection; sections: HomeSection[]; saving: boolean; activateAfterSave: boolean; onClose: () => void; onSave: (section: HomeSection, content: Record<string, unknown>, name: string, file: File | null, activateAfterSave: boolean) => Promise<void> }) {
  const [name, setName] = useState(section.internal_name)
  const [content, setContent] = useState<Record<string, unknown>>({ ...section.content })
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [imageError, setImageError] = useState('')

  useEffect(() => {
    if (!imageFile) { setPreviewUrl(''); return }
    const url = URL.createObjectURL(imageFile)
    setPreviewUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [imageFile])

  const setValue = (key: string, value: unknown) => setContent((current) => ({ ...current, [key]: value }))
  const editItem = (index: number, key: string, value: string) => {
    const list = Array.isArray(content.items) ? [...content.items] as Record<string, string>[] : []
    list[index] = { ...list[index], [key]: value }
    setValue('items', list)
  }
  const addItem = () => setValue('items', [...(Array.isArray(content.items) ? content.items : []), Object.fromEntries(itemFields(section.section_type).map((field) => [field.key, '']))])
  const removeItem = (index: number) => setValue('items', (Array.isArray(content.items) ? content.items : []).filter((_, itemIndex) => index !== itemIndex))

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setImageError('')
    try { await onSave(section, content, name, imageFile, activateAfterSave) }
    catch (saveError) { setImageError(saveError instanceof Error ? saveError.message : 'No se pudo guardar la sección.') }
  }

  const items = Array.isArray(content.items) ? content.items as Record<string, string>[] : []
  const values = Array.isArray(content.values) ? content.values.filter((value): value is string => typeof value === 'string') : []
  const fields = fieldsByType[section.section_type]

  return <div className="admin-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><section className="admin-editor section-editor" role="dialog" aria-modal="true" aria-labelledby="section-editor-title"><header className="admin-editor__header"><div><p className="admin-eyebrow">{typeLabels[section.section_type].toUpperCase()}</p><h2 id="section-editor-title">Editar sección</h2></div><button className="admin-icon-button" type="button" onClick={onClose} disabled={saving} aria-label="Cerrar"><X size={19} /></button></header><form className="admin-editor__form" onSubmit={submit}><div className="admin-editor__grid"><label className="admin-editor__wide">Nombre interno<input required maxLength={100} value={name} onChange={(event) => setName(event.target.value)} /><small>Solo aparece en este panel para identificar el bloque.</small></label>{fields.map((field) => <label className={field.multiline || field.anchor ? 'admin-editor__wide' : ''} key={field.key}>{field.label}{field.anchor ? <select value={String(content[field.key] ?? '')} onChange={(event) => setValue(field.key, event.target.value)}>{sections.map((target, index) => <option key={target.id} value={sectionAnchor(target, index, sections)}>{target.internal_name}</option>)}</select> : field.multiline ? <textarea rows={3} value={String(content[field.key] ?? '')} onChange={(event) => setValue(field.key, event.target.value)} /> : <input value={String(content[field.key] ?? '')} onChange={(event) => setValue(field.key, event.target.value)} />}</label>)}
          {section.section_type === 'hero' && <div className="admin-editor__wide admin-image-field"><span className="admin-field-label">Imagen de portada</span><div className="admin-image-picker">{imageFile ? <img src={previewUrl} alt="Vista previa" /> : content.image_path ? <img src={getProductImageUrl(String(content.image_path))} alt="Imagen actual" /> : <div className="admin-image-picker__placeholder"><ImagePlus size={22} /><span>Sin imagen propia</span></div>}<div><label className="admin-button admin-button--quiet"><ImagePlus size={16} /> Seleccionar imagen<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => { const file = event.target.files?.[0]; if (!file) return; if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) { setImageError('Usa JPG, PNG o WebP de máximo 5 MB.'); return } setImageError(''); setImageFile(file) }} /></label><small>JPG, PNG o WebP · máximo 5 MB</small></div></div></div>}
          {(section.section_type === 'principles' || section.section_type === 'information' || section.section_type === 'knowledge' || section.section_type === 'how_to' || section.section_type === 'faq' || section.section_type === 'highlights') && <div className="admin-editor__wide page-builder-items"><div className="page-builder-items__heading"><span>{section.section_type === 'faq' ? 'Preguntas y respuestas' : 'Elementos de la sección'}</span><button type="button" className="admin-button admin-button--quiet" onClick={addItem}><Plus size={15} /> Agregar elemento</button></div>{items.map((item, index) => <div className="page-builder-item" key={index}><div className="page-builder-item__heading"><strong>Elemento {index + 1}</strong><button className="admin-icon-button" type="button" onClick={() => removeItem(index)} aria-label={`Quitar elemento ${index + 1}`}><X size={15} /></button></div>{itemFields(section.section_type).map((field) => <label key={field.key}>{field.label}{field.multiline ? <textarea rows={2} value={item[field.key] ?? ''} onChange={(event) => editItem(index, field.key, event.target.value)} /> : <input value={item[field.key] ?? ''} onChange={(event) => editItem(index, field.key, event.target.value)} />}</label>)}</div>)}</div>}
          {section.section_type === 'about' && <label className="admin-editor__wide">Valores (uno por línea)<textarea rows={3} value={values.join('\n')} onChange={(event) => setValue('values', event.target.value.split('\n').filter(Boolean))} /></label>}
        </div>{imageError && <p className="admin-form-error"><AlertCircle size={16} /> {imageError}</p>}<footer className="admin-editor__footer"><button className="admin-button admin-button--quiet" type="button" onClick={onClose} disabled={saving}>Cancelar</button><button className="admin-button admin-button--primary" type="submit" disabled={saving}>{saving ? <LoaderCircle className="admin-spin" size={16} /> : <Save size={16} />} Guardar sección</button></footer></form></section></div>
}

export default HomePageBuilder
