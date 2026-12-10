'use server';

import { revalidatePath } from 'next/cache';
import { sql, getUserProfile } from '@/lib/db';
import { hashPin, verifyPin, sanitizeUrl } from '@/lib/security';

export async function loginAdmin(username: string, pin: string) {
  const users = await sql`
    SELECT username, pin FROM users
    WHERE LOWER(username) = LOWER(${username.trim()})
    LIMIT 1
  `;

  if (users.length === 0 || !verifyPin(pin.trim(), users[0].pin)) {
    return { error: 'Usuário ou PIN inválido.' };
  }

  const profile = await getUserProfile(users[0].username);
  return { profile };
}

export async function saveProfileAndLinks(data: {
  username: string;
  pin: string;
  newPin?: string;
  name: string;
  bio: string;
  avatar_url: string;
  theme: 'dark' | 'light';
  links: { id?: number; title: string; url: string; clicks?: number }[];
}) {
  const users = await sql`
    SELECT id, username, pin FROM users
    WHERE LOWER(username) = LOWER(${data.username.trim()})
    LIMIT 1
  `;

  if (users.length === 0 || !verifyPin(data.pin.trim(), users[0].pin)) {
    return { error: 'Não autorizado.' };
  }

  const userId = users[0].id;
  const realUsername = users[0].username;

  // Valida avatar (vazio permitido; caso contrário, só http/https)
  const cleanAvatar = data.avatar_url.trim()
    ? sanitizeUrl(data.avatar_url)
    : '';
  if (data.avatar_url.trim() && !cleanAvatar) {
    return { error: 'URL do avatar inválida. Use http:// ou https://.' };
  }

  // Migra PIN legado para hash ou aplica novo PIN se informado
  const pinToStore = data.newPin?.trim()
    ? hashPin(data.newPin.trim())
    : users[0].pin.includes(':')
      ? users[0].pin
      : hashPin(data.pin.trim());

  const cleanName = data.name.trim().slice(0, 100) || realUsername;
  const cleanBio = data.bio.trim().slice(0, 300);

  await sql`
    UPDATE users
    SET name = ${cleanName},
        bio = ${cleanBio},
        avatar_url = ${cleanAvatar ?? ''},
        theme = ${data.theme},
        pin = ${pinToStore}
    WHERE id = ${userId}
  `;

  // Mapa de cliques existentes para não perder histórico ao salvar
  const existingLinks = await sql`
    SELECT id, url, COALESCE(clicks, 0)::int AS clicks
    FROM links
    WHERE user_id = ${userId}
  `;
  const clicksById = new Map<number, number>();
  const clicksByUrl = new Map<string, number>();
  for (const row of existingLinks) {
    clicksById.set(row.id, row.clicks);
    clicksByUrl.set(row.url, Math.max(clicksByUrl.get(row.url) ?? 0, row.clicks));
  }

  // Valida todos os links antes de regravar
  const validatedLinks: { title: string; url: string; clicks: number }[] = [];
  for (const link of data.links) {
    const title = link.title.trim();
    if (!title && !link.url.trim()) continue;

    const safeUrl = sanitizeUrl(link.url);
    if (!safeUrl) {
      return {
        error: `URL inválida no link "${title || 'sem título'}". Use http:// ou https://.`,
      };
    }

    const preservedClicks =
      (link.id && clicksById.get(link.id)) ??
      clicksByUrl.get(safeUrl) ??
      link.clicks ??
      0;

    validatedLinks.push({
      title: (title || safeUrl).slice(0, 100),
      url: safeUrl,
      clicks: preservedClicks,
    });
  }

  await sql`DELETE FROM links WHERE user_id = ${userId}`;

  for (let i = 0; i < validatedLinks.length; i++) {
    const item = validatedLinks[i];
    await sql`
      INSERT INTO links (user_id, title, url, position, clicks)
      VALUES (${userId}, ${item.title}, ${item.url}, ${i}, ${item.clicks})
    `;
  }

  revalidatePath(`/${realUsername}`);
  const updatedProfile = await getUserProfile(realUsername);
  return { success: true, profile: updatedProfile };
}

export async function registerLinkClick(linkId: number) {
  if (!Number.isInteger(linkId) || linkId <= 0) return;

  await sql`
    UPDATE links
    SET clicks = COALESCE(clicks, 0) + 1
    WHERE id = ${linkId}
  `;
}