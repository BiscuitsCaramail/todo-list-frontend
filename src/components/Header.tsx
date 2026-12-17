import { CalendarIcon, CheckIcon } from './Icons';
import { formatFullDate } from '../lib/format';

export function Header() {
  return (
    <header className="app-header">
      <div className="brand">
        <div className="brand__mark" aria-hidden="true">
          <CheckIcon size={22} strokeWidth={3.2} />
        </div>
        <div className="brand__text">
          <span className="brand__eyebrow">Todo List</span>
          <h1 className="brand__title">จัดระเบียบวันของคุณ</h1>
        </div>
      </div>

      <div className="date-chip" title="วันที่วันนี้">
        <CalendarIcon size={15} />
        <span>{formatFullDate(new Date())}</span>
      </div>
    </header>
  );
}
