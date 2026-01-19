import { Building2, MapPin, DollarSign, User, Clock } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RiskBadge } from './RiskBadge';
import { ScoreProgress } from './ScoreProgress';
import { formatDistanceToNow } from 'date-fns';
import { useNavigate } from 'react-router-dom';

interface DealCardProps {
  id: string;
  name: string;
  location: string;
  assetType: string;
  totalCost: number;
  unitCount?: number;
  totalScore: number;
  developerName?: string;
  priorProjects?: number;
  createdAt: string;
}

export function DealCard({
  id,
  name,
  location,
  assetType,
  totalCost,
  unitCount,
  totalScore,
  developerName,
  priorProjects,
  createdAt
}: DealCardProps) {
  const navigate = useNavigate();

  const formatCurrency = (amount: number) => {
    if (amount >= 1000000) {
      return `$${(amount / 1000000).toFixed(1)}M`;
    }
    return `$${(amount / 1000).toFixed(0)}K`;
  };

  return (
    <Card className="card-hover cursor-pointer overflow-hidden border border-slate-200 hover:border-teal-400 bg-white shadow-sm hover:shadow-lg transition-all duration-300" onClick={() => navigate(`/deal/${id}`)}>
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-lg font-semibold text-slate-900 mb-1">{name}</h3>
            <div className="flex items-center gap-1 text-slate-600 text-sm">
              <MapPin className="w-3.5 h-3.5" />
              <span>{location}</span>
              <span className="mx-1">•</span>
              <Building2 className="w-3.5 h-3.5" />
              <span>{assetType}</span>
            </div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold font-mono text-teal-600">{totalScore.toFixed(0)}/15</div>
          </div>
        </div>

        <div className="mb-4">
          <RiskBadge score={totalScore} size="sm" />
        </div>

        <ScoreProgress score={totalScore} size="sm" />

        <div className="mt-4 pt-4 border-t border-slate-200 grid grid-cols-2 gap-4 text-sm">
          <div className="flex items-center gap-2 text-slate-600">
            <DollarSign className="w-4 h-4" />
            <span>{formatCurrency(totalCost)}</span>
            {unitCount && <span className="text-xs">• {unitCount} units</span>}
          </div>
          {developerName && (
            <div className="flex items-center gap-2 text-slate-600">
              <User className="w-4 h-4" />
              <span>{developerName}</span>
              {priorProjects !== undefined && <span className="text-xs">({priorProjects} deals)</span>}
            </div>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between">
          <div className="flex items-center gap-1 text-xs text-slate-500">
            <Clock className="w-3 h-3" />
            <span>Shared {formatDistanceToNow(new Date(createdAt))} ago</span>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={(e) => { e.stopPropagation(); }} className="border-slate-300 text-slate-700 hover:bg-slate-50">
              Pass
            </Button>
            <Button size="sm" onClick={(e) => { e.stopPropagation(); navigate(`/deal/${id}`); }} className="bg-teal-600 hover:bg-teal-700 text-white">
              View Details
            </Button>
            <Button variant="outline" size="sm" onClick={(e) => { e.stopPropagation(); }} className="border-slate-300 text-slate-700 hover:bg-slate-50">
              Request Meeting
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
