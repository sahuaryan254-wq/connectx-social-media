export default function Avatar({ src, username = "U", size = "md" }) {
  const sizes = {
    sm: "h-8 w-8 text-xs",
    md: "h-10 w-10 text-sm",
    lg: "h-14 w-14 text-base",
    xl: "h-24 w-24 sm:h-32 sm:w-32 text-2xl",
  };
  const cls = sizes[size] || sizes.md;

  if (src) {
    return (
      <img
        src={src}
        alt={username}
        className={`${cls} rounded-full object-cover shrink-0`}
      />
    );
  }

  return (
    <div
      className={`${cls} rounded-full ig-ring text-white font-bold flex items-center justify-center shrink-0 uppercase shadow-sm`}
    >
      {username.slice(0, 2)}
    </div>
  );
}
