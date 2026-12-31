import React, { useState, useEffect } from 'react';
import { getUserAvatarUrl, getUserInitials } from '../utils/avatar';

const UserAvatar = ({ user, alt, className = 'w-10 h-10 rounded-full', fallbackClassName = 'bg-[#1D4ED8] text-white font-semibold text-xs' }) => {
  const src = getUserAvatarUrl(user);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [src]);

  if (imgError) {
    return (
      <div className={`${className} ${fallbackClassName} flex items-center justify-center shrink-0 select-none`}>
        {getUserInitials(user)}
      </div>
    );
  }

  return (
    <div className={`${className} overflow-hidden bg-[#EEF1F6] shrink-0`}>
      <img
        src={src}
        alt={alt ?? (user?.fullname?.firstname || user?.name || '')}
        onError={() => setImgError(true)}
        className="w-full h-full object-cover"
      />
    </div>
  );
};

export default UserAvatar;
