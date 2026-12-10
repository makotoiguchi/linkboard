import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { ExternalLink } from 'lucide-react';
import { MOCK_USERS } from '@/lib/mock-data';

interface PageProps {
  params: Promise<{ username: string }>;
}

async function ProfileContent({ params }: PageProps) {
  const { username } = await params;
  const user = MOCK_USERS[username.toLowerCase()];

  if (!user) {
    notFound();
  }

  const isDark = user.theme === 'dark';

  return (
    <main
      className={`min-h-screen flex flex-col items-center px-4 py-16 transition-colors ${
        isDark ? 'bg-zinc-950 text-zinc-100' : 'bg-zinc-50 text-zinc-900'
      }`}
    >
      <div className="w-full max-w-md flex flex-col items-center text-center">
        {/* Foto de Perfil */}
        <img
          src={user.avatarUrl}
          alt={user.name}
          className="w-24 h-24 rounded-full object-cover border-2 border-zinc-500/30 mb-4 shadow-md"
        />

        {/* Nome e Bio */}
        <h1 className="text-2xl font-bold tracking-tight">{user.name}</h1>
        <p
          className={`mt-2 text-sm max-w-xs ${
            isDark ? 'text-zinc-400' : 'text-zinc-600'
          }`}
        >
          {user.bio}
        </p>

        {/* Lista de Links */}
        <div className="w-full mt-8 flex flex-col gap-3">
          {user.links.map((link) => (
            <a
              key={link.id}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`group w-full py-4 px-5 rounded-xl font-medium flex items-center justify-between transition-all duration-200 border ${
                isDark
                  ? 'bg-zinc-900/90 border-zinc-800 hover:bg-zinc-800 hover:scale-[1.01]'
                  : 'bg-white border-zinc-200 shadow-sm hover:border-zinc-300 hover:scale-[1.01]'
              }`}
            >
              <span>{link.title}</span>
              <ExternalLink className="w-4 h-4 opacity-50 group-hover:opacity-100 transition-opacity" />
            </a>
          ))}
        </div>

        {/* Rodapé discreto */}
        <footer className="mt-16 text-xs opacity-40">
          LinkBoard
        </footer>
      </div>
    </main>
  );
}

export default function UserProfilePage({ params }: PageProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-zinc-400 text-sm">
          Carregando perfil...
        </div>
      }
    >
      <ProfileContent params={params} />
    </Suspense>
  );
}