import { DatabaseIcon } from './Icons';

export function Footer() {
  return (
    <footer className="app-footer">
      <DatabaseIcon size={15} />
      <p>
        ข้อมูลทั้งหมดถูกบันทึกในฐานข้อมูล MariaDB ผ่าน RESTful API — รีเฟรชหน้าเว็บได้เลย
        รายการของคุณยังอยู่ครบ
      </p>
    </footer>
  );
}
