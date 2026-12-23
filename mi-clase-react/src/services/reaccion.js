import { apiFetch } from './api'

// GET /posts/:postId/reactions → devuelve { counts, reactions } de un post
// reactions trae el detalle: sirve para saber si el usuario ya reaccionó
export async function obtenerReacciones(postId) {
  return apiFetch(
    `/posts/${postId}/reactions`,
    {},
    'No se pudieron obtener las reacciones',
  )
}

// POST /posts/:postId/reactions → crea una reacción y devuelve { reaction, counts }
// el usuario se toma del token, solo se envía el type
export async function crearReaccion(postId, tipo) {
  return apiFetch(
    `/posts/${postId}/reactions`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: tipo }),
    },
    'No se pudo reaccionar',
  )
}

// DELETE /reactions/:id → quita una reacción (204 = sin contenido, sin json)
export async function quitarReaccion(reaccionId) {
  return apiFetch(
    `/reactions/${reaccionId}`,
    { method: 'DELETE' },
    'No se pudo quitar la reacción',
  )
}

// GET /comments/:commentId/reactions → devuelve { counts, reactions } de un
// comentario. el detalle sirve para saber si el usuario ya reaccionó a él.
// va con token porque los comentarios de muros privados dan 401 sin él
export async function obtenerReaccionesComentario(comentarioId) {
  return apiFetch(
    `/comments/${comentarioId}/reactions`,
    {},
    'No se pudieron obtener las reacciones del comentario',
  )
}

// POST /comments/:commentId/reactions → crea una reacción a un comentario y
// devuelve { reaction, counts }. se envía el token y el userId: el token
// autentica la petición y el userId atribuye la reacción al usuario
export async function crearReaccionComentario(comentarioId, tipo, userId) {
  return apiFetch(
    `/comments/${comentarioId}/reactions`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: tipo, userId }),
    },
    'No se pudo reaccionar al comentario',
  )
}

// DELETE /comment-reactions/:id → quita una reacción a comentario
// (204 = sin contenido, sin json)
export async function quitarReaccionComentario(reaccionId) {
  return apiFetch(
    `/comment-reactions/${reaccionId}`,
    { method: 'DELETE' },
    'No se pudo quitar la reacción',
  )
}
