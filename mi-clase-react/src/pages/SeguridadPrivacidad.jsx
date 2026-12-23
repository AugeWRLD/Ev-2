function SeguridadPrivacidad({ alCerrarSesion }) {
  return (
    <section className="mx-auto max-w-2xl">
      <header className="mb-6">
        <p className="text-sm font-medium text-cft-naranja">Tu cuenta</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-cft-carbon">
          Seguridad y privacidad
        </h1>
        <p className="mt-2 text-sm text-neutral-600">
          Revisa cómo administrar el acceso a tu cuenta.
        </p>
      </header>

      <div className="space-y-4">
        <article className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="font-semibold text-cft-carbon">Tu sesión</h2>
          <p className="mt-2 text-sm leading-6 text-neutral-600">
            Tu sesión se mantiene en este dispositivo para que no tengas que
            iniciar sesión cada vez que vuelvas. Al cerrar sesión, se elimina
            de este dispositivo el token de acceso guardado.
          </p>
          <button
            type="button"
            onClick={alCerrarSesion}
            className="mt-4 rounded-full border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-100"
          >
            Cerrar sesión en este dispositivo
          </button>
        </article>

        <article className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="font-semibold text-cft-carbon">Contraseña y datos</h2>
          <p className="mt-2 text-sm leading-6 text-neutral-600">
            Por ahora, el servicio no permite cambiar la contraseña ni
            administrar opciones de privacidad desde la aplicación.
          </p>
        </article>
      </div>
    </section>
  )
}

export default SeguridadPrivacidad
