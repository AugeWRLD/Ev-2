import { useLayoutEffect, useRef, useState } from 'react'

// menú contextual del botón ⋮: en móvil se muestra como action sheet
// pegado abajo (sobre el safe-area) y en desktop como dropdown flotante
// junto al punto donde se hizo click.
// opciones: [{ etiqueta, peligro?, alElegir }]
function MenuAcciones({ x, y, opciones, alCerrar }) {
  const refMenu = useRef(null)
  // posición corregida tras medir el menú para que no se salga de pantalla
  const [pos, setPos] = useState({ left: x, top: y })
  // el layout no cambia mientras el menú esté abierto
  const [esMovil] = useState(() => window.innerWidth < 640)

  useLayoutEffect(() => {
    if (esMovil) return
    const menu = refMenu.current
    if (!menu) return
    const rect = menu.getBoundingClientRect()
    const margen = 8
    let left = x
    let top = y
    if (left + rect.width > window.innerWidth - margen) {
      left = Math.max(margen, window.innerWidth - rect.width - margen)
    }
    if (top + rect.height > window.innerHeight - margen) {
      top = Math.max(margen, y - rect.height)
    }
    setPos({ left, top })
  }, [x, y, esMovil])

  const botones = opciones.map((opcion) => (
    <button
      key={opcion.etiqueta}
      type="button"
      role="menuitem"
      onClick={() => {
        alCerrar()
        opcion.alElegir()
      }}
      className={`flex min-h-11 w-full items-center rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors ${
        opcion.peligro
          ? 'text-red-600 hover:bg-red-50'
          : 'text-neutral-700 hover:bg-neutral-100'
      }`}
    >
      {opcion.etiqueta}
    </button>
  ))

  if (esMovil) {
    return (
      <div
        className="fixed inset-0 z-[70] bg-black/30"
        onClick={alCerrar}
        role="presentation"
      >
        <div
          role="menu"
          onClick={(e) => e.stopPropagation()}
          className="absolute inset-x-0 bottom-0 rounded-t-2xl border-t border-neutral-200 bg-white p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-xl"
        >
          <div className="mx-auto mb-1 h-1 w-10 rounded-full bg-neutral-200" />
          {botones}
        </div>
      </div>
    )
  }

  return (
    <div
      className="fixed inset-0 z-[70]"
      onClick={alCerrar}
      role="presentation"
    >
      <div
        ref={refMenu}
        role="menu"
        onClick={(e) => e.stopPropagation()}
        className="fixed w-48 rounded-xl border border-neutral-200 bg-white p-1.5 shadow-xl"
        style={{ left: pos.left, top: pos.top }}
      >
        {botones}
      </div>
    </div>
  )
}

export default MenuAcciones
