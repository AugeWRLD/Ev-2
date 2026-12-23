// modal de confirmación genérico para acciones destructivas
// (eliminar post/comentario, salir del muro, quitar miembro).
// si llega `error` se muestra tal cual dentro del modal.
function ModalConfirmar({
  titulo,
  mensaje,
  textoConfirmar = 'Confirmar',
  enviando = false,
  error = '',
  alCancelar,
  alConfirmar,
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
      onClick={alCancelar}
      role="presentation"
    >
      <div
        className="w-full max-w-sm rounded-3xl border border-neutral-200 bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-confirmar"
      >
        <div className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-500">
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
                d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z"
              />
            </svg>
          </div>
          <h2
            id="titulo-confirmar"
            className="mt-4 text-lg font-bold tracking-tight text-cft-carbon"
          >
            {titulo}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-neutral-500">
            {mensaje}
          </p>
          {error && (
            <p
              role="alert"
              className="mt-3 w-full rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700"
            >
              {error}
            </p>
          )}
        </div>
        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={alCancelar}
            className="flex-1 rounded-full bg-neutral-100 px-4 py-2.5 text-sm font-semibold text-neutral-700 transition-colors hover:bg-neutral-200"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={enviando}
            onClick={alConfirmar}
            className="flex-1 rounded-full bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {enviando ? 'Procesando…' : textoConfirmar}
          </button>
        </div>
      </div>
    </div>
  )
}

export default ModalConfirmar
