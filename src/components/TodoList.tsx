import type { ReactNode } from 'react';
import type { Todo, TodoCounts, TodoFilter } from '../types/todo';
import type { UpdateTodoPatch } from '../services/api';
import { TodoItem } from './TodoItem';
import {
  CircleCheckIcon,
  InboxIcon,
  ListTodoIcon,
  RotateCcwIcon,
  SearchIcon,
  TrashIcon,
} from './Icons';

interface TodoListProps {
  todos: Todo[];
  filter: TodoFilter;
  search: string;
  counts: TodoCounts;
  busyIds: ReadonlySet<number>;
  onToggle: (todo: Todo) => void;
  onEdit: (id: number, patch: UpdateTodoPatch) => Promise<unknown>;
  onDelete: (todo: Todo) => void;
  onClearCompleted: () => void;
  onResetView: () => void;
}

type EmptyKind = 'empty' | 'search' | 'all-done' | 'no-completed';

function EmptyState({ kind, onResetView }: { kind: EmptyKind; onResetView: () => void }) {
  const content: Record<
    EmptyKind,
    { icon: ReactNode; title: string; text: string; action?: string }
  > = {
    empty: {
      icon: <ListTodoIcon size={34} />,
      title: 'ยังไม่มีรายการ Todo',
      text: 'เริ่มต้นด้วยการเพิ่มงานแรกของคุณในช่องด้านบน แล้วรายการจะถูกบันทึกไว้ให้อัตโนมัติ',
    },
    search: {
      icon: <SearchIcon size={34} />,
      title: 'ไม่พบรายการที่ค้นหา',
      text: 'ลองใช้คำค้นอื่น หรือกลับไปดูรายการทั้งหมดของคุณ',
      action: 'ล้างการค้นหาและตัวกรอง',
    },
    'all-done': {
      icon: <CircleCheckIcon size={34} />,
      title: 'ไม่มีงานที่ค้างอยู่เลย',
      text: 'คุณทำครบทุกอย่างแล้ว เยี่ยมมาก! เพิ่มงานใหม่หรือพักผ่อนได้เลย',
    },
    'no-completed': {
      icon: <InboxIcon size={34} />,
      title: 'ยังไม่มีงานที่เสร็จแล้ว',
      text: 'เมื่อคุณทำเครื่องหมายว่างานเสร็จสิ้น รายการนั้นจะมาแสดงอยู่ที่นี่',
    },
  };

  const { icon, title, text, action } = content[kind];

  return (
    <div className="empty-state">
      <div className="empty-state__art" aria-hidden="true">
        <span className="empty-state__blob" />
        <span className="empty-state__icon">{icon}</span>
      </div>
      <h3 className="empty-state__title">{title}</h3>
      <p className="empty-state__text">{text}</p>
      {action && (
        <button type="button" className="btn btn--ghost btn--sm" onClick={onResetView}>
          {action}
        </button>
      )}
    </div>
  );
}

export function TodoList({
  todos,
  filter,
  search,
  counts,
  busyIds,
  onToggle,
  onEdit,
  onDelete,
  onClearCompleted,
  onResetView,
}: TodoListProps) {
  let emptyKind: EmptyKind | null = null;
  if (counts.total === 0) emptyKind = 'empty';
  else if (todos.length === 0) {
    if (search) emptyKind = 'search';
    else if (filter === 'active') emptyKind = 'all-done';
    else emptyKind = 'no-completed';
  }

  const listCaption =
    todos.length === counts.total
      ? `ทั้งหมด ${counts.total} รายการ`
      : `แสดง ${todos.length} จาก ${counts.total} รายการ`;

  return (
    <div className="board__content">
      <div className="list-header">
        <div className="list-header__title">
          <h2>รายการของฉัน</h2>
          <span className="list-header__caption" aria-live="polite">
            {listCaption}
          </span>
        </div>
        {counts.completed > 0 && (
          <button
            type="button"
            className="btn btn--soft-danger btn--sm"
            onClick={onClearCompleted}
          >
            <TrashIcon size={15} />
            ลบที่เสร็จแล้ว ({counts.completed})
          </button>
        )}
      </div>

      {emptyKind ? (
        <EmptyState kind={emptyKind} onResetView={onResetView} />
      ) : (
        <ul className="todo-list">
          {todos.map((todo) => (
            <TodoItem
              key={todo.id}
              todo={todo}
              busy={busyIds.has(todo.id)}
              onToggle={onToggle}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </ul>
      )}
    </div>
  );
}

export function TodoListSkeleton() {
  return (
    <div className="board__content" aria-busy="true" aria-live="polite">
      <span className="sr-only">กำลังโหลดรายการ Todo...</span>
      <div className="list-header">
        <div className="list-header__title">
          <h2>รายการของฉัน</h2>
          <span className="list-header__caption">กำลังโหลด...</span>
        </div>
      </div>
      <div className="todo-list" aria-hidden="true">
        {[0, 1, 2].map((index) => (
          <div className="skeleton-item" key={index}>
            <span className="skeleton skeleton--circle" />
            <div className="skeleton-item__lines">
              <span className="skeleton skeleton--title" />
              <span className="skeleton skeleton--meta" />
            </div>
            <span className="skeleton skeleton--action" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function LoadErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="board__content">
      <div className="error-state" role="alert">
        <div className="error-state__icon" aria-hidden="true">
          <RotateCcwIcon size={28} />
        </div>
        <h3>โหลดรายการไม่สำเร็จ</h3>
        <p>{message}</p>
        <button type="button" className="btn btn--primary" onClick={onRetry}>
          <RotateCcwIcon size={16} />
          ลองใหม่อีกครั้ง
        </button>
      </div>
    </div>
  );
}
