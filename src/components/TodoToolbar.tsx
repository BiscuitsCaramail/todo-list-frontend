import { CloseIcon, SearchIcon } from './Icons';
import type { TodoCounts, TodoFilter } from '../types/todo';

interface TodoToolbarProps {
  filter: TodoFilter;
  onFilterChange: (filter: TodoFilter) => void;
  counts: TodoCounts;
  search: string;
  onSearchChange: (value: string) => void;
  disabled?: boolean;
}

const FILTERS: Array<{ value: TodoFilter; label: string; countKey: keyof TodoCounts }> = [
  { value: 'all', label: 'ทั้งหมด', countKey: 'total' },
  { value: 'active', label: 'กำลังทำ', countKey: 'active' },
  { value: 'completed', label: 'เสร็จแล้ว', countKey: 'completed' },
];

export function TodoToolbar({
  filter,
  onFilterChange,
  counts,
  search,
  onSearchChange,
  disabled = false,
}: TodoToolbarProps) {
  return (
    <div className="toolbar">
      <div className="filters" role="group" aria-label="กรองรายการตามสถานะ">
        {FILTERS.map((item) => (
          <button
            key={item.value}
            type="button"
            className={`filters__tab ${filter === item.value ? 'is-active' : ''}`}
            aria-pressed={filter === item.value}
            onClick={() => onFilterChange(item.value)}
            disabled={disabled}
          >
            <span>{item.label}</span>
            <span className="filters__count">{counts[item.countKey]}</span>
          </button>
        ))}
      </div>

      <div className="search-box">
        <SearchIcon size={17} className="search-box__icon" />
        <input
          type="text"
          className="search-box__input"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="ค้นหารายการ..."
          aria-label="ค้นหารายการ"
          autoComplete="off"
          disabled={disabled}
        />
        {search && (
          <button
            type="button"
            className="search-box__clear"
            aria-label="ล้างคำค้นหา"
            onClick={() => onSearchChange('')}
          >
            <CloseIcon size={14} />
          </button>
        )}
      </div>
    </div>
  );
}
