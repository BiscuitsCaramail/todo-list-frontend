import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import type { Todo } from '../types/todo';
import type { UpdateTodoPatch } from '../services/api';
import { formatDateTime, wasEdited } from '../lib/format';
import { getErrorMessage } from '../lib/errors';
import { CheckIcon, ClockIcon, PencilIcon, TrashIcon } from './Icons';

interface TodoItemProps {
  todo: Todo;
  busy: boolean;
  onToggle: (todo: Todo) => void;
  onEdit: (id: number, patch: UpdateTodoPatch) => Promise<unknown>;
  onDelete: (todo: Todo) => void;
}

const TITLE_MAX_LENGTH = 200;
const DESCRIPTION_MAX_LENGTH = 1000;

export function TodoItem({ todo, busy, onToggle, onEdit, onDelete }: TodoItemProps) {
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(todo.title);
  const [editDescription, setEditDescription] = useState(todo.description);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const titleInputRef = useRef<HTMLInputElement>(null);
  const editTitleId = useId();
  const editDescriptionId = useId();
  const editErrorId = useId();

  useEffect(() => {
    if (editing) {
      titleInputRef.current?.focus();
      titleInputRef.current?.select();
    }
  }, [editing]);

  const startEditing = () => {
    setEditTitle(todo.title);
    setEditDescription(todo.description);
    setError(null);
    setEditing(true);
  };

  const cancelEditing = () => {
    if (saving) return;
    setEditing(false);
    setError(null);
  };

  const handleEditSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving) return;

    const trimmedTitle = editTitle.trim();
    if (!trimmedTitle) {
      setError('ชื่อรายการต้องไม่ว่างเปล่า');
      titleInputRef.current?.focus();
      return;
    }

    const trimmedDescription = editDescription.trim();
    const patch: UpdateTodoPatch = {};
    if (trimmedTitle !== todo.title) patch.title = trimmedTitle;
    if (trimmedDescription !== todo.description) patch.description = trimmedDescription;

    if (Object.keys(patch).length === 0) {
      setEditing(false);
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await onEdit(todo.id, patch);
      setEditing(false);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleEditKeyDown = (event: KeyboardEvent<HTMLFormElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      cancelEditing();
    }
  };

  if (editing) {
    return (
      <li className="todo-item is-editing">
        <form
          className="edit-form"
          onSubmit={handleEditSubmit}
          onKeyDown={handleEditKeyDown}
          aria-label={`แก้ไขรายการ: ${todo.title}`}
          noValidate
        >
          <div className="edit-form__fields">
            <label className="sr-only" htmlFor={editTitleId}>
              ชื่อรายการ
            </label>
            <input
              ref={titleInputRef}
              id={editTitleId}
              className="edit-form__input"
              type="text"
              value={editTitle}
              onChange={(event) => {
                setEditTitle(event.target.value);
                if (error) setError(null);
              }}
              maxLength={TITLE_MAX_LENGTH}
              placeholder="ชื่อรายการ"
              autoComplete="off"
              aria-invalid={Boolean(error)}
              aria-describedby={error ? editErrorId : undefined}
            />
            <label className="sr-only" htmlFor={editDescriptionId}>
              รายละเอียด
            </label>
            <textarea
              id={editDescriptionId}
              className="edit-form__textarea"
              value={editDescription}
              onChange={(event) => setEditDescription(event.target.value)}
              rows={2}
              maxLength={DESCRIPTION_MAX_LENGTH}
              placeholder="รายละเอียดเพิ่มเติม (ไม่บังคับ)"
            />
          </div>

          {error && (
            <p id={editErrorId} className="form-error" role="alert">
              {error}
            </p>
          )}

          <div className="edit-form__actions">
            <button type="submit" className="btn btn--primary btn--sm" disabled={saving}>
              {saving ? (
                <>
                  <span className="spinner" aria-hidden="true" />
                  กำลังบันทึก...
                </>
              ) : (
                'บันทึก'
              )}
            </button>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={cancelEditing}
              disabled={saving}
            >
              ยกเลิก
            </button>
          </div>
        </form>
      </li>
    );
  }

  const edited = wasEdited(todo);

  return (
    <li className={`todo-item ${todo.completed ? 'is-completed' : ''} ${busy ? 'is-busy' : ''}`}>
      <button
        type="button"
        role="checkbox"
        aria-checked={todo.completed}
        className="todo-checkbox"
        onClick={() => onToggle(todo)}
        disabled={busy}
        aria-label={
          todo.completed
            ? `ยกเลิกเครื่องหมายเสร็จสิ้น: ${todo.title}`
            : `ทำเครื่องหมายว่าเสร็จสิ้น: ${todo.title}`
        }
      >
        <CheckIcon size={15} strokeWidth={3.4} />
      </button>

      <div className="todo-item__body">
        <p className="todo-item__title">{todo.title}</p>
        {todo.description && <p className="todo-item__description">{todo.description}</p>}
        <p className="todo-item__meta">
          <ClockIcon size={12} />
          <span>สร้างเมื่อ {formatDateTime(todo.createdAt)}</span>
          {edited && (
            <span className="todo-item__edited" title={`แก้ไขล่าสุด ${formatDateTime(todo.updatedAt)}`}>
              · แก้ไขแล้ว
            </span>
          )}
        </p>
      </div>

      <div className="todo-item__actions">
        <button
          type="button"
          className="icon-btn"
          onClick={startEditing}
          disabled={busy}
          aria-label={`แก้ไขรายการ: ${todo.title}`}
          title="แก้ไข"
        >
          <PencilIcon size={17} />
        </button>
        <button
          type="button"
          className="icon-btn icon-btn--danger"
          onClick={() => onDelete(todo)}
          disabled={busy}
          aria-label={`ลบรายการ: ${todo.title}`}
          title="ลบ"
        >
          <TrashIcon size={17} />
        </button>
      </div>
    </li>
  );
}
