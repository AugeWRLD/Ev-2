import { apiFetch } from './api'

// GET /posts?limit=10&cursor=... → devuelve { posts, nextCursor }
// cursor = id del último post cargado; sin cursor trae la primera página
export async function obtenerPublicaciones(cursor) {
  let ruta = '/posts?limit=10'
  if (cursor) ruta += `&cursor=${cursor}`

  return apiFetch(ruta, {}, 'No se pudieron obtener las publicaciones')
}

// GET /posts/:id → detalle del post, incluyendo su autor
export async function obtenerPublicacionPorId(postId) {
  const datos = await apiFetch(
    `/posts/${postId}`,
    {},
    'No se pudo obtener la publicación',
  )
  return datos.post
}

// GET /posts/mine?limit=10&cursor=... → los posts PÚBLICOS que escribí
// (wall siempre null; los de muros privados no vienen aquí).
// cada post trae todos sus comentarios y reactionsDetail (quién
// reaccionó), así que no hace falta pedir nada más. requiere token.
export async function obtenerMisPublicaciones(cursor) {
  let ruta = '/posts/mine?limit=10'
  if (cursor) ruta += `&cursor=${cursor}`

  return apiFetch(ruta, {}, 'No se pudieron obtener tus publicaciones')
}

// POST /posts → crea una publicación y devuelve el post creado
export async function crearPublicacion(publicacion) {
  if (!localStorage.getItem('token')) {
    throw new Error('Debes iniciar sesión para crear una publicación')
  }

  const datos = await apiFetch(
    '/posts',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(publicacion),
    },
    'No se pudo crear la publicación',
  )

  return datos.post
}

// DELETE /posts/:id → elimina una publicación propia (solo dentro de
// la ventana de 5 minutos; el backend responde 403 si ya pasó o si
// no soy el autor). éxito → 204 sin contenido
export async function eliminarPublicacion(postId) {
  await apiFetch(
    `/posts/${postId}`,
    { method: 'DELETE' },
    'No se pudo eliminar la publicación',
  )
}
