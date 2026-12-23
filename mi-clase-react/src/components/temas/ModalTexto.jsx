import { useState } from 'react'
import ModalBase, { ErrorModal, ModalBotones } from './ModalBase'

// modal genérico de un solo campo de texto (renombrar ítem, etc.)
function ModalTexto({
  titulo,
  etiqueta,
  valorInicial = '',
  enviando = false,
  error = '',
  alCerrar,
  alGuardar,
}) {
  const [valor, setValor] = useState(valorInicial)
  const [errorLocal, setErrorLocal] = useState('')

  function alEnviar(e) {
    e.preventDefault()
    if (!valor.trim()) {
      setErrorLocal('Este campo no puede quedar vacío.')
      return
    }
    setErrorLocal('')
    alGuardar(valor.trim())
  }

  return (
    <ModalBase titulo={titulo} alCerrar={alCerrar}>
      <form onSubmit={alEnviar} className="mt-4">
        <label
          htmlFor="campo-modal-texto"
          className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-neutral-500"
        >
          {etiqueta}
        </label>
        <input
          id="campo-modal-texto"
          type="text"
          value={valor}
          onChange={(e) => setValor(e.target.value)}
          maxLength={200}
          autoFocus
          className="min-h-11 w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm text-cft-carbon outline-none transition-colors focus:border-cft-naranja focus:ring-2 focus:ring-cft-durazno/50"
        />
        <ErrorModal error={errorLocal || error} />
        <ModalBotones enviando={enviando} alCerrar={alCerrar} />
      </form>
    </ModalBase>
  )
}

export default ModalTexto
