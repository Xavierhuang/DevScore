import { getScoreBarColor } from '@/lib/scoring';

interface ScoreProgressProps {
  score: number;
  maxScore?: number;
  showLabels?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function ScoreProgress({ score, maxScore = 15, showLabels = false, size = 'md' }: ScoreProgressProps) {
  const percentage = (score / maxScore) * 100;
  const barColor = getScoreBarColor(score);
  
  const heightClasses = {
    sm: 'h-2',
    md: 'h-3',
    lg: 'h-4'
  };

  return (
    <div className="w-full">
      <div className={`w-full bg-muted rounded-full overflow-hidden ${heightClasses[size]}`}>
        <div
          className={`${barColor} ${heightClasses[size]} rounded-full transition-all duration-500 ease-out`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      {showLabels && (
        <div className="flex justify-between mt-1 text-xs text-muted-foreground">
          <span>Low Risk</span>
          <span>High Risk</span>
        </div>
      )}
    </div>
  );
}
