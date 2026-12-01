import { PRIORITIES, type PriorityFilter } from '../utils/taskUtils';
import './PriorityFilter.css';

interface PriorityFilterProps {
  value: PriorityFilter;
  onChange: (value: PriorityFilter) => void;
  counts: Record<PriorityFilter, number>;
}

const OPTIONS: PriorityFilter[] = ['all', ...PRIORITIES];

export default function PriorityFilterBar({ value, onChange, counts }: PriorityFilterProps) {
  return (
    <div className="priority-filter" role="group" aria-label="Filter tasks by priority">
      {OPTIONS.map(option => (
        <button
          key={option}
          type="button"
          className={`filter-btn ${value === option ? 'active' : ''}`}
          aria-pressed={value === option}
          onClick={() => onChange(option)}
        >
          {option.charAt(0).toUpperCase() + option.slice(1)} ({counts[option]})
        </button>
      ))}
    </div>
  );
}
