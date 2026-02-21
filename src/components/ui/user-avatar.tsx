import { isPredefinedAvatar, getPredefinedAvatar } from '@/data/avatarLibrary';

interface UserAvatarProps {
  avatarUrl: string | null;
  displayName: string | null;
  email?: string | null;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeClasses = {
  sm: 'h-7 w-7 text-xs',
  md: 'h-11 w-11 text-sm',
  lg: 'h-16 w-16 text-xl',
};

export const UserAvatar = ({ avatarUrl, displayName, email, size = 'md', className = '' }: UserAvatarProps) => {
  const sizeClass = sizeClasses[size];

  // Predefined emoji avatar
  if (avatarUrl && isPredefinedAvatar(avatarUrl)) {
    const avatar = getPredefinedAvatar(avatarUrl);
    if (avatar) {
      return (
        <div className={`flex items-center justify-center rounded-full bg-gradient-to-br ${avatar.gradient} select-none ${sizeClass} ${className}`}>
          <span className={size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-sm' : 'text-lg'}>{avatar.emoji}</span>
        </div>
      );
    }
  }

  // Custom uploaded image
  if (avatarUrl && !isPredefinedAvatar(avatarUrl)) {
    return (
      <img
        src={avatarUrl}
        alt={displayName || 'User avatar'}
        className={`rounded-full border-2 border-background object-cover ${sizeClass} ${className}`}
      />
    );
  }

  // Default: initial from display name or email
  const initial = displayName
    ? displayName.charAt(0).toUpperCase()
    : email
      ? email.charAt(0).toUpperCase()
      : 'U';

  return (
    <div className={`flex items-center justify-center rounded-full bg-gradient-to-br from-primary to-accent text-primary-foreground font-bold select-none ${sizeClass} ${className}`}>
      {initial}
    </div>
  );
};
