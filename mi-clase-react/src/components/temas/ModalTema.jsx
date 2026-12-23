import { useState } from 'react'
import ModalBase, { ErrorModal, ModalBotones } from './ModalBase'
import { aDatetimeLocal } from './formatos'

// formulario de tema. según `seccion` muestra:
//   'todo'   → crear: título + tipo + cierre
//   'titulo' → renombrar: solo el título
//   'timer'  → temporizador: tipo + cierre (para abrir/cerrar/reabrir)
// alGuardar recibe { title?, kind?, closesAt? } ya listo para la API
function ModalTema({
  tema = null,
  seccion = 'todo',
  enviando = false,
  error = '',
  alCerrar,
  alGuardar,
}) {
  const [titulo, setTitulo] = useState(tema?.title ?? '')
  const [kind, setKind] = useState(tema?.kind ?? 'normal')
  const [cierre, setCierre] = useState(aDatetimeLocal(tema?.closesAt))
  const [errorLocal, setErrorLocal] = useState('')

  const conTitulo = seccion !== 'timer'
  const conTimer = seccion !== 'titulo'

  const tituloModal =
    seccion === 'titulo'
      ? 'Renombrar tema'
      : seccion === 'timer'
        ? 'Temporizador del tema'
        : 'Nuevo tema'

  function alEnviar(e) {
    e.preventDefault()
    setErrorLocal('')

    const cambios = {}
    if (conTitulo) {
      if (!titulo.trim()) {
        setErrorLocal('Escribe un título para el tema.')
        return
      }
      cambios.title = titulo.trim()
    }
    if (conTimer) {
      cambios.kind = kind
      if (kind === 'timer') {
        if (!cierre) {
          setErrorLocal('Elige la fecha y hora de cierre.')
          return
        }
        const fecha = new Date(cierre)
        if (Number.isNaN(fecha.getTime())) {
          setErrorLocal('La fecha de cierre no es válida.')
          return
        }
        cambios.closesAt = fecha.toISOString()
      }
    }
    alGuardar(cambios)
  }

  return (
    <ModalBase titulo={tituloModal} alCerrar={alCerrar}>
      <form onSubmit={alEnviar} className="mt-4 space-y-4">
        {conTitulo && (
          <div>
            <label
              htmlFor="titulo-tema"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-neutral-500"
            >
              Título
            </label>
            <input
              id="titulo-tema"
              type="text"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder="Ej. Guías de estudio"
              maxLength={120}
              autoFocus
              className="min-h-11 w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm text-cft-carbon outline-none transition-colors placeholder:text-neutral-400 focus:border-cft-naranja focus:ring-2 focus:ring-cft-durazno/50"
            />
          </div>
        )}

        {conTimer && (
          <div>
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-neutral-500">
              Tipo de tema
            </p>
            <div className="grid grid-cols-2 gap-2">
              {[
                { valor: 'normal', texto: 'Normal' },
                { valor: 'timer', texto: 'Con cierre' },
              ].map((opcion) => (
                <button
                  key={opcion.valor}
                  type="button"
                  onClick={() => setKind(opcion.valor)}
                  aria-pressed={kind === opcion.valor}
                  className={`min-h-11 rounded-xl border px-3 py-2.5 text-sm font-semibold transition-colors ${
                    kind === opcion.valor
                      ? 'border-cft-naranja bg-cft-durazno/20 text-cft-naranja'
                      : 'border-neutral-300 text-neutral-600 hover:bg-neutral-50'
                  }`}
                >
                  {opcion.texto}
                </button>
              ))}
            </div>
          </div>
        )}

        {conTimer && kind === 'timer' && (
          <div>
            <label
              htmlFor="cierre-tema"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-neutral-500"
            >
              Cierra el
            </label>
            <input
              id="cierre-tema"
              type="datetime-local"
              value={cierre}
              onChange={(e) => setCierre(e.target.value)}
              className="min-h-11 w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm text-cft-carbon outline-none transition-colors focus:border-cft-naranja focus:ring-2 focus:ring-cft-durazno/50"
            />
            <p className="mt-1.5 text-[11px] leading-snug text-neutral-400">
              Pasada esa hora los miembros no podrán subir ni editar ítems.
              Para reabrir un tema cerrado elige una fecha futura.
            </p>
          </div>
        )}

        <ErrorModal error={errorLocal || error} />
        <ModalBotones
          enviando={enviando}
          textoConfirmar={tema ? 'Guardar' : 'Crear tema'}
          alCerrar={alCerrar}
        />
      </form>
    </ModalBase>
  )
}

export default ModalTema
