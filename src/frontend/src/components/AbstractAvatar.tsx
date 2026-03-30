interface AbstractAvatarProps {
  name: string;
  tags: string[];
  size?: number;
  gradientFrom?: string;
  gradientTo?: string;
  gradientVia?: string;
  className?: string;
}

export function AbstractAvatar({
  name,
  tags,
  size = 64,
  gradientFrom,
  gradientTo,
  gradientVia,
  className = "",
}: AbstractAvatarProps) {
  const defaultGradients = [
    { from: "oklch(0.65 0.20 200)", to: "oklch(0.55 0.18 155)" },
    { from: "oklch(0.55 0.20 290)", to: "oklch(0.45 0.18 265)" },
    { from: "oklch(0.65 0.22 340)", to: "oklch(0.55 0.20 295)" },
    { from: "oklch(0.70 0.20 55)", to: "oklch(0.58 0.22 35)" },
    { from: "oklch(0.62 0.22 18)", to: "oklch(0.55 0.20 355)" },
  ];

  const hash = name.charCodeAt(0) + tags.length * 7;
  const defaultGrad = defaultGradients[hash % defaultGradients.length];
  const from = gradientFrom ?? defaultGrad.from;
  const to = gradientTo ?? defaultGrad.to;
  const via = gradientVia;

  const initial = name.charAt(0).toUpperCase();
  const id = `grad-${name.replace(/\s/g, "-")}`;

  const shapes = tags.slice(0, 3).map((tag, i) => ({
    key: tag,
    cx: 40 + (i - 1) * 25,
    cy: 40 + Math.sin(i * 2.1) * 15,
    r: 18 - i * 3,
  }));

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      className={className}
      role="img"
      aria-label={`${name}'s avatar`}
      style={{ flexShrink: 0 }}
    >
      <defs>
        <linearGradient id={id} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={from} />
          {via && <stop offset="50%" stopColor={via} />}
          <stop offset="100%" stopColor={to} />
        </linearGradient>
        <clipPath id={`clip-${id}`}>
          <circle cx="40" cy="40" r="40" />
        </clipPath>
      </defs>
      <circle cx="40" cy="40" r="40" fill={`url(#${id})`} />
      {shapes.map((s) => (
        <circle
          key={s.key}
          cx={s.cx}
          cy={s.cy}
          r={s.r}
          fill="white"
          opacity={0.1}
          clipPath={`url(#clip-${id})`}
        />
      ))}
      <text
        x="40"
        y="40"
        textAnchor="middle"
        dominantBaseline="central"
        fontSize="24"
        fontWeight="700"
        fill="white"
        opacity="0.9"
        fontFamily="BricolageGrotesque, Inter, sans-serif"
      >
        {initial}
      </text>
    </svg>
  );
}
