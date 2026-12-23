import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import ModalConfirmar from '../components/ModalConfirmar'
import {
  crearMuro,
  mostrarMuro,
  obtenerMisMuros,
  ocultarMuro,
  salirDeMuro,
  unirseAMuro,
} from '../services/mural'
import Publicaciones from './Publicaciones'

// owner y members pueden venir como ids (lista) u objetos {id,name}
// (detalle): se usa el nombre solo cuando está disponible
function nombreDe(ref) {
  return ref && typeof ref === 'object' ? ref.name : null
}

// fecha corta tipo "28 nov 2026" para la ficha del muro
function fechaCreacion(createdAt) {
  if (!createdAt) return null
  const fecha = new Date(createdAt)
  if (Number.isNaN(fecha.getTime())) return null
  return new Intl.DateTimeFormat('es-CL', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(fecha)
}

// copia el código de invitación y muestra "Copiado" un par de segundos
async function copiarCodigo(codigo, alCambiarCopiado) {
  try {
    await navigator.clipboard.writeText(codigo)
    alCambiarCopiado(codigo)
    setTimeout(() => alCambiarCopiado(''), 2000)
  } catch {
    // portapapeles no disponible (contexto inseguro): no se puede copiar
  }
}

const inputClass =
  'min-w-0 flex-1 rounded-xl border border-neutral-300 bg-neutral-50 px-3.5 py-2.5 text-sm text-cft-carbon outline-none transition-colors placeholder:normal-case placeholder:tracking-normal placeholder:text-neutral-400 focus:border-cft-naranja focus:bg-white focus:ring-2 focus:ring-cft-naranja/20'

const botonPrimarioClass =
  'shrink-0 rounded-full bg-gradient-to-r from-cft-naranja to-cft-coral px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-90 disabled:cursor-wait disabled:opacity-60'

// filtro de la vista "Mis muros": todos (por defecto), activos,
// archivados u "a los que me uní" — estilo secciones de NotebookLM
const FILTROS_MURO = [
  { id: 'todos', nombre: 'Todos' },
  { id: 'creados', nombre: 'Activos' },
  { id: 'archivados', nombre: 'Archivados' },
  { id: 'unidos', nombre: 'A los que me uní' },
]

// tarjeta de un muro estilo "cuaderno" (NotebookLM): cabecera en
// durazno suave con icono, metadatos con iconos, código de invitación
// tipo pizarra y una acción según la variante:
//   'activo'    → botón icono para archivar (muro mío visible)
//   'archivado' → gris/caja con botón "Restaurar" (muro mío oculto)
//   'unido'     → botón icono para salir (muro de otro)
function TarjetaMuro({
  muro,
  copiado,
  alCopiar,
  variante = 'activo',
  enviandoAccion,
  alAccion,
}) {
  const miembros = muro.members?.length ?? 0
  const dueno = nombreDe(muro.owner)
  const fecha = fechaCreacion(muro.createdAt)
  const estaCopiado = copiado === muro.inviteCode
  const archivado = variante === 'archivado'

  // los botones viven dentro del Link: evitan que el clic navegue
  function evitarNavegacion(e) {
    e.preventDefault()
    e.stopPropagation()
  }

  return (
    <Link
      to={`/mi-mural/${muro.id}`}
      className={`group flex flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-lg ${
        archivado
          ? 'opacity-80 hover:border-neutral-300'
          : 'hover:border-cft-durazno'
      }`}
    >
      <div
        className={`flex items-center gap-3.5 px-5 py-4 ${
          archivado
            ? 'bg-neutral-100'
            : 'bg-gradient-to-br from-cft-durazno/60 via-orange-50 to-white'
        }`}
      >
        <span
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl shadow-sm ring-1 ${
            archivado
              ? 'bg-white text-neutral-400 ring-neutral-200'
              : 'bg-white text-cft-naranja ring-cft-durazno/50'
          }`}
        >
          <svg
            className="h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.8}
            stroke="currentColor"
            aria-hidden="true"
          >
            {archivado ? (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="m20.25 7.5-.625 10.632a2.25 2.25 0 0 1-2.247 2.118H6.622a2.25 2.25 0 0 1-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125Z"
              />
            ) : (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25"
              />
            )}
          </svg>
        </span>
        <div className="min-w-0 flex-1">
          <p
            className={`text-[11px] font-semibold uppercase tracking-[0.14em] ${
              archivado ? 'text-neutral-400' : 'text-cft-naranja/90'
            }`}
          >
            {archivado ? 'Muro archivado' : 'Muro de estudio'}
          </p>
          <h3 className="truncate text-base font-bold leading-snug text-cft-carbon transition-colors group-hover:text-cft-naranja">
            {muro.name}
          </h3>
        </div>

        {/* acción según variante: archivar / restaurar / salir */}
        {variante === 'activo' && (
          <button
            type="button"
            title="Archivar muro"
            aria-label={`Archivar ${muro.name}`}
            disabled={enviandoAccion}
            onClick={(e) => {
              evitarNavegacion(e)
              alAccion?.(muro)
            }}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-neutral-400 shadow-sm ring-1 ring-neutral-200 transition-colors hover:bg-neutral-800/5 hover:text-cft-carbon disabled:cursor-not-allowed disabled:opacity-60"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.8}
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="m20.25 7.5-.625 10.632a2.25 2.25 0 0 1-2.247 2.118H6.622a2.25 2.25 0 0 1-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125Z"
              />
            </svg>
          </button>
        )}
        {variante === 'archivado' && (
          <button
            type="button"
            disabled={enviandoAccion}
            onClick={(e) => {
              evitarNavegacion(e)
              alAccion?.(muro)
            }}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-cft-naranja px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-cft-coral disabled:cursor-not-allowed disabled:opacity-60"
          >
            <svg
              className="h-3.5 w-3.5"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 15 3 9m0 0 6-6M3 9h12a6 6 0 0 1 0 12h-3"
              />
            </svg>
            Restaurar
          </button>
        )}
        {variante === 'unido' && (
          <button
            type="button"
            title="Salir del muro"
            aria-label={`Salir de ${muro.name}`}
            disabled={enviandoAccion}
            onClick={(e) => {
              evitarNavegacion(e)
              alAccion?.(muro)
            }}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-neutral-400 shadow-sm ring-1 ring-neutral-200 transition-colors hover:bg-red-50 hover:text-red-600 hover:ring-red-200 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.8}
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15m3 0 3-3m0 0-3-3m3 3H9"
              />
            </svg>
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3.5 px-5 py-4">
        {/* metadatos con iconos: publicaciones, miembros, dueño
            y fecha de creación */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-neutral-500">
          <span className="inline-flex items-center gap-1.5">
            <svg
              className="h-3.5 w-3.5"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.8}
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z"
              />
            </svg>
            {muro.postsCount ?? 0}{' '}
            {(muro.postsCount ?? 0) === 1 ? 'publicación' : 'publicaciones'}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <svg
              className="h-3.5 w-3.5"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.8}
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z"
              />
            </svg>
            {miembros} {miembros === 1 ? 'miembro' : 'miembros'}
          </span>
          {dueno && (
            <span className="inline-flex min-w-0 items-center gap-1.5">
              <svg
                className="h-3.5 w-3.5 shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.8}
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M17.982 18.725A7.488 7.488 0 0 0 12 15.75a7.488 7.488 0 0 0-5.982 2.975m11.963 0a9 9 0 1 0-11.963 0m11.963 0A8.966 8.966 0 0 1 12 21a8.966 8.966 0 0 1-5.982-2.275M15 9.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"
                />
              </svg>
              <span className="truncate">{dueno}</span>
            </span>
          )}
          {fecha && (
            <span className="inline-flex items-center gap-1.5">
              <svg
                className="h-3.5 w-3.5"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.8}
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5"
                />
              </svg>
              {fecha}
            </span>
          )}
        </div>

        {/* código de invitación estilo pizarra + botón copiar con icono */}
        <div className="mt-auto flex items-center justify-between gap-2 rounded-xl bg-neutral-50 px-3.5 py-2.5 ring-1 ring-inset ring-neutral-200/70">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-neutral-400">
              Código de invitación
            </p>
            <p className="truncate font-mono text-sm font-bold tracking-[0.25em] text-cft-carbon">
              {muro.inviteCode}
            </p>
          </div>
          {/* botón dentro del enlace: evita que el clic navegue al muro */}
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              copiarCodigo(muro.inviteCode, alCopiar)
            }}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
              estaCopiado
                ? 'bg-emerald-100 text-emerald-700'
                : 'bg-white text-neutral-600 ring-1 ring-neutral-300 hover:bg-cft-durazno/30 hover:text-cft-naranja'
            }`}
          >
            {estaCopiado ? (
              <svg
                className="h-3.5 w-3.5"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="m4.5 12.75 6 6 9-13.5"
                />
              </svg>
            ) : (
              <svg
                className="h-3.5 w-3.5"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.8}
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M8 7.5V6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v7.75A2.25 2.25 0 0 1 18 16h-1.5M6 9h9.75A2.25 2.25 0 0 1 18 11.25V18A2.25 2.25 0 0 1 15.75 20.25H6A2.25 2.25 0 0 1 3.75 18v-6.75A2.25 2.25 0 0 1 6 9Z"
                />
              </svg>
            )}
            {estaCopiado ? 'Copiado' : 'Copiar'}
          </button>
        </div>
      </div>
    </Link>
  )
}

function MiMural({ usuario, alExpirarSesion }) {
  const navegar = useNavigate()
  const [vista, setVista] = useState('muros') // 'muros' | 'publicaciones'
  const [filtroMuros, setFiltroMuros] = useState('todos')
  const [murosActivos, setMurosActivos] = useState([])
  const [murosArchivados, setMurosArchivados] = useState([])
  const [murosUnidos, setMurosUnidos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [intento, setIntento] = useState(0)

  // acciones de administración de muros: archivar / restaurar / salir
  // { tipo: 'archivar'|'salir', muro } → restaurar va directo
  const [confirmacion, setConfirmacion] = useState(null)
  const [accionEnviando, setAccionEnviando] = useState(false)
  const [errorAccion, setErrorAccion] = useState('')

  // formulario "unirse con código"
  const [codigoUnion, setCodigoUnion] = useState('')
  const [uniendose, setUniendose] = useState(false)
  const [errorUnion, setErrorUnion] = useState('')

  // modal "crear muro": muroCreado distinto de null muestra la vista
  // de éxito con el código generado para compartir
  const [modalCrear, setModalCrear] = useState(false)
  const [nombreMuro, setNombreMuro] = useState('')
  const [creando, setCreando] = useState(false)
  const [errorCrear, setErrorCrear] = useState('')
  const [muroCreado, setMuroCreado] = useState(null)

  const [copiado, setCopiado] = useState('')

  useEffect(() => {
    let activa = true

    async function cargarMuros() {
      try {
        const datos = await obtenerMisMuros()
        if (!activa) return
        // la API nueva separa { owned, archived, joined }; la antigua
        // metía los ocultos en owned → se separan por `hidden` igual
        const propios = datos.owned || []
        setMurosActivos(propios.filter((m) => !m.hidden))
        setMurosArchivados(
          datos.archived ?? propios.filter((m) => m.hidden),
        )
        setMurosUnidos(datos.joined || [])
      } catch (e) {
        if (!activa) return
        if (e.status === 401) {
          alExpirarSesion?.()
          return
        }
        setError(e.message)
      } finally {
        if (activa) setCargando(false)
      }
    }

    cargarMuros()

    return () => {
      activa = false
    }
  }, [intento, alExpirarSesion])

  function reintentar() {
    setCargando(true)
    setError('')
    setIntento((actual) => actual + 1)
  }

  // une al muro con el código y entra directo a él; si el backend dice
  // que ya era miembro (409) igual se entra buscando el muro por su código
  async function unirse(e) {
    e.preventDefault()
    const codigo = codigoUnion.trim()
    if (!codigo || uniendose) return

    setUniendose(true)
    setErrorUnion('')

    try {
      const muro = await unirseAMuro(codigo)
      navegar(`/mi-mural/${muro.id}`)
    } catch (err) {
      if (err.status === 401) {
        alExpirarSesion?.()
        return
      }
      if (err.status === 409) {
        // el 409 no trae el muro: se busca por inviteCode en la lista
        try {
          const datos = await obtenerMisMuros()
          const encontrado = [...(datos.owned || []), ...(datos.joined || [])].find(
            (m) => m.inviteCode?.toLowerCase() === codigo.toLowerCase(),
          )
          if (encontrado) {
            navegar(`/mi-mural/${encontrado.id}`)
            return
          }
        } catch {
          // si no se pudo recargar la lista se muestra el mensaje original
        }
        setErrorUnion(err.message)
      } else {
        setErrorUnion(err.message)
      }
    } finally {
      setUniendose(false)
    }
  }

  function abrirCrear() {
    setNombreMuro('')
    setErrorCrear('')
    setMuroCreado(null)
    setModalCrear(true)
  }

  function cerrarCrear() {
    if (!creando) setModalCrear(false)
  }

  async function enviarCreacion(e) {
    e.preventDefault()
    const nombre = nombreMuro.trim()
    if (!nombre) {
      setErrorCrear('Escribe un nombre para el muro.')
      return
    }

    setCreando(true)
    setErrorCrear('')

    try {
      const muro = await crearMuro(nombre)
      // éxito: el modal pasa a mostrar el código para compartir y la
      // lista se refresca para que aparezca en "Creados por mí"
      setMuroCreado(muro)
      setMurosActivos((actuales) => [muro, ...actuales])
    } catch (err) {
      if (err.status === 401) {
        alExpirarSesion?.()
        return
      }
      setErrorCrear(err.message)
    } finally {
      setCreando(false)
    }
  }

  // mueve un muro entre listas tras archivar/restaurar y sale de
  // "unidos" tras salir — sin recargar la página
  function moverA(muro, origen, destino) {
    origen((actuales) => actuales.filter((m) => m.id !== muro.id))
    destino((actuales) => [muro, ...actuales])
  }

  // archivar (ocultar) o salir del muro: van con confirmación previa
  async function confirmarAccionMuro() {
    if (!confirmacion || accionEnviando) return
    setAccionEnviando(true)
    setErrorAccion('')
    try {
      if (confirmacion.tipo === 'archivar') {
        await ocultarMuro(confirmacion.muro.id)
        moverA(
          { ...confirmacion.muro, hidden: true },
          setMurosActivos,
          setMurosArchivados,
        )
      } else {
        await salirDeMuro(confirmacion.muro.id)
        setMurosUnidos((actuales) =>
          actuales.filter((m) => m.id !== confirmacion.muro.id),
        )
      }
      setConfirmacion(null)
    } catch (e) {
      if (e.status === 401) {
        alExpirarSesion?.()
        return
      }
      setErrorAccion(e.message)
    } finally {
      setAccionEnviando(false)
    }
  }

  // restaurar un muro archivado: acción directa, sin confirmación
  async function restaurar(muro) {
    if (accionEnviando) return
    setAccionEnviando(true)
    setErrorAccion('')
    try {
      await mostrarMuro(muro.id)
      moverA({ ...muro, hidden: false }, setMurosArchivados, setMurosActivos)
    } catch (e) {
      if (e.status === 401) {
        alExpirarSesion?.()
        return
      }
      setErrorAccion(e.message)
    } finally {
      setAccionEnviando(false)
    }
  }

  const sinMuros =
    murosActivos.length === 0 &&
    murosArchivados.length === 0 &&
    murosUnidos.length === 0
  // qué grupos se ven según el filtro elegido
  const mostrarCreados = filtroMuros === 'todos' || filtroMuros === 'creados'
  const mostrarArchivados =
    filtroMuros === 'todos' || filtroMuros === 'archivados'
  const mostrarUnidos = filtroMuros === 'todos' || filtroMuros === 'unidos'

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header className="border-b border-neutral-200 pb-5">
        <p className="text-sm font-semibold tracking-wide text-cft-naranja uppercase">
          Espacios privados
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-cft-carbon">
          Mi Mural
        </h1>
        <p className="mt-1 text-sm text-neutral-500">
          Crea muros para tu clase o únete con el código que te compartan.
        </p>
      </header>

      {/* pestañas estilo Facebook: "Mis muros" y "Mis publicaciones" */}
      <div
        className="flex items-center gap-1 rounded-full bg-neutral-100 p-1"
        role="tablist"
        aria-label="Secciones de Mi Mural"
      >
        {[
          { id: 'muros', nombre: 'Mis muros' },
          { id: 'publicaciones', nombre: 'Publicaciones públicas' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={vista === tab.id}
            onClick={() => setVista(tab.id)}
            className={`flex-1 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              vista === tab.id
                ? 'bg-white text-cft-carbon shadow-sm'
                : 'text-neutral-500 hover:text-cft-carbon'
            }`}
          >
            {tab.nombre}
          </button>
        ))}
      </div>

      {/* ambas vistas quedan montadas y se alternan con hidden: así el
          feed no pierde su scroll ni lo ya cargado al cambiar de pestaña */}
      <div className={vista === 'muros' ? 'space-y-6' : 'hidden'}>
        {/* acciones: unirse con código + crear muro */}
        <div className="flex flex-col gap-3 sm:flex-row">
          <form
            onSubmit={unirse}
            className="flex flex-1 items-center gap-2 rounded-2xl border border-neutral-200 bg-white p-3 shadow-sm"
          >
            <label htmlFor="codigo-union" className="sr-only">
              Código de invitación
            </label>
            <input
              id="codigo-union"
              type="text"
              value={codigoUnion}
              onChange={(e) => setCodigoUnion(e.target.value)}
              placeholder="Código de invitación"
              maxLength={6}
              autoCapitalize="characters"
              autoComplete="off"
              className={`${inputClass} font-mono uppercase tracking-[0.3em]`}
            />
            <button
              type="submit"
              disabled={uniendose || !codigoUnion.trim()}
              className={botonPrimarioClass}
            >
              {uniendose ? 'Uniendo…' : 'Unirme'}
            </button>
          </form>

          <button
            type="button"
            onClick={abrirCrear}
            className="flex items-center justify-center gap-2 rounded-2xl border border-dashed border-cft-naranja/50 bg-cft-durazno/10 px-5 py-3 text-sm font-semibold text-cft-naranja transition-colors hover:bg-cft-durazno/25"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 4.5v15m7.5-7.5h-15"
              />
            </svg>
            Crear muro
          </button>
        </div>
        {errorUnion && (
          <p role="alert" className="text-sm text-red-600">
            {errorUnion}
          </p>
        )}

        {cargando && (
          <div
            className="grid gap-4 sm:grid-cols-2"
            aria-label="Cargando muros"
          >
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="animate-pulse overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm"
              >
                <div className="h-24 bg-neutral-200" />
                <div className="space-y-2 p-4">
                  <div className="h-4 w-2/3 rounded bg-neutral-200" />
                  <div className="h-3 w-1/3 rounded bg-neutral-100" />
                </div>
              </div>
            ))}
          </div>
        )}

        {!cargando && error && (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center"
          >
            <p className="font-medium text-red-700">
              No se pudieron cargar tus muros
            </p>
            <p className="mt-1 text-sm text-red-600">{error}</p>
            <button
              type="button"
              onClick={reintentar}
              className="mt-4 rounded-full bg-red-600 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-700"
            >
              Reintentar
            </button>
          </div>
        )}

        {!cargando && !error && sinMuros && (
          <div className="rounded-2xl border border-dashed border-neutral-300 bg-white px-6 py-12 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-cft-durazno/20 text-cft-naranja">
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.8}
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3.75 4.5h16.5v15H3.75zM3.75 9.75h16.5M3.75 15h16.5M9 4.5v5.25M15 9.75V15M8.25 15v4.5M14.25 15v4.5"
                />
              </svg>
            </div>
            <p className="mt-4 font-semibold text-cft-carbon">
              Aún no tienes muros
            </p>
            <p className="mt-1 text-sm text-neutral-500">
              Crea uno para tu sección o únete con el código de un compañero.
            </p>
          </div>
        )}

        {/* selector de grupo: todos / creados por mí / unidos,
            con el conteo de cada uno */}
        {!cargando && !error && !sinMuros && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-cft-carbon">
              Tus espacios
            </h2>
            <div
              className="flex items-center gap-1 rounded-full border border-neutral-200 bg-white p-1 shadow-sm"
              role="group"
              aria-label="Filtrar muros"
            >
              {FILTROS_MURO.map((filtro) => {
                const total =
                  filtro.id === 'creados'
                    ? murosActivos.length
                    : filtro.id === 'archivados'
                      ? murosArchivados.length
                      : filtro.id === 'unidos'
                        ? murosUnidos.length
                        : murosActivos.length +
                          murosArchivados.length +
                          murosUnidos.length
                const activo = filtroMuros === filtro.id

                return (
                  <button
                    key={filtro.id}
                    type="button"
                    onClick={() => setFiltroMuros(filtro.id)}
                    aria-pressed={activo}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                      activo
                        ? 'bg-cft-durazno/40 text-cft-naranja'
                        : 'text-neutral-500 hover:bg-neutral-100 hover:text-cft-carbon'
                    }`}
                  >
                    {filtro.nombre}
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none ${
                        activo
                          ? 'bg-white/80 text-cft-naranja'
                          : 'bg-neutral-100 text-neutral-500'
                      }`}
                    >
                      {total}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {errorAccion && !confirmacion && (
          <p role="alert" className="text-sm text-red-600">
            {errorAccion}
          </p>
        )}

        {/* tres grupos estilo NotebookLM: cada sección con su encabezado,
            su grilla de "cuadernos" y su propio estado vacío */}
        {!cargando && !error && mostrarCreados && (
          <section aria-label="Muros activos creados por ti">
            {filtroMuros === 'todos' && (
              <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-cft-carbon">
                Creados por mí
                <span className="rounded-full bg-neutral-200 px-2 py-0.5 text-xs font-medium text-neutral-600">
                  {murosActivos.length}
                </span>
              </h3>
            )}
            {murosActivos.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-neutral-300 bg-white px-6 py-6 text-center text-sm text-neutral-500">
                Aún no creaste muros
              </p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {murosActivos.map((muro) => (
                  <TarjetaMuro
                    key={muro.id}
                    muro={muro}
                    copiado={copiado}
                    alCopiar={setCopiado}
                    variante="activo"
                    enviandoAccion={accionEnviando}
                    alAccion={(m) => {
                      setErrorAccion('')
                      setConfirmacion({ tipo: 'archivar', muro: m })
                    }}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {!cargando && !error && mostrarArchivados && (
          <section aria-label="Muros archivados">
            {filtroMuros === 'todos' && (
              <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-cft-carbon">
                Archivados
                <span className="rounded-full bg-neutral-200 px-2 py-0.5 text-xs font-medium text-neutral-600">
                  {murosArchivados.length}
                </span>
              </h3>
            )}
            {murosArchivados.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-neutral-300 bg-white px-6 py-6 text-center text-sm text-neutral-500">
                No tienes muros archivados
              </p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {murosArchivados.map((muro) => (
                  <TarjetaMuro
                    key={muro.id}
                    muro={muro}
                    copiado={copiado}
                    alCopiar={setCopiado}
                    variante="archivado"
                    enviandoAccion={accionEnviando}
                    alAccion={restaurar}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {!cargando && !error && mostrarUnidos && (
          <section aria-label="Muros a los que te uniste">
            {filtroMuros === 'todos' && (
              <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-cft-carbon">
                A los que me uní
                <span className="rounded-full bg-neutral-200 px-2 py-0.5 text-xs font-medium text-neutral-600">
                  {murosUnidos.length}
                </span>
              </h3>
            )}
            {murosUnidos.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-neutral-300 bg-white px-6 py-6 text-center text-sm text-neutral-500">
                No te has unido a ningún muro
              </p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {murosUnidos.map((muro) => (
                  <TarjetaMuro
                    key={muro.id}
                    muro={muro}
                    copiado={copiado}
                    alCopiar={setCopiado}
                    variante="unido"
                    enviandoAccion={accionEnviando}
                    alAccion={(m) => {
                      setErrorAccion('')
                      setConfirmacion({ tipo: 'salir', muro: m })
                    }}
                  />
                ))}
              </div>
            )}
          </section>
        )}
      </div>

      {/* mis publicaciones: todos los posts que escribí en el mural
          global (el backend solo devuelve los públicos) */}
      <div className={vista === 'publicaciones' ? '' : 'hidden'}>
        <Publicaciones
          usuario={usuario}
          alExpirarSesion={alExpirarSesion}
          misPublicaciones
        />
      </div>

      {modalCrear && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-neutral-950/50 p-4 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) cerrarCrear()
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-muro-titulo"
            className="my-auto w-full max-w-lg rounded-3xl border border-neutral-200 bg-white p-6 shadow-2xl sm:p-8"
          >
            {muroCreado ? (
              /* vista de éxito: el código generado es lo importante */
              <div className="text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                  <svg
                    className="h-6 w-6"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={2}
                    stroke="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="m4.5 12.75 6 6 9-13.5"
                    />
                  </svg>
                </div>
                <h2
                  id="modal-muro-titulo"
                  className="mt-4 text-xl font-bold tracking-tight text-cft-carbon"
                >
                  ¡Muro creado!
                </h2>
                <p className="mt-1 text-sm text-neutral-500">
                  Comparte este código para que otros se unan:
                </p>
                <p className="mx-auto mt-4 w-fit rounded-2xl border-2 border-dashed border-cft-naranja/40 bg-cft-durazno/15 px-6 py-3 font-mono text-2xl font-bold tracking-[0.35em] text-cft-naranja">
                  {muroCreado.inviteCode}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    copiarCodigo(muroCreado.inviteCode, setCopiado)
                  }
                  className="mt-3 text-sm font-semibold text-cft-naranja transition-colors hover:text-cft-coral"
                >
                  {copiado === muroCreado.inviteCode
                    ? 'Copiado al portapapeles'
                    : 'Copiar código'}
                </button>
                <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-center">
                  <button
                    type="button"
                    onClick={cerrarCrear}
                    className="rounded-full border border-neutral-300 px-5 py-2.5 text-sm font-semibold text-neutral-700 transition-colors hover:bg-neutral-50"
                  >
                    Cerrar
                  </button>
                  <button
                    type="button"
                    onClick={() => navegar(`/mi-mural/${muroCreado.id}`)}
                    className={botonPrimarioClass}
                  >
                    Ir al muro
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2
                      id="modal-muro-titulo"
                      className="text-xl font-bold tracking-tight text-cft-carbon"
                    >
                      Crear muro
                    </h2>
                    <p className="mt-1 text-sm text-neutral-500">
                      Un espacio privado para tu sección o grupo.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={cerrarCrear}
                    disabled={creando}
                    aria-label="Cerrar modal"
                    className="rounded-full p-2 text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-cft-carbon disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <svg
                      className="h-5 w-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={2}
                      stroke="currentColor"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="m6 6 12 12M18 6 6 18"
                      />
                    </svg>
                  </button>
                </div>

                <form onSubmit={enviarCreacion} className="mt-6 space-y-4">
                  <div>
                    <label
                      htmlFor="muro-nombre"
                      className="mb-1.5 block text-sm font-medium text-neutral-700"
                    >
                      Nombre del muro
                    </label>
                    <input
                      id="muro-nombre"
                      type="text"
                      value={nombreMuro}
                      onChange={(e) => setNombreMuro(e.target.value)}
                      placeholder="Ej: Taller de Bases de Datos — Sección 3"
                      autoFocus
                      required
                      className={inputClass}
                    />
                  </div>

                  {errorCrear && (
                    <p
                      role="alert"
                      className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                    >
                      {errorCrear}
                    </p>
                  )}

                  <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
                    <button
                      type="button"
                      onClick={cerrarCrear}
                      disabled={creando}
                      className="rounded-full border border-neutral-300 px-5 py-2.5 text-sm font-semibold text-neutral-700 transition-colors hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={creando}
                      className={botonPrimarioClass}
                    >
                      {creando ? 'Creando…' : 'Crear muro'}
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      )}

      {/* confirmación para archivar un muro o salir de uno unido;
          el error del backend se muestra tal cual dentro del modal */}
      {confirmacion && (
        <ModalConfirmar
          titulo={
            confirmacion.tipo === 'archivar'
              ? 'Archivar muro'
              : 'Salir del muro'
          }
          mensaje={
            confirmacion.tipo === 'archivar'
              ? `"${confirmacion.muro.name}" dejará de ser visible para los miembros. Podrás restaurarlo cuando quieras desde Archivados.`
              : `Perderás el acceso a "${confirmacion.muro.name}" y no podrás volver a entrar sin el código de invitación.`
          }
          textoConfirmar={
            confirmacion.tipo === 'archivar' ? 'Archivar' : 'Salir del muro'
          }
          enviando={accionEnviando}
          error={errorAccion}
          alCancelar={() => setConfirmacion(null)}
          alConfirmar={confirmarAccionMuro}
        />
      )}
    </div>
  )
}

export default MiMural
