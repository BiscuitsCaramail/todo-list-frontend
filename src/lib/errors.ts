import { ApiError } from '../services/api';

/**
 * Converts an unknown error into a message that is safe to show to the user (Thai).
 */
export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.code === 'NETWORK_ERROR') {
      return 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ กรุณาตรวจสอบว่า API Server ทำงานอยู่ แล้วลองใหม่อีกครั้ง';
    }
    if (error.code === 'VALIDATION_ERROR' && error.details && error.details.length > 0) {
      return error.details.map((detail) => detail.message).join(' ');
    }
    return error.message;
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return 'เกิดข้อผิดพลาดบางอย่าง กรุณาลองใหม่อีกครั้ง';
}
