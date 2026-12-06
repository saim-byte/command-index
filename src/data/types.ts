export type PlatformId = 'linux' | 'windows' | 'macos' | 'all';

export type CategoryId =
  | 'files'
  | 'system'
  | 'networking'
  | 'users'
  | 'packages'
  | 'devtools'
  | 'git'
  | 'github'
  | 'data'
  | 'linux'
  | 'windows'
  | 'macos'
  | 'kali';

export type Row = [
  command: string,
  what: string,
  platform?: PlatformId,
  shell?: string,
  admin?: 'admin',
];

export interface CommandEntry {
  id: string;
  command: string;
  what: string;
  platform: PlatformId;
  shell: string;
  category: CategoryId;
  admin: boolean;
}
