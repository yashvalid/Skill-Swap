export const AVATAR_STYLES = [
  { id: 'avataaars', label: 'Classic' },
  { id: 'notionists', label: 'Sketch' },
  { id: 'lorelei', label: 'Portrait' },
  { id: 'micah', label: 'Editorial' },
  { id: 'personas', label: 'Studio' },
  { id: 'bottts', label: 'Bot' },
  { id: 'thumbs', label: 'Playful' },
  { id: 'initials', label: 'Initials' },
];

export const AVATAR_BG_COLORS = [
  { hex: '', label: 'Default' },
  { hex: 'EFF4FF', label: 'Cobalt Tint' },
  { hex: 'EEFBF9', label: 'Pine Tint' },
  { hex: 'ECFDF5', label: 'Emerald Tint' },
  { hex: 'FFFBEB', label: 'Amber Tint' },
  { hex: 'F3E8FF', label: 'Lavender' },
  { hex: 'FFE4E6', label: 'Rose' },
  { hex: 'E2E8F0', label: 'Cool Slate' },
];

export const buildDicebearUrl = ({ style = 'avataaars', seed = 'User', backgroundColor = '' } = {}) => {
  const safeStyle = AVATAR_STYLES.some((s) => s.id === style) ? style : 'avataaars';
  const safeSeed = encodeURIComponent((seed || 'User').trim() || 'User');
  const bg = (backgroundColor || '').replace(/^#/, '').trim();
  const params = new URLSearchParams();
  if (/^[0-9a-fA-F]{6}$/.test(bg)) {
    params.set('backgroundColor', bg);
  }
  const query = params.toString();
  return `https://api.dicebear.com/7.x/${safeStyle}/svg?seed=${safeSeed}${query ? `&${query}` : ''}`;
};

export const getUserAvatarUrl = (user) => {
  if (user?.profilePicture) {
    return user.profilePicture;
  }
  const defaultSeed =
    user?.avatar?.seed ||
    user?.fullname?.firstname ||
    user?.name ||
    'User';
  return buildDicebearUrl({
    style: user?.avatar?.style || 'avataaars',
    seed: defaultSeed,
    backgroundColor: user?.avatar?.backgroundColor || '',
  });
};

export const getUserInitials = (user) => {
  if (user?.fullname?.firstname) {
    return `${user.fullname.firstname[0] || ''}${user.fullname.lastname?.[0] || ''}`.toUpperCase() || 'U';
  }
  if (user?.name) {
    return user.name
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase() || 'U';
  }
  return 'U';
};
