import { apiFetch } from './api'

const JSON_HEADER = { 'Content-Type': 'application/json' }

// GET /walls/mine → { owned, joined }: muros creados por mí
// (incluye los ocultos) y muros a los que me uní con código
export async function obtenerMisMuros() {
  return apiFetch('/walls/mine', {}, 'No se pudieron obtener tus muros')
}

// POST /walls → crea un muro y devuelve el objeto wall
// (incluye el inviteCode generado para compartir)
export async function crearMuro(nombre) {
  const datos = await apiFetch(
    '/walls',
    {
      method: 'POST',
      headers: JSON_HEADER,
      body: JSON.stringify({ name: nombre }),
    },
    'No se pudo crear el muro',
  )
  return datos.wall
}

// POST /walls/join → une al usuario al muro con ese código de invitación.
// el código no distingue mayúsculas. devuelve el objeto wall.
// errores: 404 código inválido, 409 ya eres miembro
export async function unirseAMuro(codigo) {
  const datos = await apiFetch(
    '/walls/join',
    {
      method: 'POST',
      headers: JSON_HEADER,
      body: JSON.stringify({ code: codigo }),
    },
    'No se pudo unir al muro',
  )
  return datos.wall
}

// GET /walls/:id → detalle del muro con members completos.
// errores: 403 si no eres miembro, 404 si no existe
export async function obtenerMuro(muroId) {
  const datos = await apiFetch(
    `/walls/${muroId}`,
    {},
    'No se pudo obtener el muro',
  )
  return datos.wall
}

// GET /walls/:id/posts?limit=10&cursor=... → posts de UN muro.
// mismo patrón de paginación del feed global: nextCursor null = no hay más
export async function obtenerPostsMuro(muroId, cursor) {
  let ruta = `/walls/${muroId}/posts?limit=10`
  if (cursor) ruta += `&cursor=${cursor}`

  return apiFetch(
    ruta,
    {},
    'No se pudieron obtener las publicaciones del muro',
  )
}

// POST /walls/:id/hide → oculta el muro (solo el dueño).
// devuelve el wall actualizado con hidden: true
export async function ocultarMuro(muroId) {
  const datos = await apiFetch(
    `/walls/${muroId}/hide`,
    { method: 'POST' },
    'No se pudo ocultar el muro',
  )
  return datos.wall
}

// POST /walls/:id/unhide → vuelve visible el muro (solo el dueño).
// devuelve el wall actualizado con hidden: false
export async function mostrarMuro(muroId) {
  const datos = await apiFetch(
    `/walls/${muroId}/unhide`,
    { method: 'POST' },
    'No se pudo mostrar el muro',
  )
  return datos.wall
}

// POST /walls/:id/leave → salgo del muro (miembros que no son dueño).
// devuelve el wall; tras salir el usuario pierde acceso
export async function salirDeMuro(muroId) {
  const datos = await apiFetch(
    `/walls/${muroId}/leave`,
    { method: 'POST' },
    'No se pudo salir del muro',
  )
  return datos.wall
}

// DELETE /walls/:id/members/:userId → el dueño quita a un miembro.
// devuelve el wall actualizado con la lista de members nueva
export async function quitarMiembro(muroId, usuarioId) {
  const datos = await apiFetch(
    `/walls/${muroId}/members/${usuarioId}`,
    { method: 'DELETE' },
    'No se pudo quitar al miembro',
  )
  return datos.wall
}
