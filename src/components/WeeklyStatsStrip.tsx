import type { WeeklyStats } from '../domain/types';

interface WeeklyStatsStripProps {
  stats: WeeklyStats;
}

export function WeeklyStatsStrip({ stats }: WeeklyStatsStripProps) {
  return (
    <div className="stats-strip" aria-label="Thống kê 7 ngày qua">
      {stats.days.map((d) => {
        const isFull = d.due > 0 && d.completed >= d.due;
        const isPartial = d.completed > 0 && !isFull;
        return (
          <div key={d.date} className="stat-day">
            <span>{d.label}</span>
            <div className={`stat-dot ${isFull ? 'full' : isPartial ? 'partial' : ''}`}>
              {d.completed > 0 ? d.completed : ''}
            </div>
          </div>
        );
      })}
    </div>
  );
}
