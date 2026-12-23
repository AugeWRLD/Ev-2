import { apiFetch } from './api'

const JSON_HEADER = { 'Content-Type': 'application/json' }

// GET /walls/:muroId/topics → { topics }: temas del muro con sus ítems
// ya anidados, del más reciente al más antiguo
export async function obtenerTemas(muroId) {
  const datos = await apiFetch(
    `/walls/${muroId}/topics`,
    {},
    'No se pudieron obtener los temas',
  )
  return datos.topics
}

// POST /walls/:muroId/topics → crea un tema (solo el dueño).
// datos: { title, kind: 'normal'|'timer', closesAt? (ISO UTC) }
export async function crearTema(muroId, datos) {
  const respuesta = await apiFetch(
    `/walls/${muroId}/topics`,
    {
      method: 'POST',
      headers: JSON_HEADER,
      body: JSON.stringify(datos),
    },
    'No se pudo crear el tema',
  )
  return respuesta.topic ?? respuesta
}

// PATCH /walls/:muroId/topics/:temaId → edita título, tipo o cierre
// (solo el dueño). cambios: { title?, kind?, closesAt? }
export async function editarTema(muroId, temaId, cambios) {
  const respuesta = await apiFetch(
    `/walls/${muroId}/topics/${temaId}`,
    {
      method: 'PATCH',
      headers: JSON_HEADER,
      body: JSON.stringify(cambios),
    },
    'No se pudo editar el tema',
  )
  return respuesta.topic ?? respuesta
}

// DELETE /walls/:muroId/topics/:temaId → elimina el tema y sus ítems
// (solo el dueño)
export async function eliminarTema(muroId, temaId) {
  return apiFetch(
    `/walls/${muroId}/topics/${temaId}`,
    { method: 'DELETE' },
    'No se pudo eliminar el tema',
  )
}

// POST /walls/:muroId/manage → el dueño abre la ventana de gestión de
// 15 minutos para que los miembros editen sus propios ítems.
// devuelve { memberEditUntil }. si ya está activa responde 409 con
// memberEditUntil en el cuerpo (disponible en error.datos)
export async function activarGestion(muroId) {
  return apiFetch(
    `/walls/${muroId}/manage`,
    { method: 'POST' },
    'No se pudo activar la gestión',
  )
}

// POST .../topics/:temaId/items/links → agrega un ítem de tipo enlace
export async function agregarEnlace(muroId, temaId, { name, url }) {
  const datos = await apiFetch(
    `/walls/${muroId}/topics/${temaId}/items/links`,
    {
      method: 'POST',
      headers: JSON_HEADER,
      body: JSON.stringify({ name, url }),
    },
    'No se pudo agregar el enlace',
  )
  return datos.item ?? datos
}

// GET .../items/quota → cuota de subidas del usuario en el tema:
// { used, limit, remaining, resetsAt, wallFiles, wallBytes }
export async function obtenerCuota(muroId, temaId) {
  return apiFetch(
    `/walls/${muroId}/topics/${temaId}/items/quota`,
    {},
    'No se pudo obtener la cuota de subidas',
  )
}

// GET .../items?limit&cursor → { items, nextCursor }. paginado
// (limit máx 200); útil para refrescar un tema puntual o si crece mucho
export async function obtenerItems(muroId, temaId, { limite = 200, cursor } = {}) {
  let ruta = `/walls/${muroId}/topics/${temaId}/items?limit=${limite}`
  if (cursor) ruta += `&cursor=${encodeURIComponent(cursor)}`
  return apiFetch(ruta, {}, 'No se pudieron obtener los ítems')
}

// POST .../items/presign → URL firmada para subir el archivo directo a R2.
// devuelve { url, key, expiresIn, reservationId }. errores: 413 excede
// el límite, 415 tipo no permitido, 423 tema cerrado, 429 cuota
// (body: reason/resetsAt + header Retry-After)
export async function presignItem(muroId, temaId, { filename, contentType, size }) {
  return apiFetch(
    `/walls/${muroId}/topics/${temaId}/items/presign`,
    {
      method: 'POST',
      headers: JSON_HEADER,
      body: JSON.stringify({ filename, contentType, size }),
    },
    'No se pudo preparar la subida',
  )
}

// POST .../items/confirm → confirma la subida ya hecha a R2 y crea el
// ítem. devuelve { item }
export async function confirmarItem(muroId, temaId, { key, name }) {
  const datos = await apiFetch(
    `/walls/${muroId}/topics/${temaId}/items/confirm`,
    {
      method: 'POST',
      headers: JSON_HEADER,
      body: JSON.stringify({ key, name }),
    },
    'No se pudo confirmar el archivo',
  )
  return datos.item ?? datos
}

// PATCH .../items/:itemId { name } → renombra un ítem.
// dueño: siempre. miembro: solo ítems propios y con la ventana activa
export async function renombrarItem(muroId, temaId, itemId, name) {
  const datos = await apiFetch(
    `/walls/${muroId}/topics/${temaId}/items/${itemId}`,
    {
      method: 'PATCH',
      headers: JSON_HEADER,
      body: JSON.stringify({ name }),
    },
    'No se pudo renombrar el ítem',
  )
  return datos.item ?? datos
}

// DELETE .../items/:itemId → mismas reglas que renombrar
export async function eliminarItem(muroId, temaId, itemId) {
  return apiFetch(
    `/walls/${muroId}/topics/${temaId}/items/${itemId}`,
    { method: 'DELETE' },
    'No se pudo eliminar el ítem',
  )
}

// GET .../items/:itemId/url → URL prefirmada de descarga (el backend
// fuerza attachment). devuelve { url, expiresIn? }
export async function obtenerUrlItem(muroId, temaId, itemId) {
  return apiFetch(
    `/walls/${muroId}/topics/${temaId}/items/${itemId}/url`,
    {},
    'No se pudo obtener la URL del archivo',
  )
}

// sube el archivo directo a la URL firmada de R2 con un PUT.
// usa XMLHttpRequest para tener progreso real (upload.onprogress) y
// cancelación (xhr.abort()). devuelve { promesa, cancelar }
export function subirArchivoFirmado(url, archivo, contentType, alProgreso) {
  const xhr = new XMLHttpRequest()

  const promesa = new Promise((resolver, rechazar) => {
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && e.total > 0) {
        alProgreso?.(e.loaded / e.total)
      }
    }
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) resolver()
      else rechazar(new Error('La subida fue rechazada por el almacenamiento'))
    }
    xhr.onerror = () => rechazar(new Error('Error de red al subir el archivo'))
    xhr.onabort = () => {
      const error = new Error('Subida cancelada')
      error.cancelada = true
      rechazar(error)
    }
  })

  xhr.open('PUT', url)
  // el Content-Type debe ser el mismo declarado al pedir la firma
  xhr.setRequestHeader('Content-Type', contentType)
  xhr.send(archivo)

  return { promesa, cancelar: () => xhr.abort() }
}
