import { SparklesIcon } from './Icons';
import type { TodoCounts } from '../types/todo';

interface SummaryCardProps extends TodoCounts {
  loading: boolean;
}

const RADIUS = 46;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function SummaryCard({ total, active, completed, loading }: SummaryCardProps) {
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
  const dashOffset = CIRCUMFERENCE * (1 - percent / 100);

  let headline = 'เริ่มต้นวันนี้ด้วยรายการแรก';
  let subtitle = 'เพิ่มสิ่งที่ต้องทำด้านล่าง แล้วค่อย ๆ ทำทีละอย่าง';

  if (total > 0 && active === 0) {
    headline = 'เยี่ยม! ทำครบทุกอย่างแล้ว';
    subtitle = 'รายการทั้งหมดเสร็จสิ้นแล้ว พักผ่อนได้เต็มที่';
  } else if (total > 0) {
    headline = `เหลืออีก ${active} งานที่ต้องทำ`;
    subtitle =
      completed > 0
        ? `ทำไปแล้ว ${completed} จาก ${total} รายการ ค่อย ๆ ทำต่อไปนะ`
        : `มีทั้งหมด ${total} รายการ เริ่มจากรายการแรกได้เลย`;
  }

  return (
    <section className={`summary ${loading ? 'is-loading' : ''}`} aria-label="ภาพรวมความคืบหน้า">
      <div className="summary__main">
        <div className="summary__copy">
          <p className="summary__eyebrow">
            <SparklesIcon size={15} />
            ความคืบหน้าของคุณ
          </p>
          <h2 className="summary__headline">
            {loading ? 'กำลังโหลดรายการ...' : headline}
          </h2>
          <p className="summary__sub">
            {loading ? 'ดึงข้อมูลล่าสุดจากเซิร์ฟเวอร์' : subtitle}
          </p>
        </div>

        <div
          className="progress-ring"
          role="img"
          aria-label={loading ? 'กำลังโหลดความคืบหน้า' : `ความคืบหน้า ${percent}%`}
        >
          <svg width="120" height="120" viewBox="0 0 120 120" aria-hidden="true">
            <circle className="progress-ring__track" cx="60" cy="60" r={RADIUS} />
            <circle
              className="progress-ring__value"
              cx="60"
              cy="60"
              r={RADIUS}
              style={{ strokeDasharray: CIRCUMFERENCE, strokeDashoffset: dashOffset }}
            />
          </svg>
          <div className="progress-ring__label">
            <span className="progress-ring__percent">{loading ? '–' : `${percent}%`}</span>
            <span className="progress-ring__caption">สำเร็จ</span>
          </div>
        </div>
      </div>

      <div className="summary__stats">
        <div className="summary-stat">
          <span className="summary-stat__value">{loading ? '–' : total}</span>
          <span className="summary-stat__label">รายการทั้งหมด</span>
        </div>
        <div className="summary-stat">
          <span className="summary-stat__value">{loading ? '–' : active}</span>
          <span className="summary-stat__label">กำลังทำ</span>
        </div>
        <div className="summary-stat">
          <span className="summary-stat__value">{loading ? '–' : completed}</span>
          <span className="summary-stat__label">เสร็จแล้ว</span>
        </div>
      </div>
    </section>
  );
}
