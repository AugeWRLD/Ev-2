import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { obtenerMisMuros } from '../services/mural'
import {
  suscribirseMensajes,
  suscribirseMensajesMuro,
} from '../services/stream'
import { obtenerPublicacionPorId } from '../services/publicacion'

const MAX_NOTIFICACIONES = 40

function claveAlmacenamiento(usuarioId) {
  return `notifications:${usuarioId}`
}

function leerNotificaciones(usuarioId) {
  try {
    const guardadas = JSON.parse(
      localStorage.getItem(claveAlmacenamiento(usuarioId)),
    )
    return Array.isArray(guardadas) ? guardadas : []
  } catch {
    return []
  }
}

function nombreAutor(autor) {
  return [autor?.name, autor?.lastName].filter(Boolean).join(' ') || 'Alguien'
}

function CampanaNotificaciones({ usuario, alExpirarSesion }) {
  const [notificaciones, setNotificaciones] = useState(() =>
    leerNotificaciones(usuario.id),
  )
  const [abierta, setAbierta] = useState(false)
  const [error, setError] = useState('')
  const [cargandoMuros, setCargandoMuros] = useState(true)
  const contenedorRef = useRef(null)
  const notificacionesRef = useRef(notificaciones)
  const secuenciaReaccionesRef = useRef(0)
  const noLeidas = notificaciones.filter((notificacion) => !notificacion.leida).length

  const guardarNotificaciones = useCallback((lista) => {
    try {
      localStorage.setItem(
        claveAlmacenamiento(usuario.id),
        JSON.stringify(lista),
      )
    } catch {
      setError('No se pudieron guardar las notificaciones en este dispositivo.')
    }
  }, [usuario.id])

  useEffect(() => {
    let vigente = true
    const desuscribir = []

    function agregarNotificacion(notificacion) {
      const actual = notificacionesRef.current
      if (actual.some((existente) => existente.id === notificacion.id)) return

      const actualizadas = [notificacion, ...actual].slice(
        0,
        MAX_NOTIFICACIONES,
      )
      notificacionesRef.current = actualizadas
      guardarNotificaciones(actualizadas)
      setNotificaciones(actualizadas)
    }

    async function obtenerPostPropio(postId) {
      try {
        const post = await obtenerPublicacionPorId(postId)
        return vigente && post?.author?.id === usuario.id ? post : null
      } catch (e) {
        if (!vigente) return null
        if (e.status === 401) {
          alExpirarSesion?.()
          return null
        }
        setError(e.message)
        return null
      }
    }

    function recibirPublicacion(mensaje, muro) {
      if (mensaje.type === 'post:new' && mensaje.post?.id) {
        if (mensaje.post.author?.id === usuario.id) return

        agregarNotificacion({
          id: mensaje.post.id,
          tipo: 'publicacion',
          muroId: muro?.id || null,
          muroNombre: muro?.name || 'tu mural',
          autor: nombreAutor(mensaje.post.author),
          titulo:
            mensaje.post.title ||
            mensaje.post.content?.trim().slice(0, 100) ||
            'Nueva publicación',
          creadaEn: mensaje.post.createdAt || new Date().toISOString(),
          leida: false,
        })
        return
      }

      if (
        mensaje.type === 'comment:new' &&
        mensaje.postId &&
        mensaje.comment?.id &&
        mensaje.comment.author?.id !== usuario.id
      ) {
        void (async () => {
          const post = await obtenerPostPropio(mensaje.postId)
          if (!post) return

          agregarNotificacion({
            id: `comment:${mensaje.comment.id}`,
            tipo: 'comentario',
            postId: mensaje.postId,
            muroId: muro?.id || null,
            muroNombre: muro?.name || 'tu mural',
            autor: nombreAutor(mensaje.comment.author),
            titulo:
              mensaje.comment.content?.trim().slice(0, 100) ||
              'Nuevo comentario',
            creadaEn: mensaje.comment.createdAt || new Date().toISOString(),
            leida: false,
          })
        })()
        return
      }

      if (mensaje.type === 'reaction:changed' && mensaje.postId) {
        void (async () => {
          const post = await obtenerPostPropio(mensaje.postId)
          if (!post) return

          secuenciaReaccionesRef.current += 1
          agregarNotificacion({
            id: `reaction:${mensaje.postId}:${Date.now()}:${secuenciaReaccionesRef.current}`,
            tipo: 'reaccion',
            postId: mensaje.postId,
            muroId: muro?.id || null,
            muroNombre: muro?.name || 'tu mural',
            titulo:
              post.title ||
              post.content?.trim().slice(0, 100) ||
              'Tu publicación',
            creadaEn: new Date().toISOString(),
            leida: false,
          })
        })()
      }
    }

    async function suscribirMuros() {
      try {
        const { owned = [], joined = [] } = await obtenerMisMuros()
        if (!vigente) return

        const muros = [...owned, ...joined]
        const murosUnicos = [...new Map(muros.map((muro) => [muro.id, muro])).values()]

        for (const muro of murosUnicos) {
          if (muro.id) {
            desuscribir.push(
              suscribirseMensajesMuro(muro.id, (mensaje) =>
                recibirPublicacion(mensaje, muro),
              ),
            )
          }
        }
      } catch (e) {
        if (!vigente) return
        if (e.status === 401) {
          alExpirarSesion?.()
          return
        }
        setError(e.message)
      } finally {
        if (vigente) setCargandoMuros(false)
      }
    }

    desuscribir.push(
      suscribirseMensajes((mensaje) => recibirPublicacion(mensaje, null)),
    )
    suscribirMuros()

    return () => {
      vigente = false
      desuscribir.forEach((quitar) => quitar())
    }
  }, [alExpirarSesion, guardarNotificaciones, usuario.id])

  useEffect(() => {
    if (!abierta) return

    function cerrarAlHacerClickFuera(evento) {
      if (!contenedorRef.current?.contains(evento.target)) {
        setAbierta(false)
      }
    }

    function cerrarConEscape(evento) {
      if (evento.key === 'Escape') setAbierta(false)
    }

    document.addEventListener('pointerdown', cerrarAlHacerClickFuera)
    document.addEventListener('keydown', cerrarConEscape)
    return () => {
      document.removeEventListener('pointerdown', cerrarAlHacerClickFuera)
      document.removeEventListener('keydown', cerrarConEscape)
    }
  }, [abierta])

  function alternarPanel() {
    const proximaApertura = !abierta
    setAbierta(proximaApertura)
    if (proximaApertura && noLeidas > 0) {
      const leidas = notificacionesRef.current.map((notificacion) => ({
        ...notificacion,
        leida: true,
      }))
      notificacionesRef.current = leidas
      guardarNotificaciones(leidas)
      setNotificaciones(leidas)
    }
  }

  return (
    <div ref={contenedorRef} className="relative shrink-0">
      <button
        type="button"
        aria-label={
          noLeidas
            ? `Notificaciones, ${noLeidas} sin leer`
            : 'Notificaciones'
        }
        aria-expanded={abierta}
        aria-haspopup="dialog"
        onClick={alternarPanel}
        className="relative flex h-10 w-10 items-center justify-center rounded-full text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-cft-carbon focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cft-naranja"
      >
        <svg
          className="h-5 w-5"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.8}
          stroke="currentColor"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75V9a6 6 0 0 0-12 0v.75a8.967 8.967 0 0 1-2.31 6.022 23.848 23.848 0 0 0 5.453 1.31m5.714 0a24.255 24.255 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0"
          />
        </svg>
        {noLeidas > 0 && (
          <span className="absolute top-0 right-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-cft-coral px-1 text-[10px] font-bold text-white">
            {noLeidas > 9 ? '9+' : noLeidas}
          </span>
        )}
      </button>

      {abierta && (
        <section
          role="dialog"
          aria-label="Notificaciones"
          className="absolute top-full right-0 z-30 mt-2 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-xl shadow-neutral-900/10"
        >
          <header className="border-b border-neutral-100 px-4 py-3">
            <h2 className="font-semibold text-cft-carbon">Notificaciones</h2>
          </header>
          {error && (
            <p role="alert" className="border-b border-neutral-100 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          )}
          {notificaciones.length > 0 ? (
            <ul className="max-h-80 divide-y divide-neutral-100 overflow-y-auto">
              {notificaciones.map((notificacion) => (
                <li key={notificacion.id}>
                  <Link
                    to={
                      notificacion.muroId
                        ? `/mi-mural/${notificacion.muroId}`
                        : '/'
                    }
                      onClick={() => setAbierta(false)}
                      className="block px-4 py-3 transition-colors hover:bg-neutral-50"
                  >
                    {notificacion.tipo === 'publicacion' ? (
                      <p className="text-sm text-cft-carbon">
                        <span className="font-semibold">{notificacion.autor}</span>
                        {notificacion.muroId
                          ? ` publicó en ${notificacion.muroNombre}`
                          : ' publicó en el Mural CFT'}
                      </p>
                    ) : notificacion.tipo === 'comentario' ? (
                      <p className="text-sm text-cft-carbon">
                        <span className="font-semibold">{notificacion.autor}</span>
                        {' comentó en tu publicación'}
                      </p>
                    ) : (
                      <p className="text-sm text-cft-carbon">
                        Hubo un cambio en las reacciones de tu publicación
                      </p>
                    )}
                    <p className="mt-1 truncate text-sm text-neutral-600">
                      {notificacion.titulo}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-4 py-5 text-sm text-neutral-500">
              {cargandoMuros
                ? 'Conectando con tus murales…'
                : 'Todavía no tienes notificaciones.'}
            </p>
          )}
          <p className="border-t border-neutral-100 px-4 py-3 text-xs text-neutral-500">
            Los avisos de reacciones se basan en cambios del conteo y pueden
            incluir cuando alguien quita una reacción. Los avisos de nuevos
            seguidores requieren soporte del servidor.
          </p>
        </section>
      )}
    </div>
  )
}

export default CampanaNotificaciones
