export default function Avatar({ src, username = "U", size = "md" }) {
  const sizes = {
    sm: "h-8 w-8 text-xs",
    md: "h-10 w-10 text-sm",
    lg: "h-16 w-16 text-xl",
    xl: "h-24 w-24 text-2xl",
  };
  const cls = sizes[size] || sizes.md;

  if (src) {
    return (
      <img
        src={src}
        alt={username}
        className={`${cls} rounded-full object-cover ring-2 ring-indigo-500/50 shrink-0`}
      />
    );
  }

  return (
    <div
      className={`${cls} rounded-full bg-gradient-to-br from-indigo-500 via-purple-500 to-cyan-500 text-white font-bold flex items-center justify-center shrink-0 uppercase shadow-sm`}
    >
      {username.slice(0, 2)}
    </div>
  );
}
