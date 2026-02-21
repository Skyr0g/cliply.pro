// 20 predefined avatar options users can choose from
// Each has a unique gradient and icon/emoji combo

export interface PredefinedAvatar {
  id: string;
  gradient: string; // tailwind gradient classes
  emoji: string;
  label: string;
}

export const PREDEFINED_AVATARS: PredefinedAvatar[] = [
  { id: 'av-fox', gradient: 'from-orange-500 to-amber-400', emoji: '🦊', label: 'Fox' },
  { id: 'av-cat', gradient: 'from-violet-500 to-purple-400', emoji: '🐱', label: 'Cat' },
  { id: 'av-dog', gradient: 'from-amber-500 to-yellow-400', emoji: '🐶', label: 'Dog' },
  { id: 'av-bear', gradient: 'from-stone-600 to-stone-400', emoji: '🐻', label: 'Bear' },
  { id: 'av-panda', gradient: 'from-slate-700 to-slate-400', emoji: '🐼', label: 'Panda' },
  { id: 'av-unicorn', gradient: 'from-pink-500 to-fuchsia-400', emoji: '🦄', label: 'Unicorn' },
  { id: 'av-dragon', gradient: 'from-emerald-600 to-green-400', emoji: '🐉', label: 'Dragon' },
  { id: 'av-robot', gradient: 'from-cyan-500 to-blue-400', emoji: '🤖', label: 'Robot' },
  { id: 'av-alien', gradient: 'from-lime-500 to-green-400', emoji: '👾', label: 'Alien' },
  { id: 'av-ghost', gradient: 'from-indigo-400 to-violet-300', emoji: '👻', label: 'Ghost' },
  { id: 'av-star', gradient: 'from-yellow-500 to-orange-400', emoji: '⭐', label: 'Star' },
  { id: 'av-fire', gradient: 'from-red-600 to-orange-500', emoji: '🔥', label: 'Fire' },
  { id: 'av-ocean', gradient: 'from-blue-600 to-cyan-400', emoji: '🌊', label: 'Ocean' },
  { id: 'av-moon', gradient: 'from-indigo-600 to-purple-500', emoji: '🌙', label: 'Moon' },
  { id: 'av-sun', gradient: 'from-yellow-400 to-amber-300', emoji: '☀️', label: 'Sun' },
  { id: 'av-rocket', gradient: 'from-slate-600 to-blue-500', emoji: '🚀', label: 'Rocket' },
  { id: 'av-diamond', gradient: 'from-sky-400 to-cyan-300', emoji: '💎', label: 'Diamond' },
  { id: 'av-lightning', gradient: 'from-yellow-500 to-amber-500', emoji: '⚡', label: 'Lightning' },
  { id: 'av-leaf', gradient: 'from-green-500 to-emerald-400', emoji: '🍀', label: 'Leaf' },
  { id: 'av-crystal', gradient: 'from-fuchsia-500 to-pink-400', emoji: '🔮', label: 'Crystal' },
];

// Check if an avatar_url is a predefined avatar ID
export const isPredefinedAvatar = (url: string | null): boolean => {
  if (!url) return false;
  return url.startsWith('av-');
};

export const getPredefinedAvatar = (id: string): PredefinedAvatar | undefined => {
  return PREDEFINED_AVATARS.find(a => a.id === id);
};
