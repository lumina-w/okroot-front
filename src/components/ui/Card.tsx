import { cn } from '@/lib/utils';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  padding?: string;
  onClick?: () => void;
  as?: React.ElementType;
}

export function Card({
  children,
  className,
  padding = 'p-4',
  onClick,
  as: Tag = 'div',
}: CardProps) {
  return (
    <Tag
      onClick={onClick}
      className={cn(
        'bg-white rounded-xl border-hairline',
        padding,
        onClick && 'cursor-pointer active:scale-[0.99] transition-transform duration-[150ms]',
        className,
      )}
    >
      {children}
    </Tag>
  );
}
