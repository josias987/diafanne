import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import type { Session } from '@supabase/supabase-js'
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  ImagePlus,
  LoaderCircle,
  LogOut,
  PackageOpen,
  PanelsTopLeft,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react'
import { getProductImageUrl, PRODUCT_IMAGE_BUCKET, type ProductRecord } from '../lib/products'
import { supabase } from '../lib/supabase'
import HomePageBuilder from './HomePageBuilder'
import './Admin.css'

type ProductValues = {
  name: string
  slug: string
  category: string
  summary: string
  description: string
  ingredients: string
  instructions: string
  precautions: string
  image_path: string | null
  is_published: boolean
  display_order: number
}

type ProductFilter = 'all' | 'published' | 'drafts'

const emptyProduct: ProductValues = {
  name: '',
  slug: '',
  category: '',
  summary: '',
  description: '',
  ingredients: '',
  instructions: '',
  precautions: '',
  image_path: null,
  is_published: false,
  display_order: 0,
}

function makeSlug(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function AdminApp() {
  const [session, setSession] = useState<Session | null>(null)
  const [authReady, setAuthReady] = useState(false)
  const [adminState, setAdminState] = useState<'checking' | 'admin' | 'denied'>('checking')
  const [products, setProducts] = useState<ProductRecord[]>([])
  const [productsLoading, setProductsLoading] = useState(false)
  const [filter, setFilter] = useState<ProductFilter>('all')
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState<ProductRecord | null | undefined>(undefined)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [activeTab, setActiveTab] = useState<'products' | 'homepage'>('products')

  useEffect(() => {
    if (!supabase) {
      setAuthReady(true)
      return
    }

    let active = true
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return
      setSession(nextSession)
      setAuthReady(true)
      setError('')
    })

    void supabase.auth.getSession().then(({ data, error: sessionError }) => {
      if (!active) return
      if (sessionError) setError('No pudimos recuperar la sesión. Vuelve a iniciar sesión.')
      setSession(data.session)
      setAuthReady(true)
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (!supabase || !session?.user.id) {
      setAdminState('checking')
      return
    }

    let active = true
    setAdminState('checking')
    void supabase
      .from('site_admins')
      .select('user_id')
      .eq('user_id', session.user.id)
      .maybeSingle()
      .then(({ data, error: roleError }) => {
        if (!active) return
        if (roleError) {
          setError('No se pudo comprobar el acceso. Revisa que la migración del CMS ya esté aplicada.')
          setAdminState('denied')
          return
        }
        setAdminState(data ? 'admin' : 'denied')
      })

    return () => { active = false }
  }, [session?.user.id])

  const loadProducts = useCallback(async () => {
    if (!supabase) return
    setProductsLoading(true)
    setError('')
    const { data, error: queryError } = await supabase
      .from('products')
      .select('*')
      .order('display_order', { ascending: true })
      .order('name', { ascending: true })
    setProductsLoading(false)

    if (queryError) {
      setError('No se pudieron cargar los productos. Confirma que aplicaste la migración del CMS.')
      return
    }

    setProducts((data ?? []) as ProductRecord[])
  }, [])

  useEffect(() => {
    if (adminState === 'admin') void loadProducts()
  }, [adminState, loadProducts])

  const filteredProducts = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase('es')
    return products.filter((product) => {
      const matchesFilter = filter === 'all' || (filter === 'published' ? product.is_published : !product.is_published)
      const matchesSearch = !normalizedSearch
        || product.name.toLocaleLowerCase('es').includes(normalizedSearch)
        || product.category.toLocaleLowerCase('es').includes(normalizedSearch)
      return matchesFilter && matchesSearch
    })
  }, [filter, products, search])

  const signOut = async () => {
    if (!supabase) return
    await supabase.auth.signOut()
    setProducts([])
    setMessage('')
  }

  const togglePublish = async (product: ProductRecord) => {
    if (!supabase) return
    setError('')
    setMessage('')
    if (!product.is_published && !product.image_path) {
      setError(`Agrega una foto a “${product.name}” antes de publicarlo.`)
      return
    }

    const { error: updateError } = await supabase
      .from('products')
      .update({ is_published: !product.is_published })
      .eq('id', product.id)

    if (updateError) {
      setError('No se pudo cambiar la publicación. Revisa los campos requeridos e inténtalo de nuevo.')
      return
    }

    setMessage(product.is_published ? 'Producto ocultado del sitio.' : 'Producto publicado en el sitio.')
    await loadProducts()
  }

  const saveProduct = async (values: ProductValues, file: File | null, existing: ProductRecord | null) => {
    if (!supabase) throw new Error('Falta configurar la conexión con Supabase.')
    setSaving(true)
    setError('')
    setMessage('')

    let nextImagePath = values.image_path
    let newlyUploadedPath: string | null = null

    try {
      if (file) {
        const extension = file.type === 'image/jpeg' ? 'jpg' : file.type.split('/')[1]
        const path = `products/${crypto.randomUUID()}.${extension}`
        const { data: upload, error: uploadError } = await supabase.storage
          .from(PRODUCT_IMAGE_BUCKET)
          .upload(path, file, { cacheControl: '3600', contentType: file.type, upsert: false })
        if (uploadError) throw new Error('No se pudo subir la foto. Revisa el acceso al almacenamiento e inténtalo otra vez.')
        nextImagePath = upload.path
        newlyUploadedPath = upload.path
      }

      if (values.is_published && !nextImagePath) {
        throw new Error('Agrega una foto antes de publicar el producto.')
      }

      const payload = {
        name: values.name.trim(),
        slug: makeSlug(values.slug || values.name),
        category: values.category.trim(),
        summary: values.summary.trim(),
        description: values.description.trim(),
        ingredients: values.ingredients.trim(),
        instructions: values.instructions.trim(),
        precautions: values.precautions.trim(),
        image_path: nextImagePath,
        is_published: values.is_published,
        display_order: values.display_order,
      }

      const result = existing
        ? await supabase.from('products').update(payload).eq('id', existing.id)
        : await supabase.from('products').insert(payload)

      if (result.error) throw new Error('No se pudo guardar el producto. Verifica que el nombre, categoría y enlace sean válidos.')

      if (existing?.image_path && nextImagePath && existing.image_path !== nextImagePath) {
        await supabase.storage.from(PRODUCT_IMAGE_BUCKET).remove([existing.image_path])
      }

      setEditing(undefined)
      setMessage(existing ? 'Cambios guardados.' : values.is_published ? 'Producto creado y publicado.' : 'Borrador guardado.')
      await loadProducts()
    } catch (saveError) {
      if (newlyUploadedPath) await supabase.storage.from(PRODUCT_IMAGE_BUCKET).remove([newlyUploadedPath])
      throw saveError
    } finally {
      setSaving(false)
    }
  }

  if (!supabase) {
    return <AdminNotice title="Configura Supabase" message="Completa VITE_SUPABASE_URL y VITE_SUPABASE_PUBLISHABLE_KEY en .env.local para habilitar el panel." />
  }

  if (!authReady || (session && adminState === 'checking')) {
    return <AdminLoading />
  }

  if (!session) {
    return <AdminLogin onSignedIn={setSession} />
  }

  if (adminState !== 'admin') {
    return <AdminAccessDenied email={session.user.email ?? ''} error={error} onSignOut={signOut} />
  }

  return (
    <div className="admin-app">
      <header className="admin-header">
        <a className="admin-brand" href="/" aria-label="Diafanee, volver al sitio">
          <span className="admin-brand__mark">D</span>
          <span><strong>DIAFANEE</strong><small>ADMINISTRACIÓN</small></span>
        </a>
        <div className="admin-header__account">
          <span>{session.user.email}</span>
          <button className="admin-button admin-button--quiet" type="button" onClick={signOut}><LogOut size={16} /> Cerrar sesión</button>
        </div>
      </header>

      <main className="admin-main">
        <div className="admin-title-row">
          <div>
            <p className="admin-eyebrow"><ShieldCheck size={15} /> PANEL PRIVADO</p>
            <h1>{activeTab === 'products' ? 'Catálogo de productos' : 'Contenido de la página'}</h1>
            <p className="admin-subtitle">{activeTab === 'products' ? 'Crea productos, completa sus fichas y decide cuáles se muestran en la página.' : 'Edita cada sección de inicio, ordena la página y ajusta la información general.'}</p>
          </div>
          {activeTab === 'products' && <button className="admin-button admin-button--primary" type="button" onClick={() => { setError(''); setEditing(null) }}><Plus size={18} /> Nuevo producto</button>}
        </div>

        <div className="admin-tabs" role="tablist" aria-label="Administración del sitio">
          <button type="button" role="tab" aria-selected={activeTab === 'products'} className={activeTab === 'products' ? 'is-active' : ''} onClick={() => setActiveTab('products')}><PackageOpen size={17} /> Productos</button>
          <button type="button" role="tab" aria-selected={activeTab === 'homepage'} className={activeTab === 'homepage' ? 'is-active' : ''} onClick={() => setActiveTab('homepage')}><PanelsTopLeft size={17} /> Página principal</button>
        </div>

        {activeTab === 'products' ? <>
        <div className="admin-stats">
          <div><span>Total de productos</span><strong>{products.length}</strong></div>
          <div><span>Publicados</span><strong>{products.filter((product) => product.is_published).length}</strong></div>
          <div><span>Borradores</span><strong>{products.filter((product) => !product.is_published).length}</strong></div>
        </div>

        {message && <div className="admin-alert admin-alert--success"><CheckCircle2 size={18} /> {message}<button type="button" onClick={() => setMessage('')} aria-label="Cerrar aviso"><X size={16} /></button></div>}
        {error && <div className="admin-alert admin-alert--error"><AlertCircle size={18} /> {error}<button type="button" onClick={() => setError('')} aria-label="Cerrar aviso"><X size={16} /></button></div>}

        <section className="admin-catalog" aria-label="Gestión de productos">
          <div className="admin-catalog__toolbar">
            <div className="admin-filters" role="group" aria-label="Filtrar productos">
              {(['all', 'published', 'drafts'] as const).map((item) => (
                <button key={item} type="button" className={filter === item ? 'is-active' : ''} onClick={() => setFilter(item)}>
                  {item === 'all' ? 'Todos' : item === 'published' ? 'Publicados' : 'Borradores'}
                  <span>{item === 'all' ? products.length : item === 'published' ? products.filter((product) => product.is_published).length : products.filter((product) => !product.is_published).length}</span>
                </button>
              ))}
            </div>
            <label className="admin-search"><Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar producto" aria-label="Buscar producto" /></label>
          </div>

          {productsLoading ? <AdminLoading compact /> : filteredProducts.length === 0 ? (
            <div className="admin-empty"><PackageOpen size={32} strokeWidth={1.4} /><strong>{products.length === 0 ? 'Aún no hay productos' : 'No encontramos resultados'}</strong><p>{products.length === 0 ? 'Agrega el primer producto para preparar el catálogo.' : 'Prueba con otro nombre o categoría.'}</p></div>
          ) : (
            <div className="admin-product-list">
              {filteredProducts.map((product) => (
                <article className="admin-product" key={product.id}>
                  {product.image_path
                    ? <img className="admin-product__image" src={getProductImageUrl(product.image_path)} alt={product.name} />
                    : <div className="admin-product__placeholder"><ImagePlus size={22} /><span>Sin foto</span></div>}
                  <div className="admin-product__details">
                    <div className="admin-product__line"><span className="admin-order">#{String(product.display_order).padStart(2, '0')}</span><span className={product.is_published ? 'admin-status admin-status--live' : 'admin-status'}>{product.is_published ? 'Publicado' : 'Borrador'}</span></div>
                    <h2>{product.name}</h2>
                    <p>{product.category}{product.summary ? ` · ${product.summary}` : ''}</p>
                  </div>
                  <div className="admin-product__actions">
                    <button type="button" className="admin-icon-button" onClick={() => { setError(''); setEditing(product) }} aria-label={`Editar ${product.name}`} title="Editar"><Pencil size={17} /></button>
                    <button type="button" className="admin-button admin-button--quiet" onClick={() => void togglePublish(product)}>{product.is_published ? <><EyeOff size={16} /> Ocultar</> : <><Eye size={16} /> Publicar</>}</button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <p className="admin-footnote"><ShieldCheck size={15} /> Los cambios se guardan en Supabase. Solo los productos publicados aparecen en el sitio.</p>
        </> : <HomePageBuilder />}
      </main>

      {activeTab === 'products' && editing !== undefined && (
        <ProductEditor
          product={editing}
          saving={saving}
          error={error}
          onClose={() => { if (!saving) { setEditing(undefined); setError('') } }}
          onSave={saveProduct}
        />
      )}
    </div>
  )
}

function AdminLogin({ onSignedIn }: { onSignedIn: (session: Session | null) => void }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!supabase) return
    setBusy(true)
    setError('')
    const { data, error: loginError } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    setBusy(false)
    if (loginError || !data.session) {
      setError('No pudimos iniciar sesión. Revisa el correo y la contraseña.')
      return
    }
    onSignedIn(data.session)
  }

  return (
    <main className="admin-login-page">
      <a className="admin-back-link" href="/">← Volver al sitio</a>
      <section className="admin-login-card">
        <a className="admin-brand admin-brand--login" href="/" aria-label="Diafanee">
          <span className="admin-brand__mark">D</span><span><strong>DIAFANEE</strong><small>DERMO SALUD</small></span>
        </a>
        <p className="admin-eyebrow"><ShieldCheck size={15} /> ACCESO PRIVADO</p>
        <h1>Panel de administración</h1>
        <p className="admin-login-card__intro">Ingresa con la cuenta autorizada de Diafanee.</p>
        <form onSubmit={submit}>
          <label>Correo electrónico<input type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} /></label>
          <label>Contraseña<input type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} /></label>
          {error && <p className="admin-form-error"><AlertCircle size={16} /> {error}</p>}
          <button className="admin-button admin-button--primary admin-login-submit" type="submit" disabled={busy}>{busy ? <LoaderCircle className="admin-spin" size={17} /> : null}{busy ? 'Ingresando…' : 'Iniciar sesión'}</button>
        </form>
        <p className="admin-login-card__note">Las cuentas se habilitan desde Supabase. El registro público está desactivado en este panel.</p>
      </section>
    </main>
  )
}

function AdminLoading({ compact = false }: { compact?: boolean }) {
  return <div className={compact ? 'admin-loading admin-loading--compact' : 'admin-loading'}><LoaderCircle className="admin-spin" size={22} />{!compact && <span>Verificando acceso…</span>}</div>
}

function AdminNotice({ title, message }: { title: string; message: string }) {
  return <main className="admin-login-page"><section className="admin-login-card"><div className="admin-notice-icon"><AlertCircle size={22} /></div><h1>{title}</h1><p>{message}</p><a className="admin-button admin-button--quiet" href="/">Volver al sitio</a></section></main>
}

function AdminAccessDenied({ email, error, onSignOut }: { email: string; error: string; onSignOut: () => void }) {
  return (
    <main className="admin-login-page">
      <section className="admin-login-card">
        <div className="admin-notice-icon"><ShieldCheck size={22} /></div>
        <p className="admin-eyebrow">CUENTA SIN PERMISOS</p>
        <h1>Acceso no habilitado</h1>
        <p>{error || `La cuenta ${email} inició sesión, pero todavía no está autorizada para administrar el catálogo.`}</p>
        <p className="admin-login-card__note">Un administrador debe agregar esta cuenta a la lista de administradores en Supabase.</p>
        <button className="admin-button admin-button--quiet" type="button" onClick={onSignOut}><LogOut size={16} /> Cerrar sesión</button>
      </section>
    </main>
  )
}

function ProductEditor({
  product,
  saving,
  error,
  onClose,
  onSave,
}: {
  product: ProductRecord | null
  saving: boolean
  error: string
  onClose: () => void
  onSave: (values: ProductValues, file: File | null, existing: ProductRecord | null) => Promise<void>
}) {
  const [values, setValues] = useState<ProductValues>(product ? {
    name: product.name,
    slug: product.slug,
    category: product.category,
    summary: product.summary,
    description: product.description,
    ingredients: product.ingredients,
    instructions: product.instructions,
    precautions: product.precautions,
    image_path: product.image_path,
    is_published: product.is_published,
    display_order: product.display_order,
  } : { ...emptyProduct })
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imageError, setImageError] = useState('')
  const [slugEdited, setSlugEdited] = useState(Boolean(product))
  const [previewUrl, setPreviewUrl] = useState('')

  useEffect(() => {
    if (!imageFile) {
      setPreviewUrl('')
      return
    }
    const url = URL.createObjectURL(imageFile)
    setPreviewUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [imageFile])

  const setField = <K extends keyof ProductValues>(key: K, value: ProductValues[K]) => {
    setValues((current) => ({ ...current, [key]: value }))
  }

  const handleImage = (file: File | undefined) => {
    setImageError('')
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setImageError('Usa una imagen JPG, PNG o WebP.')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setImageError('La imagen debe pesar 5 MB o menos.')
      return
    }
    setImageFile(file)
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (values.is_published && !values.image_path && !imageFile) {
      setImageError('Agrega una foto antes de publicar el producto.')
      return
    }
    try {
      await onSave(values, imageFile, product)
    } catch (saveError) {
      setImageError(saveError instanceof Error ? saveError.message : 'No se pudo guardar el producto.')
    }
  }

  return (
    <div className="admin-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className="admin-editor" role="dialog" aria-modal="true" aria-labelledby="product-editor-title">
        <header className="admin-editor__header">
          <div><p className="admin-eyebrow">FICHA DE PRODUCTO</p><h2 id="product-editor-title">{product ? 'Editar producto' : 'Nuevo producto'}</h2></div>
          <button className="admin-icon-button" type="button" onClick={onClose} aria-label="Cerrar editor" disabled={saving}><X size={19} /></button>
        </header>
        <form onSubmit={submit} className="admin-editor__form">
          <div className="admin-editor__grid">
            <label>Nombre del producto<input required maxLength={140} value={values.name} onChange={(event) => { const name = event.target.value; setField('name', name); if (!slugEdited) setField('slug', makeSlug(name)) }} placeholder="Ej. Sérum hidratante" /></label>
            <label>Categoría<input required maxLength={100} value={values.category} onChange={(event) => setField('category', event.target.value)} placeholder="Ej. Cuidado facial" /></label>
            <label>Enlace de la ficha<input required pattern="[a-z0-9]+(-[a-z0-9]+)*" value={values.slug} onChange={(event) => { setSlugEdited(true); setField('slug', makeSlug(event.target.value)) }} placeholder="serum-hidratante" /><small>Se forma desde el nombre y se usa en el enlace del producto.</small></label>
            <label>Orden de aparición<input type="number" min={0} step={1} required value={values.display_order} onChange={(event) => setField('display_order', Number(event.target.value))} /><small>Los números menores aparecen primero.</small></label>
            <label className="admin-editor__wide">Resumen corto<textarea maxLength={280} rows={2} value={values.summary} onChange={(event) => setField('summary', event.target.value)} placeholder="Descripción breve para el catálogo" /><small>{values.summary.length}/280 caracteres</small></label>
            <label className="admin-editor__wide">Descripción<textarea rows={4} value={values.description} onChange={(event) => setField('description', event.target.value)} placeholder="Información general del producto, basada en su documentación oficial" /></label>
            <label className="admin-editor__wide">Ingredientes / INCI<textarea rows={3} value={values.ingredients} onChange={(event) => setField('ingredients', event.target.value)} placeholder="Copia los ingredientes tal como aparecen en el etiquetado" /></label>
            <label>Modo de uso<textarea rows={3} value={values.instructions} onChange={(event) => setField('instructions', event.target.value)} placeholder="Indicaciones oficiales de aplicación" /></label>
            <label>Precauciones<textarea rows={3} value={values.precautions} onChange={(event) => setField('precautions', event.target.value)} placeholder="Advertencias y precauciones indicadas" /></label>
            <div className="admin-editor__wide admin-image-field">
              <span className="admin-field-label">Foto del producto</span>
              <div className="admin-image-picker">
                {previewUrl || values.image_path
                  ? <img src={previewUrl || getProductImageUrl(values.image_path)} alt={imageFile ? 'Vista previa de la imagen seleccionada' : 'Vista previa del producto'} />
                  : <div className="admin-image-picker__placeholder"><ImagePlus size={22} /><span>Sin foto</span></div>}
                <div><label className="admin-button admin-button--quiet"><ImagePlus size={16} /> {imageFile || values.image_path ? 'Cambiar foto' : 'Seleccionar foto'}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => handleImage(event.target.files?.[0])} /></label><small>JPG, PNG o WebP · máximo 5 MB</small></div>
              </div>
              {imageError && <p className="admin-form-error"><AlertCircle size={16} /> {imageError}</p>}
            </div>
            <label className="admin-publish-toggle admin-editor__wide">
              <input type="checkbox" checked={values.is_published} onChange={(event) => setField('is_published', event.target.checked)} />
              <span><strong>Publicar en la página</strong><small>Desactivado: se conserva como borrador, solo visible en el panel.</small></span>
            </label>
          </div>
          {error && <p className="admin-form-error"><AlertCircle size={16} /> {error}</p>}
          <footer className="admin-editor__footer">
            <button className="admin-button admin-button--quiet" type="button" onClick={onClose} disabled={saving}>Cancelar</button>
            <button className="admin-button admin-button--primary" type="submit" disabled={saving}>{saving ? <LoaderCircle className="admin-spin" size={17} /> : null}{saving ? 'Guardando…' : values.is_published ? 'Guardar y publicar' : 'Guardar borrador'}</button>
          </footer>
        </form>
      </section>
    </div>
  )
}

export default AdminApp
