interface BrandMarkProps {
  size?: number;
  className?: string;
}

export function BrandMark({ size = 56, className }: BrandMarkProps) {
  return (
    <img
      src={`${import.meta.env.BASE_URL}images/logo.webp`}
      alt="Root"
      width={size}
      height={size}
      className={className}
      style={{
        width: size,
        height: size,
        objectFit: "contain",
        flexShrink: 0,
      }}
    />
  );
}
