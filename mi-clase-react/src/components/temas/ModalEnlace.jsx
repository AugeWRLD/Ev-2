import { useState } from 'react'
import ModalBase, { ErrorModal, ModalBotones } from './ModalBase'

// formulario para agregar un ítem de tipo enlace a un tema
function ModalEnlace({ enviando = false, error = '', alCerrar, alGuardar }) {
  const [nombre, setNombre] = useState('')
  const [url, setUrl] = useState('')
  const [errorLocal, setErrorLocal] = useState('')

  function alEnviar(e) {
    e.preventDefault()
    setErrorLocal('')
    if (!nombre.trim()) {
      setErrorLocal('Escribe un nombre para el enlace.')
      return
    }
    let destino = url.trim()
    // si trae esquema explícito debe ser http/https (el backend rechaza
    // el resto con 400); sin esquema se asume https
    if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(destino)) {
      if (!/^https?:\/\//i.test(destino)) {
        setErrorLocal('Solo se permiten enlaces http o https.')
        return
      }
    } else {
      destino = `https://${destino}`
    }
    let parseada
    try {
      parseada = new URL(destino)
    } catch {
      setErrorLocal('La dirección del enlace no es válida.')
      return
    }
    if (parseada.protocol !== 'http:' && parseada.protocol !== 'https:') {
      setErrorLocal('Solo se permiten enlaces http o https.')
      return
    }
    alGuardar({ name: nombre.trim(), url: destino })
  }

  return (
    <ModalBase titulo="Agregar enlace" alCerrar={alCerrar}>
      <form onSubmit={alEnviar} className="mt-4 space-y-4">
        <div>
          <label
            htmlFor="nombre-enlace"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-neutral-500"
          >
            Nombre
          </label>
          <input
            id="nombre-enlace"
            type="text"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Ej. Video de la clase 3"
            maxLength={200}
            autoFocus
            className="min-h-11 w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm text-cft-carbon outline-none transition-colors placeholder:text-neutral-400 focus:border-cft-naranja focus:ring-2 focus:ring-cft-durazno/50"
          />
        </div>
        <div>
          <label
            htmlFor="url-enlace"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-neutral-500"
          >
            Dirección (URL)
          </label>
          <input
            id="url-enlace"
            type="url"
            inputMode="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://…"
            className="min-h-11 w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm text-cft-carbon outline-none transition-colors placeholder:text-neutral-400 focus:border-cft-naranja focus:ring-2 focus:ring-cft-durazno/50"
          />
        </div>
        <ErrorModal error={errorLocal || error} />
        <ModalBotones
          enviando={enviando}
          textoConfirmar="Agregar"
          alCerrar={alCerrar}
        />
      </form>
    </ModalBase>
  )
}

export default ModalEnlace
