import { useEffect, useState } from 'react'
import { obtenerAmigos } from '../services/usuario'

function MiPerfil({ usuario, alExpirarSesion }) {
  const [siguiendo, setSiguiendo] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [intento, setIntento] = useState(0)
  const [menuOpcionesAbierto, setMenuOpcionesAbierto] = useState(false)
  const [formularioActivo, setFormularioActivo] = useState('')
  const [nombre, setNombre] = useState(usuario.name || '')
  const [apellido, setApellido] = useState(usuario.lastName || '')
  const [rut, setRut] = useState(usuario.rut || '')
  const [contrasenaActual, setContrasenaActual] = useState('')
  const [contrasenaNueva, setContrasenaNueva] = useState('')
  const [mensajeFormulario, setMensajeFormulario] = useState('')
  const [errorFormulario, setErrorFormulario] = useState('')

  const datos = [
    { etiqueta: 'Nombre', valor: usuario.name },
    { etiqueta: 'Apellido', valor: usuario.lastName },
    { etiqueta: 'RUT', valor: usuario.rut },
    { etiqueta: 'Email', valor: usuario.email },
  ]

  useEffect(() => {
    let vigente = true

    obtenerAmigos()
      .then((amigos) => {
        if (vigente) setSiguiendo(amigos.length)
      })
      .catch((e) => {
        if (!vigente) return
        if (e.status === 401) {
          alExpirarSesion?.()
          return
        }
        setError(e.message)
      })
      .finally(() => {
        if (vigente) setCargando(false)
      })

    return () => {
      vigente = false
    }
  }, [alExpirarSesion, intento])

  function abrirFormulario(tipo) {
    setFormularioActivo(tipo)
    setMenuOpcionesAbierto(false)
    setMensajeFormulario('')
    setErrorFormulario('')
  }

  function cancelarFormulario() {
    setFormularioActivo('')
    setNombre(usuario.name || '')
    setApellido(usuario.lastName || '')
    setRut(usuario.rut || '')
    setContrasenaActual('')
    setContrasenaNueva('')
    setMensajeFormulario('')
    setErrorFormulario('')
  }

  function guardarDatos(evento) {
    evento.preventDefault()
    setErrorFormulario('')
    setMensajeFormulario(
      'El servidor aún no permite actualizar los datos. Tus cambios no se guardaron.',
    )
  }

  function cambiarContrasena(evento) {
    evento.preventDefault()
    setErrorFormulario('')
    setMensajeFormulario('')

    if (!contrasenaActual || !contrasenaNueva) {
      setErrorFormulario('Ingresa tu contraseña actual y la nueva contraseña.')
      return
    }

    if (contrasenaNueva.length < 6) {
      setErrorFormulario('La nueva contraseña debe tener al menos 6 caracteres.')
      return
    }

    setMensajeFormulario(
      'El servidor aún no permite cambiar la contraseña. No se realizó ningún cambio.',
    )
  }

  return (
    <section className="mx-auto max-w-3xl">
      <header className="mb-6">
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-cft-carbon">
          Mi perfil
        </h1>
      </header>

      <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
        <div className="flex items-center justify-between gap-4 bg-gradient-to-r from-cft-durazno/20 to-white p-5 sm:p-7">
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-cft-naranja to-cft-coral text-xl font-bold text-white">
            {usuario.name?.[0]?.toUpperCase() || 'U'}
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-xl font-semibold text-cft-carbon">
              {[usuario.name, usuario.lastName].filter(Boolean).join(' ')}
            </h2>
          </div>
          <div className="relative shrink-0">
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={menuOpcionesAbierto}
              onClick={() => setMenuOpcionesAbierto((abierto) => !abierto)}
              className="flex items-center gap-2 rounded-full border border-neutral-300 bg-white/80 px-3 py-2 text-sm font-medium text-neutral-700 transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cft-naranja"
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
                  d="M10.325 4.317a1.724 1.724 0 0 1 3.35 0 1.724 1.724 0 0 0 2.573 1.066 1.724 1.724 0 0 1 2.372 2.372 1.724 1.724 0 0 0 1.066 2.573 1.724 1.724 0 0 1 0 3.35 1.724 1.724 0 0 0-1.066 2.573 1.724 1.724 0 0 1-2.372 2.372 1.724 1.724 0 0 0-2.573 1.066 1.724 1.724 0 0 1-3.35 0 1.724 1.724 0 0 0-2.573-1.066 1.724 1.724 0 0 1-2.372-2.372 1.724 1.724 0 0 0-1.066-2.573 1.724 1.724 0 0 1 0-3.35A1.724 1.724 0 0 0 5.38 7.755a1.724 1.724 0 0 1 2.372-2.372 1.724 1.724 0 0 0 2.573-1.066Z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"
                />
              </svg>
              <span className="hidden sm:inline">Opciones</span>
            </button>
            {menuOpcionesAbierto && (
              <div
                role="menu"
                aria-label="Opciones del perfil"
                className="absolute top-full right-0 z-10 mt-2 w-52 overflow-hidden rounded-xl border border-neutral-200 bg-white py-1 shadow-lg shadow-neutral-900/10"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => abrirFormulario('datos')}
                  className="block w-full px-4 py-2.5 text-left text-sm text-neutral-700 transition-colors hover:bg-neutral-100"
                >
                  Edición de datos
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => abrirFormulario('contrasena')}
                  className="block w-full px-4 py-2.5 text-left text-sm text-neutral-700 transition-colors hover:bg-neutral-100"
                >
                  Cambio de contraseña
                </button>
              </div>
            )}
          </div>
        </div>

        {formularioActivo && (
          <section
            aria-labelledby="titulo-edicion-perfil"
            className="border-t border-neutral-100 bg-white p-5 sm:p-7"
          >
            <div className="mb-5">
              <h3
                id="titulo-edicion-perfil"
                className="text-lg font-semibold text-cft-carbon"
              >
                {formularioActivo === 'datos'
                  ? 'Edición de datos'
                  : 'Cambio de contraseña'}
              </h3>
              <p className="mt-1 text-sm text-neutral-500">
                {formularioActivo === 'datos'
                  ? 'Actualiza tu nombre, apellido y RUT.'
                  : 'Confirma tu contraseña actual y elige una nueva.'}
              </p>
            </div>

            {formularioActivo === 'datos' ? (
              <form onSubmit={guardarDatos} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-sm font-medium text-neutral-700">
                    Nombre
                    <input
                      type="text"
                      autoComplete="given-name"
                      value={nombre}
                      onChange={(evento) => setNombre(evento.target.value)}
                      required
                      className="mt-1.5 w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-cft-carbon outline-none transition-colors focus:border-cft-naranja focus:ring-2 focus:ring-cft-naranja/20"
                    />
                  </label>
                  <label className="block text-sm font-medium text-neutral-700">
                    Apellido
                    <input
                      type="text"
                      autoComplete="family-name"
                      value={apellido}
                      onChange={(evento) => setApellido(evento.target.value)}
                      required
                      className="mt-1.5 w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-cft-carbon outline-none transition-colors focus:border-cft-naranja focus:ring-2 focus:ring-cft-naranja/20"
                    />
                  </label>
                </div>
                <label className="block text-sm font-medium text-neutral-700">
                  RUT
                  <input
                    type="text"
                    autoComplete="off"
                    value={rut}
                    onChange={(evento) => setRut(evento.target.value)}
                    required
                    className="mt-1.5 w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-cft-carbon outline-none transition-colors focus:border-cft-naranja focus:ring-2 focus:ring-cft-naranja/20"
                  />
                </label>
                <label className="block text-sm font-medium text-neutral-700">
                  Email
                  <input
                    type="email"
                    value={usuario.email || ''}
                    readOnly
                    aria-describedby="email-no-editable"
                    className="mt-1.5 w-full cursor-not-allowed rounded-xl border border-neutral-200 bg-neutral-100 px-3.5 py-2.5 text-sm text-neutral-500"
                  />
                  <span
                    id="email-no-editable"
                    className="mt-1 block text-xs font-normal text-neutral-500"
                  >
                    El correo no se puede editar.
                  </span>
                </label>
                {errorFormulario && (
                  <p role="alert" className="text-sm text-red-700">
                    {errorFormulario}
                  </p>
                )}
                {mensajeFormulario && (
                  <p role="status" className="text-sm text-neutral-600">
                    {mensajeFormulario}
                  </p>
                )}
                <div className="flex flex-wrap gap-3 pt-1">
                  <button
                    type="submit"
                    className="rounded-full bg-cft-naranja px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-cft-coral"
                  >
                    Guardar cambios
                  </button>
                  <button
                    type="button"
                    onClick={cancelarFormulario}
                    className="rounded-full border border-neutral-300 px-4 py-2.5 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-100"
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={cambiarContrasena} className="space-y-4">
                <label className="block text-sm font-medium text-neutral-700">
                  Contraseña actual
                  <input
                    type="password"
                    autoComplete="current-password"
                    value={contrasenaActual}
                    onChange={(evento) =>
                      setContrasenaActual(evento.target.value)
                    }
                    required
                    className="mt-1.5 w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-cft-carbon outline-none transition-colors focus:border-cft-naranja focus:ring-2 focus:ring-cft-naranja/20"
                  />
                </label>
                <label className="block text-sm font-medium text-neutral-700">
                  Nueva contraseña
                  <input
                    type="password"
                    autoComplete="new-password"
                    value={contrasenaNueva}
                    onChange={(evento) =>
                      setContrasenaNueva(evento.target.value)
                    }
                    required
                    minLength={6}
                    aria-describedby="clave-minima"
                    className="mt-1.5 w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-cft-carbon outline-none transition-colors focus:border-cft-naranja focus:ring-2 focus:ring-cft-naranja/20"
                  />
                  <span
                    id="clave-minima"
                    className="mt-1 block text-xs font-normal text-neutral-500"
                  >
                    Debe tener al menos 6 caracteres.
                  </span>
                </label>
                {errorFormulario && (
                  <p role="alert" className="text-sm text-red-700">
                    {errorFormulario}
                  </p>
                )}
                {mensajeFormulario && (
                  <p role="status" className="text-sm text-neutral-600">
                    {mensajeFormulario}
                  </p>
                )}
                <div className="flex flex-wrap gap-3 pt-1">
                  <button
                    type="submit"
                    className="rounded-full bg-cft-naranja px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-cft-coral"
                  >
                    Cambiar contraseña
                  </button>
                  <button
                    type="button"
                    onClick={cancelarFormulario}
                    className="rounded-full border border-neutral-300 px-4 py-2.5 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-100"
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            )}
          </section>
        )}

        <dl className="grid gap-3 border-t border-neutral-100 p-5 sm:grid-cols-2 sm:p-7">
          {datos.map(({ etiqueta, valor }) => (
            <div key={etiqueta} className="rounded-xl bg-neutral-50 p-4">
              <dt className="text-xs font-medium uppercase tracking-wide text-neutral-500">
                {etiqueta}
              </dt>
              <dd className="mt-1 break-words text-sm font-medium text-cft-carbon">
                {valor || '—'}
              </dd>
            </div>
          ))}
        </dl>

        <dl className="grid grid-cols-2 border-t border-neutral-100">
          <div className="flex flex-col-reverse items-center p-5 text-center sm:p-6">
            <dt className="mt-1 text-sm text-neutral-500">Siguiendo</dt>
            <dd className="text-2xl font-bold text-cft-carbon">
              {cargando ? '…' : (siguiendo ?? '—')}
            </dd>
          </div>
          <div className="flex flex-col-reverse items-center border-l border-neutral-100 p-5 text-center sm:p-6">
            <dt className="mt-1 text-sm text-neutral-500">Seguidores</dt>
            <dd className="text-2xl font-bold text-cft-carbon">—</dd>
          </div>
        </dl>
        {error && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-100 px-5 py-4 sm:px-7"
          >
            <p className="text-sm text-red-700">{error}</p>
            <button
              type="button"
              onClick={() => {
                setError('')
                setCargando(true)
                setIntento((actual) => actual + 1)
              }}
              className="rounded-full border border-neutral-300 px-3 py-1.5 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-100"
            >
              Reintentar
            </button>
          </div>
        )}
      </div>
      <p className="mt-3 text-xs text-neutral-500">
        El contador de seguidores estará disponible cuando el backend entregue
        ese dato.
      </p>
    </section>
  )
}

export default MiPerfil
