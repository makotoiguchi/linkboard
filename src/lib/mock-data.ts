export interface LinkItem {
  id: string;
  title: string;
  url: string;
}

export interface UserProfile {
  username: string;
  name: string;
  bio: string;
  avatarUrl: string;
  theme: 'dark' | 'light';
  links: LinkItem[];
}

export const MOCK_USERS: Record<string, UserProfile> = {
  makoto: {
    username: 'makoto',
    name: 'Makoto Iguchi',
    bio: 'Desenvolvedor & Criador do LinkBoard',
    avatarUrl: 'https://github.com/makotoiguchi.png',
    theme: 'dark',
    links: [
      { id: '1', title: 'Meu GitHub', url: 'https://github.com/makotoiguchi' },
      { id: '2', title: 'LinkedIn', url: 'https://linkedin.com' },
      { id: '3', title: 'Portfólio', url: 'https://linkboard-three.vercel.app' },
    ],
  },
  usuario2: {
    username: 'usuario2',
    name: 'Segundo Usuário',
    bio: 'Bem-vindo à minha página de links!',
    avatarUrl: 'https://github.com/vercel.png',
    theme: 'light',
    links: [
      { id: '1', title: 'Instagram', url: 'https://instagram.com' },
      { id: '2', title: 'YouTube', url: 'https://youtube.com' },
    ],
  },
};