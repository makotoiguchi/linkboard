import { neon } from '@neondatabase/serverless';

export const sql = neon(process.env.DATABASE_URL!);

export interface LinkItem {
  id: number;
  title: string;
  url: string;
  position: number;
  clicks: number;
}

export interface UserProfile {
  id: number;
  username: string;
  name: string;
  bio: string;
  avatar_url: string;
  theme: 'dark' | 'light';
  links: LinkItem[];
}

export async function getUserProfile(username: string): Promise<UserProfile | null> {
  const users = await sql`
    SELECT id, username, name, bio, avatar_url, theme
    FROM users
    WHERE LOWER(username) = LOWER(${username})
    LIMIT 1
  `;

  if (users.length === 0) return null;

  const user = users[0];
  const links = await sql`
    SELECT id, title, url, position, COALESCE(clicks, 0)::int AS clicks
    FROM links
    WHERE user_id = ${user.id}
    ORDER BY position ASC, id ASC
  `;

  return {
    id: user.id,
    username: user.username,
    name: user.name,
    bio: user.bio || '',
    avatar_url: user.avatar_url || '',
    theme: (user.theme as 'dark' | 'light') || 'dark',
    links: links as LinkItem[],
  };
}