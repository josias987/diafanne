export const PRODUCT_IMAGE_BUCKET = 'diafanee-products'

export type ProductRecord = {
  id: string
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
  created_at: string
  updated_at: string
}

export function getProductImageUrl(path: string | null | undefined): string {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined
  if (path?.startsWith('http://') || path?.startsWith('https://')) return path
  // Local assets are served from the Vite base path on project Pages sites.
  if (path?.startsWith('/')) return `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`
  if (!path || !supabaseUrl) return `${import.meta.env.BASE_URL}images/productos-diafanee.png`
  const encodedPath = path.split('/').map(encodeURIComponent).join('/')
  return `${supabaseUrl.replace(/\/$/, '')}/storage/v1/object/public/${PRODUCT_IMAGE_BUCKET}/${encodedPath}`
}
