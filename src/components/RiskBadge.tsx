import { getRiskLevel } from '@/lib/scoring';

interface RiskBadgeProps {
  score: number;
  size?: 'sm' | 'md' | 'lg';
}

export function RiskBadge({ score, size = 'md' }: RiskBadgeProps) {
  const risk = getRiskLevel(score);
  
  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-3 py-1 text-sm',
    lg: 'px-4 py-2 text-base'
  };

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full font-medium ${risk.bgColor} ${sizeClasses[size]}`}>
      <span>{risk.icon}</span>
      <span>{risk.label}</span>
    </span>
  );
}
