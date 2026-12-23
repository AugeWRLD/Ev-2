import { apiFetch } from './api'

// GET /posts/:postId/comments?limit=3&cursor=... → devuelve { comments, nextCursor }
// cursor = id del último comentario cargado; sin cursor trae la primera página.
// va con token porque los posts de muros privados dan 401 sin él
export async function obtenerComentarios(postId, cursor) {
  let ruta = `/posts/${postId}/comments?limit=3`
  if (cursor) ruta += `&cursor=${cursor}`

  return apiFetch(ruta, {}, 'No se pudieron obtener los comentarios')
}

// POST /posts/:postId/comments → crea un comentario en una publicación
export async function crearComentario(postId, comentario) {
  const { content, userId } = comentario

  if (typeof content !== 'string' || content.length < 1 || content.length > 500) {
    throw new Error('El comentario debe tener entre 1 y 500 caracteres')
  }

  const datos = await apiFetch(
    `/posts/${postId}/comments`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content, userId }),
    },
    'No se pudo crear el comentario',
  )

  return datos.comment
}

// DELETE /comments/:id → elimina un comentario propio (solo dentro de
// la ventana de 5 minutos; el backend responde 403 si ya pasó o si
// no soy el autor). éxito → 204 sin contenido
export async function eliminarComentario(comentarioId) {
  await apiFetch(
    `/comments/${comentarioId}`,
    { method: 'DELETE' },
    'No se pudo eliminar el comentario',
  )
}

// PUT /comments/:id → edita el contenido de un comentario propio.
// a diferencia de eliminar, NO tiene límite de tiempo
export async function editarComentario(comentarioId, content) {
  const datos = await apiFetch(
    `/comments/${comentarioId}`,
    {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content }),
    },
    'No se pudo editar el comentario',
  )
  return datos.comment
}
