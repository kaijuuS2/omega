interface BadgeProps {
  color?: 'green' | 'yellow' | 'red' | 'blue' | 'gray' | 'purple';
  children: React.ReactNode;
  size?: 'sm' | 'md';
}

const colorClasses = {
  green:  'bg-green-100 text-green-700',
  yellow: 'bg-amber-100 text-amber-700',
  red:    'bg-red-100 text-red-700',
  blue:   'bg-blue-100 text-blue-700',
  gray:   'bg-gray-100 text-gray-600',
  purple: 'bg-purple-100 text-purple-700',
};

export function Badge({ color = 'gray', children, size = 'sm' }: BadgeProps) {
  return (
    <span className={[
      'inline-flex items-center font-medium rounded-full',
      size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm',
      colorClasses[color],
    ].join(' ')}>
      {children}
    </span>
  );
}
