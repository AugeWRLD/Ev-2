// icono de cada ítem según su formato: una tarjeta de color con la
// extensión (estilo chips de Google Drive) o un glyph para enlaces
// y archivos sin extensión

const CATEGORIAS = [
  {
    exts: ['pdf'],
    clases: 'bg-red-50 text-red-600 ring-red-100',
  },
  {
    exts: ['doc', 'docx', 'odt', 'rtf'],
    clases: 'bg-blue-50 text-blue-600 ring-blue-100',
  },
  {
    exts: ['xls', 'xlsx', 'ods', 'csv'],
    clases: 'bg-emerald-50 text-emerald-600 ring-emerald-100',
  },
  {
    exts: ['ppt', 'pptx', 'odp'],
    clases: 'bg-orange-50 text-orange-600 ring-orange-100',
  },
  {
    exts: ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'bmp', 'heic', 'avif'],
    clases: 'bg-violet-50 text-violet-600 ring-violet-100',
  },
  {
    exts: ['zip', 'rar', '7z', 'tar', 'gz'],
    clases: 'bg-amber-50 text-amber-600 ring-amber-100',
  },
  {
    exts: ['dwg', 'dxf', 'skp', 'rvt', 'step', 'stp'],
    clases: 'bg-cyan-50 text-cyan-600 ring-cyan-100',
  },
  {
    exts: [
      'txt', 'md', 'sql', 'html', 'css', 'js', 'jsx', 'ts', 'tsx', 'py',
      'java', 'json', 'xml', 'c', 'cpp', 'sh',
    ],
    clases: 'bg-slate-100 text-slate-600 ring-slate-200',
  },
  {
    exts: ['mp3', 'wav', 'ogg', 'm4a', 'flac'],
    clases: 'bg-pink-50 text-pink-600 ring-pink-100',
  },
  {
    exts: ['mp4', 'webm', 'mov', 'avi', 'mkv'],
    clases: 'bg-fuchsia-50 text-fuchsia-600 ring-fuchsia-100',
  },
]

const GENERICO = 'bg-neutral-100 text-neutral-500 ring-neutral-200'

function extensionDe(nombre) {
  if (!nombre) return ''
  const partes = nombre.split('.')
  if (partes.length < 2) return ''
  return partes.pop().toLowerCase()
}

function IconoLink({ className = 'h-5 w-5' }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.8}
      stroke="currentColor"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M13.19 8.688a4.5 4.5 0 0 1 1.242 7.244l-4.5 4.5a4.5 4.5 0 0 1-6.364-6.364l1.757-1.757m13.35-.622 1.757-1.757a4.5 4.5 0 0 0-6.364-6.364l-4.5 4.5a4.5 4.5 0 0 0 1.242 7.244"
      />
    </svg>
  )
}

function IconoDocumento({ className = 'h-5 w-5' }) {
  return (
    <svg
      className={className}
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
  )
}

// tarjeta de 40px con la extensión del archivo, coloreada por categoría;
// los enlaces llevan glyph de link y los archivos sin extensión uno de
// documento genérico
function IconoItem({ item }) {
  if (item.type === 'link') {
    return (
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cft-durazno/30 text-cft-naranja ring-1 ring-cft-durazno/50">
        <IconoLink />
      </span>
    )
  }

  const ext = extensionDe(item.name)
  const categoria =
    CATEGORIAS.find((c) => c.exts.includes(ext))?.clases || GENERICO

  if (!ext) {
    return (
      <span
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 ${categoria}`}
      >
        <IconoDocumento />
      </span>
    )
  }

  return (
    <span
      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl px-1 ring-1 ${categoria}`}
      aria-hidden="true"
    >
      <span
        className={`truncate font-bold uppercase leading-none ${
          ext.length > 4 ? 'text-[8px]' : 'text-[10px]'
        }`}
      >
        {ext}
      </span>
    </span>
  )
}

export default IconoItem
