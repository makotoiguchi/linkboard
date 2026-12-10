'use client';

import { useState } from 'react';
import { Plus, Trash2, ArrowUp, ArrowDown, Save, ExternalLink, Check } from 'lucide-react';
import { loginAdmin, saveProfileAndLinks } from './actions';
import type { UserProfile } from '@/lib/db';

export default function AdminPage() {
  const [username, setUsername] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [links, setLinks] = useState<{ title: string; url: string }[]>([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');

    const res = await loginAdmin(username, pin);
    setLoading(false);

    if (res.error || !res.profile) {
      setError(res.error || 'Erro ao entrar.');
      return;
    }

    setProfile(res.profile);
    setLinks(res.profile.links.map((l) => ({ title: l.title, url: l.url })));
  }

  function addLink() {
    setLinks([...links, { title: '', url: '' }]);
  }

  function updateLink(index: number, field: 'title' | 'url', value: string) {
    const updated = [...links];
    updated[index][field] = value;
    setLinks(updated);
  }

  function removeLink(index: number) {
    setLinks(links.filter((_, i) => i !== index));
  }

  function moveLink(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= links.length) return;
    const updated = [...links];
    [updated[index], updated[target]] = [updated[target], updated[index]];
    setLinks(updated);
  }

  async function handleSave() {
    if (!profile) return;
    setSaving(true);
    setSaved(false);

    const res = await saveProfileAndLinks({
      username: profile.username,
      pin,
      name: profile.name,
      bio: profile.bio,
      avatar_url: profile.avatar_url,
      theme: profile.theme,
      links,
    });

    setSaving(false);
    if (res.success) {
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } else {
      alert(res.error || 'Erro ao salvar');
    }
  }

  // Tela de Login simples
  if (!profile) {
    return (
      <main className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center p-4">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-sm bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4"
        >
          <h1 className="text-xl font-bold">Painel LinkBoard</h1>
          <p className="text-xs text-zinc-400">
            Digite seu usuário e PIN para editar sua página.
          </p>

          {error && (
            <div className="text-xs text-red-400 bg-red-950/50 border border-red-900 p-2.5 rounded-lg">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs text-zinc-400 mb-1">Usuário</label>
            <input
              type="text"
              required
              placeholder="ex: makoto"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm focus:outline-none focus:border-zinc-600"
            />
          </div>

          <div>
            <label className="block text-xs text-zinc-400 mb-1">PIN</label>
            <input
              type="password"
              required
              placeholder="••••"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm focus:outline-none focus:border-zinc-600"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-lg bg-white text-zinc-950 font-medium text-sm hover:bg-zinc-200 transition disabled:opacity-50"
          >
            {loading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>
      </main>
    );
  }

  const isDark = profile.theme === 'dark';

  // Painel de Edição + Preview
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
      {/* Barra superior */}
      <header className="border-b border-zinc-800 px-6 py-4 flex items-center justify-between bg-zinc-900/50">
        <div className="flex items-center gap-3">
          <span className="font-bold">LinkBoard Admin</span>
          <a
            href={`/${profile.username}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-zinc-400 hover:text-white flex items-center gap-1 bg-zinc-800 px-2.5 py-1 rounded-md"
          >
            /{profile.username} <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-500 text-zinc-950 font-semibold text-sm hover:bg-emerald-400 transition disabled:opacity-50"
        >
          {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
          {saving ? 'Salvando...' : saved ? 'Salvo!' : 'Salvar Alterações'}
        </button>
      </header>

      {/* Conteúdo dividido */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2">
        {/* Coluna Esquerda: Formulário */}
        <div className="p-6 lg:p-10 space-y-8 border-b lg:border-b-0 lg:border-r border-zinc-800 overflow-y-auto">
          <section className="space-y-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">
              Perfil
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Nome de Exibição</label>
                <input
                  type="text"
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">Tema</label>
                <select
                  value={profile.theme}
                  onChange={(e) =>
                    setProfile({ ...profile, theme: e.target.value as 'dark' | 'light' })
                  }
                  className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-sm"
                >
                  <option value="dark">Escuro (Dark)</option>
                  <option value="light">Claro (Light)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs text-zinc-400 mb-1">Bio</label>
              <input
                type="text"
                value={profile.bio}
                onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs text-zinc-400 mb-1">URL da Foto de Perfil</label>
              <input
                type="text"
                value={profile.avatar_url}
                onChange={(e) => setProfile({ ...profile, avatar_url: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-sm"
              />
            </div>
          </section>

          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">
                Meus Links
              </h2>
              <button
                type="button"
                onClick={addLink}
                className="flex items-center gap-1 text-xs bg-zinc-800 hover:bg-zinc-700 px-3 py-1.5 rounded-lg transition"
              >
                <Plus className="w-3.5 h-3.5" /> Adicionar Link
              </button>
            </div>

            <div className="space-y-3">
              {links.map((link, index) => (
                <div
                  key={index}
                  className="p-4 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center gap-3"
                >
                  <div className="flex flex-col gap-1">
                    <button
                      type="button"
                      onClick={() => moveLink(index, -1)}
                      disabled={index === 0}
                      className="p-1 text-zinc-500 hover:text-white disabled:opacity-20"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveLink(index, 1)}
                      disabled={index === links.length - 1}
                      className="p-1 text-zinc-500 hover:text-white disabled:opacity-20"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex-1 space-y-2">
                    <input
                      type="text"
                      placeholder="Título (ex: Meu Instagram)"
                      value={link.title}
                      onChange={(e) => updateLink(index, 'title', e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-sm"
                    />
                    <input
                      type="text"
                      placeholder="URL (ex: https://instagram.com/...)"
                      value={link.url}
                      onChange={(e) => updateLink(index, 'url', e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-xs text-zinc-400"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => removeLink(index)}
                    className="p-2 text-zinc-500 hover:text-red-400 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}

              {links.length === 0 && (
                <p className="text-xs text-zinc-500 text-center py-6 border border-dashed border-zinc-800 rounded-xl">
                  Nenhum link ainda. Clique em "Adicionar Link" acima.
                </p>
              )}
            </div>
          </section>
        </div>

        {/* Coluna Direita: Preview em Tempo Real */}
        <div className="p-6 lg:p-10 flex flex-col items-center justify-center bg-zinc-900/30">
          <span className="text-xs text-zinc-500 mb-4 uppercase tracking-wider">
            Preview ao Vivo
          </span>

          <div
            className={`w-[320px] h-[600px] rounded-[2.5rem] border-4 border-zinc-800 p-6 overflow-y-auto shadow-2xl flex flex-col items-center text-center transition-colors ${
              isDark ? 'bg-zinc-950 text-zinc-100' : 'bg-zinc-50 text-zinc-900'
            }`}
          >
            {profile.avatar_url && (
              <img
                src={profile.avatar_url}
                alt={profile.name}
                className="w-20 h-20 rounded-full object-cover border border-zinc-500/30 mt-4 mb-3"
              />
            )}
            <h3 className="text-lg font-bold">{profile.name || 'Seu Nome'}</h3>
            <p
              className={`text-xs mt-1 ${
                isDark ? 'text-zinc-400' : 'text-zinc-600'
              }`}
            >
              {profile.bio}
            </p>

            <div className="w-full mt-6 flex flex-col gap-2.5">
              {links.map((link, idx) => (
                <div
                  key={idx}
                  className={`w-full py-3 px-4 rounded-xl text-xs font-medium flex items-center justify-between border ${
                    isDark
                      ? 'bg-zinc-900 border-zinc-800'
                      : 'bg-white border-zinc-200 shadow-sm'
                  }`}
                >
                  <span className="truncate">{link.title || 'Título do link'}</span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-50 shrink-0" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}