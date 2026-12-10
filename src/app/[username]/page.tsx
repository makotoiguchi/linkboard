import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { getUserProfile } from '@/lib/db';
import { sanitizeUrl } from '@/lib/security';
import { TrackedLink } from '@/components/TrackedLink';

interface PageProps {
  params: Promise<{ username: string }>;
}

async function ProfileContent({ params }: PageProps) {
  const { username } = await params;
  const user = await getUserProfile(username);

  if (!user) {
    notFound();
  }

  const isDark = user.theme === 'dark';
  const safeAvatar = user.avatar_url ? sanitizeUrl(user.avatar_url) : null;

  return (
    <main
      className={`min-h-screen flex flex-col items-center px-4 py-16 transition-colors ${
        isDark ? 'bg-zinc-950 text-zinc-100' : 'bg-zinc-50 text-zinc-900'
      }`}
    >
      <div className="w-full max-w-md flex flex-col items-center text-center">
        {safeAvatar && (
          <img
            src={safeAvatar}
            alt={user.name}
            className="w-24 h-24 rounded-full object-cover border-2 border-zinc-500/30 mb-4 shadow-md"
          />
        )}

        <h1 className="text-2xl font-bold tracking-tight">{user.name}</h1>
        <p
          className={`mt-2 text-sm max-w-xs ${
            isDark ? 'text-zinc-400' : 'text-zinc-600'
          }`}
        >
          {user.bio}
        </p>

        <div className="w-full mt-8 flex flex-col gap-3">
          {user.links.map((link) => {
            const safeHref = sanitizeUrl(link.url);
            if (!safeHref) return null;

            return (
              <TrackedLink
                key={link.id}
                id={link.id}
                title={link.title}
                url={safeHref}
                isDark={isDark}
              />
            );
          })}
        </div>

        <footer className="mt-16 text-xs opacity-40">LinkBoard</footer>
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