import type { Habit, WeeklyStats } from '../domain/types';
import { WeeklyStatsStrip } from './WeeklyStatsStrip';

const CATEGORY_LABEL: Record<Habit['category'], string> = {
  body: 'Luyện thể',
  mind: 'Tâm pháp',
  wisdom: 'Tàng kinh',
  spirit: 'Linh hồn',
};

interface TechniqueListProps {
  habits: Habit[];
  completedHabitIds: Set<string>;
  weeklyStats: WeeklyStats;
  onToggle: (habit: Habit) => void;
  onEdit: (habit: Habit) => void;
  onAdd: () => void;
}

export function TechniqueList({
  habits,
  completedHabitIds,
  weeklyStats,
  onToggle,
  onEdit,
  onAdd,
}: TechniqueListProps) {
  return (
    <section className="technique-panel" aria-label="Công pháp hôm nay">
      <div className="panel-header">
        <h2 className="panel-title">Công pháp hôm nay</h2>
        <button type="button" className="btn-primary" onClick={onAdd}>
          + Thêm
        </button>
      </div>

      <WeeklyStatsStrip stats={weeklyStats} />

      <div className="technique-list">
        {habits.length === 0 ? (
          <div className="empty-state">
            Chưa có công pháp nào cho hôm nay. Bấm <strong>+ Thêm</strong> để bắt đầu.
          </div>
        ) : (
          habits.map((habit) => {
            const done = completedHabitIds.has(habit.id);
            return (
              <div key={habit.id} className={`technique-item ${done ? 'done' : ''}`}>
                <button
                  type="button"
                  className="check-circle"
                  onClick={() => onToggle(habit)}
                  aria-label={done ? `Hủy hoàn thành ${habit.name}` : `Hoàn thành ${habit.name}`}
                >
                  {done ? '✓' : ''}
                </button>
                <div className="technique-body" onClick={() => onEdit(habit)}>
                  <div className="technique-name">{habit.name}</div>
                  <div className="technique-meta">
                    {CATEGORY_LABEL[habit.category]} · +{habit.baseQi} linh khí
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
