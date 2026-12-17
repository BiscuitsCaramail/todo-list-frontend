import { useId, useRef, useState, type FormEvent } from 'react';
import type { CreateTodoInput } from '../services/api';
import { getErrorMessage } from '../lib/errors';
import { ChevronDownIcon, PlusIcon } from './Icons';

interface AddTodoFormProps {
  onAdd: (input: CreateTodoInput) => Promise<void>;
}

const TITLE_MAX_LENGTH = 200;
const DESCRIPTION_MAX_LENGTH = 1000;

export function AddTodoForm({ onAdd }: AddTodoFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [showDetails, setShowDetails] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shake, setShake] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  const errorId = useId();

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError('กรุณาพิมพ์ชื่อรายการก่อนเพิ่มนะ');
      setShake(true);
      inputRef.current?.focus();
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const trimmedDescription = description.trim();
      await onAdd({
        title: trimmedTitle,
        description: trimmedDescription.length > 0 ? trimmedDescription : undefined,
      });
      setTitle('');
      setDescription('');
      setShowDetails(false);
      inputRef.current?.focus();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      className={`add-form ${shake ? 'is-shaking' : ''}`}
      onSubmit={handleSubmit}
      onAnimationEnd={() => setShake(false)}
      aria-label="เพิ่มรายการ Todo ใหม่"
      noValidate
    >
      <label className="add-form__label" htmlFor={titleId}>
        <span className="add-form__label-icon" aria-hidden="true">
          <PlusIcon size={14} strokeWidth={2.6} />
        </span>
        เพิ่มรายการใหม่
      </label>

      <div className="add-form__row">
        <div className="add-form__field">
          <input
            ref={inputRef}
            id={titleId}
            className="add-form__input"
            type="text"
            value={title}
            onChange={(event) => {
              setTitle(event.target.value);
              if (error) setError(null);
            }}
            placeholder="วันนี้มีอะไรต้องทำบ้าง?"
            maxLength={TITLE_MAX_LENGTH}
            autoComplete="off"
            enterKeyHint="done"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : undefined}
          />
          {title.length > 160 && (
            <span className="add-form__counter" aria-hidden="true">
              {title.length}/{TITLE_MAX_LENGTH}
            </span>
          )}
        </div>

        <button
          type="submit"
          className="btn btn--primary add-form__submit"
          disabled={submitting}
        >
          {submitting ? (
            <>
              <span className="spinner" aria-hidden="true" />
              กำลังบันทึก...
            </>
          ) : (
            <>
              <PlusIcon size={18} strokeWidth={2.6} />
              เพิ่มรายการ
            </>
          )}
        </button>
      </div>

      <div className="add-form__footer">
        <button
          type="button"
          className={`add-form__toggle ${showDetails ? 'is-open' : ''}`}
          onClick={() => setShowDetails((open) => !open)}
          aria-expanded={showDetails}
          aria-controls={descriptionId}
        >
          <ChevronDownIcon size={15} />
          {showDetails ? 'ซ่อนรายละเอียด' : 'เพิ่มรายละเอียด (ไม่บังคับ)'}
        </button>
      </div>

      {showDetails && (
        <div className="add-form__details">
          <label className="sr-only" htmlFor={descriptionId}>
            รายละเอียดเพิ่มเติม
          </label>
          <textarea
            id={descriptionId}
            className="add-form__textarea"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="จดบันทึกรายละเอียดเพิ่มเติม เช่น ขั้นตอนย่อย หรือกำหนดส่ง..."
            rows={2}
            maxLength={DESCRIPTION_MAX_LENGTH}
          />
        </div>
      )}

      {error && (
        <p id={errorId} className="form-error" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
