// carcasa de modal al estilo de ModalConfirmar: tarjeta centrada con
// backdrop; en móvil la tarjeta baja a la parte inferior como sheet
function ModalBase({ titulo, alCerrar, children }) {
  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/40 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={alCerrar}
      role="presentation"
    >
      <div
        className="w-full max-w-sm rounded-t-3xl border border-neutral-200 bg-white p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-xl sm:rounded-3xl sm:pb-6"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={titulo}
      >
        <h2 className="text-lg font-bold tracking-tight text-cft-carbon">
          {titulo}
        </h2>
        {children}
      </div>
    </div>
  )
}

// pie con botones cancelar/confirmar compartido por los formularios
export function ModalBotones({ enviando, textoConfirmar = 'Guardar', alCerrar }) {
  return (
    <div className="mt-6 flex gap-3">
      <button
        type="button"
        onClick={alCerrar}
        className="min-h-11 flex-1 rounded-full bg-neutral-100 px-4 py-2.5 text-sm font-semibold text-neutral-700 transition-colors hover:bg-neutral-200"
      >
        Cancelar
      </button>
      <button
        type="submit"
        disabled={enviando}
        className="min-h-11 flex-1 rounded-full bg-cft-naranja px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-cft-coral disabled:cursor-not-allowed disabled:opacity-60"
      >
        {enviando ? 'Guardando…' : textoConfirmar}
      </button>
    </div>
  )
}

export function ErrorModal({ error }) {
  if (!error) return null
  return (
    <p
      role="alert"
      className="mt-3 w-full rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700"
    >
      {error}
    </p>
  )
}

export default ModalBase
