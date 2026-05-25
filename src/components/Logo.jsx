export default function Logo({ className = '', size = 'md' }) {
  const scale = size === 'lg' ? 1.4 : size === 'sm' ? 0.75 : 1

  return (
    <div className={`flex flex-col items-center ${className}`} style={{ transform: `scale(${scale})` }}>
      <svg
        viewBox="0 0 64 64"
        className="h-14 w-14 drop-shadow-sm"
        aria-hidden
      >
        <defs>
          <linearGradient id="logoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#c8daf0" />
            <stop offset="40%" stopColor="#7eb8ff" />
            <stop offset="70%" stopColor="#a898e8" />
            <stop offset="100%" stopColor="#6a8ab8" />
          </linearGradient>
        </defs>
        <path
          d="M12 52 L32 8 L52 52"
          fill="none"
          stroke="url(#logoGrad)"
          strokeWidth="5"
          strokeLinejoin="round"
        />
        <path
          d="M18 42 Q32 28 46 42"
          fill="none"
          stroke="url(#logoGrad)"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M8 38 L56 22"
          fill="none"
          stroke="url(#logoGrad)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
      <span className="mt-1 text-[10px] font-semibold tracking-[0.35em] text-neu-dark-text uppercase">
        Aurora Digital
      </span>
    </div>
  )
}
