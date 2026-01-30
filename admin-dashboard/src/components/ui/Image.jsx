import { useState } from 'react';

const Image = ({ src, alt, fallbackText, className = "h-10 w-10 rounded-full object-cover", fallbackClassName = "h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center" }) => {
  const [imageError, setImageError] = useState(false);

  if (!src || imageError) {
    return (
      <div className={fallbackClassName}>
        <span className="text-sm font-medium text-gray-700">
          {fallbackText?.charAt(0) || '?'}
        </span>
      </div>
    );
  }

  return (
    <img 
      src={src} 
      alt={alt}
      className={className}
      onError={() => setImageError(true)}
    />
  );
};

export default Image; 