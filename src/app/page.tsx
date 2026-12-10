import Link from 'next/link';

export default function Home() {
  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col items-center justify-center p-6">
      <div className="max-w-md w-full text-center space-y-6">
        <h1 className="text-3xl font-bold tracking-tight">LinkBoard</h1>
        <p className="text-zinc-400 text-sm">
          Selecione um perfil para visualizar ou acesse o painel para editar.
        </p>

        <div className="flex flex-col gap-3 pt-2">
          <Link
            href="/makoto"
            className="w-full py-3 px-4 rounded-xl bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 transition font-medium"
          >
            Ver perfil: /makoto
          </Link>
          <Link
            href="/usuario2"
            className="w-full py-3 px-4 rounded-xl bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 transition font-medium"
          >
            Ver perfil: /usuario2
          </Link>
        </div>
      </div>
    </main>
  );
}