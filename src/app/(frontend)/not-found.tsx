export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[50vh] max-w-2xl flex-col items-center justify-center px-8 py-16 text-center">
      <h1 className="text-3xl font-semibold">Page introuvable</h1>
      <p className="mt-4 text-zinc-600">Cette page n'existe pas ou n'est plus disponible.</p>
      <a className="mt-6 font-medium underline" href={process.env.NEXT_PUBLIC_BASE_PATH ? `${process.env.NEXT_PUBLIC_BASE_PATH}/` : "/"}>Retour à l'accueil</a>
    </main>
  )
}
