import { useEffect, useState } from 'react';
import type { Habit, HabitCategory } from '../domain/types';

const DAYS = [
  { v: 1, l: 'T2' },
  { v: 2, l: 'T3' },
  { v: 3, l: 'T4' },
  { v: 4, l: 'T5' },
  { v: 5, l: 'T6' },
  { v: 6, l: 'T7' },
  { v: 0, l: 'CN' },
];

interface HabitModalProps {
  open: boolean;
  editingHabit: Habit | null;
  onClose: () => void;
  onSave: (data: {
    name: string;
    category: HabitCategory;
    baseQi: number;
    daysOfWeek: number[];
  }) => void;
  onDelete?: (habitId: string) => void;
}

export function HabitModal({ open, editingHabit, onClose, onSave, onDelete }: HabitModalProps) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<HabitCategory>('mind');
  const [baseQi, setBaseQi] = useState(30);
  const [daysOfWeek, setDaysOfWeek] = useState<number[]>([0, 1, 2, 3, 4, 5, 6]);

  useEffect(() => {
    if (editingHabit) {
      setName(editingHabit.name);
      setCategory(editingHabit.category);
      setBaseQi(editingHabit.baseQi);
      setDaysOfWeek(editingHabit.daysOfWeek?.length ? editingHabit.daysOfWeek : [0, 1, 2, 3, 4, 5, 6]);
    } else {
      setName('');
      setCategory('mind');
      setBaseQi(30);
      setDaysOfWeek([0, 1, 2, 3, 4, 5, 6]);
    }
  }, [editingHabit, open]);

  if (!open) return null;

  const toggleDay = (day: number) => {
    setDaysOfWeek((prev) =>
      prev.includes(day) ? (prev.length > 1 ? prev.filter((d) => d !== day) : prev) : [...prev, day],
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    onSave({
      name: trimmed,
      category,
      baseQi: Math.max(5, Math.min(200, Number(baseQi) || 20)),
      daysOfWeek,
    });
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <form className="modal-card" onSubmit={handleSubmit}>
        <h3 className="modal-title">{editingHabit ? 'Chỉnh sửa công pháp' : 'Thêm công pháp mới'}</h3>

        <div className="field">
          <label htmlFor="habit-name">Tên công pháp</label>
          <input
            id="habit-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ví dụ: Thiền định 15 phút"
            required
          />
        </div>

        <div className="field">
          <label htmlFor="habit-category">Loại công pháp</label>
          <select id="habit-category" value={category} onChange={(e) => setCategory(e.target.value as HabitCategory)}>
            <option value="mind">Tâm pháp</option>
            <option value="body">Luyện thể</option>
            <option value="wisdom">Tàng kinh</option>
            <option value="spirit">Linh hồn</option>
          </select>
        </div>

        <div className="field">
          <label htmlFor="habit-qi">Linh khí mỗi lần (5–200)</label>
          <input id="habit-qi" type="number" min={5} max={200} value={baseQi} onChange={(e) => setBaseQi(Number(e.target.value))} />
        </div>

        <div className="field">
          <label>Lịch lặp trong tuần</label>
          <div className="weekday-row">
            {DAYS.map((d) => (
              <button
                key={d.v}
                type="button"
                className={`weekday-chip ${daysOfWeek.includes(d.v) ? 'active' : ''}`}
                onClick={() => toggleDay(d.v)}
              >
                {d.l}
              </button>
            ))}
          </div>
        </div>

        <div className="modal-actions">
          {editingHabit && onDelete && (
            <button type="button" className="btn-danger" style={{ marginRight: 'auto' }} onClick={() => onDelete(editingHabit.id)}>
              Xóa
            </button>
          )}
          <button type="button" className="btn-secondary" onClick={onClose}>Hủy</button>
          <button type="submit" className="btn-primary">Lưu</button>
        </div>
      </form>
    </div>
  );
}
