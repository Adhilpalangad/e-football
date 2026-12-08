import { useState, useEffect } from 'react';

const SIZE_CLASSES = {
  xs: 'h-6 w-6 text-[10px]',
  sm: 'h-8 w-8 text-xs',
  md: 'h-11 w-11 text-sm',
  lg: 'h-14 w-14 text-base',
  xl: 'h-20 w-20 text-xl',
  '2xl': 'h-24 w-24 text-2xl',
};

export default function PlayerAvatar({
  name,
  size = 'md',
  className = '',
  ringClass = 'ring-1 ring-zinc-200',
  dark = false,
}) {
  const [extIndex, setExtIndex] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setExtIndex(0);
    setFailed(false);
  }, [name]);

  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;
  const initials = name ? name.slice(0, 2).toUpperCase() : '?';

  if (!name) {
    return (
      <div
        className={`inline-flex shrink-0 items-center justify-center rounded-full border border-dashed ${
          dark
            ? 'border-zinc-700 bg-zinc-900 text-zinc-500'
            : 'border-zinc-300 bg-zinc-100 text-zinc-400'
        } font-display font-bold tracking-wider ${sizeClass} ${className}`}
        aria-label="TBD Player"
      >
        ?
      </div>
    );
  }

  const lower = name.toLowerCase();
  const candidates = [
    `/players/${name}.jpg`,
    `/players/${name}.jpeg`,
    `/players/${lower}.jpg`,
    `/players/${lower}.jpeg`,
    `/players/${name}.png`,
    `/players/${lower}.png`,
    `/players/${name}.webp`,
    `/players/${lower}.webp`,
  ];
  const src = candidates[extIndex];

  const handleError = () => {
    if (extIndex < candidates.length - 1) {
      setExtIndex((prev) => prev + 1);
    } else {
      setFailed(true);
    }
  };

  if (failed) {
    return (
      <div
        className={`inline-flex shrink-0 items-center justify-center rounded-full font-display font-bold tracking-wider select-none ${
          dark
            ? 'bg-zinc-800 text-zinc-200 ring-1 ring-zinc-700'
            : 'bg-zinc-900 text-white ' + ringClass
        } ${sizeClass} ${className}`}
        title={name}
      >
        {initials}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      onError={handleError}
      className={`shrink-0 rounded-full object-cover object-top bg-zinc-200 ${ringClass} ${sizeClass} ${className}`}
    />
  );
}

