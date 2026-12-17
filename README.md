# Todo List Frontend — React + TypeScript + Vite

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Tests](https://img.shields.io/badge/tests-11%20passed-brightgreen)
![Responsive](https://img.shields.io/badge/responsive-mobile%20%2B%20desktop-10b981)

Frontend ของแอปพลิเคชัน **Todo List** พัฒนาด้วย **HTML / CSS / TypeScript + React (Vite)** และเขียน CSS เองทั้งหมด (ไม่ใช้ CSS framework) รองรับทั้งมือถือ แท็บเล็ต และเดสก์ท็อป — ทุกการเพิ่ม แก้ไข ทำเครื่องหมายเสร็จสิ้น และลบรายการ จะถูกส่งไปยัง REST API และบันทึกลงฐานข้อมูล MariaDB จริง

> Backend (API) repository: **[todo-list-api](https://github.com/BiscuitsCaramail/todo-list-api)**

---

## ภาพหน้าจอ

| เดสก์ท็อป | มือถือ |
|---|---|
| ![เดสก์ท็อป](docs/screenshots/desktop.png) | ![มือถือ](docs/screenshots/mobile.png) |

![โหมดแก้ไขรายการ](docs/screenshots/edit-state.png)

> ภาพหน้าจอถ่ายจากแอปจริงที่เชื่อมต่อกับ API และฐานข้อมูล MariaDB (มีข้อมูลตัวอย่าง)

---

## ฟีเจอร์

| ข้อกำหนดในโจทย์ | การทำงานในแอป |
|---|---|
| เพิ่มรายการ todo | ฟอร์มด้านบนสุด: พิมพ์ชื่องานแล้วกด **เพิ่มรายการ** (กด Enter ได้) พร้อมช่องรายละเอียดเพิ่มเติมแบบไม่บังคับ (`POST /api/v1/todos`) |
| ลบรายการ todo | ปุ่มถังขยะในแต่ละรายการ เปิดกล่องยืนยันก่อนลบจริง (`DELETE /api/v1/todos/:id`) และปุ่ม **ลบที่เสร็จแล้ว** (`DELETE /api/v1/todos/completed`) |
| ทำเครื่องหมายว่าเสร็จสิ้น | วงกลมหน้าชื่อรายการ กดเพื่อติ๊กถูก/ยกเลิก (อัปเดตทันทีแบบ optimistic แล้วส่ง `PATCH /api/v1/todos/:id`) |
| CSS สวยงาม ใช้งานง่าย | ธีม indigo–violet gradient, การ์ดสรุปความคืบหน้าพร้อมวงแหวนเปอร์เซ็นต์, ป้ายตัวกรอง, แอนิเมชันนุ่มนวล, toast แจ้งเตือน, skeleton loading |
| Responsive ทั้งมือถือและเว็บ | จัดวางคอลัมน์เดียวบนมือถือ ปุ่มเต็มความกว้าง ตัวกรองแบบ 3 คอลัมน์ และไม่มีการเลื่อนแนวนอนที่ 390 / 768 / 1440 px |
| ทุกอย่างผ่าน REST API + เก็บในฐานข้อมูล | ทุก mutation เรียก API จริงผ่าน `fetch` — ไม่มีข้อมูลถาวรเก็บใน `localStorage` |
| รีเฟรชหน้าแล้วข้อมูลยังอยู่ | ตอนเปิดหน้าแอปเรียก `GET /api/v1/todos` จาก API แล้วแสดงผลจากฐานข้อมูลเสมอ |
| ฟีเจอร์เสริม | ค้นหาชื่อ/รายละเอียด, กรอง `ทั้งหมด / กำลังทำ / เสร็จแล้ว`, แก้ไขชื่อและรายละเอียดในที่ (inline edit), แสดงเวลาไทย, สถานะว่าง/ผิดพลาดพร้อมปุ่มลองใหม่ |

---

## Tech Stack

| ส่วน | เทคโนโลยี |
|---|---|
| UI | React 19 + TypeScript 7 (strict mode) |
| Build tool | Vite 8 (`@vitejs/plugin-react`) |
| Styling | CSS เขียนเอง (`src/index.css`) — CSS variables, Flexbox, CSS Grid, media queries, `prefers-reduced-motion` |
| HTTP | Fetch API (`src/services/api.ts`) |
| Icons | SVG components เขียนเอง (`src/components/Icons.tsx`) — ไม่มี dependency ไอคอน |
| ฟอนต์ | Noto Sans Thai + Inter (Google Fonts) พร้อม fallback ระบบ |
| Tests | Vitest + React Testing Library + user-event + jsdom (11 tests) |

---

## เริ่มต้นใช้งาน

### สิ่งที่ต้องมี

- Node.js 20 ขึ้นไป (ทดสอบกับ Node 24)
- **Todo List API** ทำงานอยู่ที่ `http://localhost:3000` (ดูวิธีติดตั้งใน [todo-list-api](https://github.com/BiscuitsCaramail/todo-list-api))

### ขั้นตอน

```bash
# 1) ติดตั้ง dependencies
npm install

# 2) เริ่ม dev server (http://localhost:5173)
npm run dev
```

เปิดเบราว์เซอร์ที่ **http://localhost:5173** — Vite จะ proxy คำขอ `/api/*` ไปที่ `http://localhost:3000` ให้อัตโนมัติ (ดูค่าที่ `vite.config.ts`) จึงไม่ต้องตั้งค่า CORS เพิ่มเมื่อรันในเครื่อง

### ทางเลือก: รันเวอร์ชัน production build

```bash
npm run build     # typecheck + build ลงโฟลเดอร์ dist/
npm run preview   # เสิร์ฟที่ http://localhost:4173 (proxy /api ไป :3000 เช่นกัน)
```

### เชื่อมต่อ API ที่อยู่คนละ origin (เช่นตอน deploy)

คัดลอก `.env.example` เป็น `.env` แล้วกำหนด:

```env
VITE_API_BASE_URL=https://your-api-domain.example.com/api/v1
```

และอย่าลืมเพิ่ม origin ของหน้าเว็บใน `CORS_ORIGIN` ของฝั่ง API ด้วย

| ตัวแปร | ค่าเริ่มต้น | คำอธิบาย |
|---|---|---|
| `VITE_API_BASE_URL` | `/api/v1` | Base URL ของ REST API (ถ้าไม่ตั้งจะใช้ Vite proxy) |
| `VITE_API_PROXY_TARGET` | `http://localhost:3000` | เป้าหมายของ proxy `/api` ใน dev/preview |

---

## การเชื่อมต่อกับ API

ทุก request ใช้ JSON และอ่านผลลัพธ์จาก envelope `{ "data": ... }` — หากผิดพลาดจะแสดงข้อความจาก `{ "error": { "message": ... } }`

| การกระทำของผู้ใช้ | HTTP Request |
|---|---|
| เปิดหน้าเว็บ / รีเฟรช | `GET /api/v1/todos` |
| เพิ่มรายการ | `POST /api/v1/todos` `{ title, description? }` |
| ติ๊กเสร็จสิ้น / ยกเลิก | `PATCH /api/v1/todos/:id` `{ completed }` |
| แก้ไขชื่อ / รายละเอียด | `PATCH /api/v1/todos/:id` `{ title?, description? }` (ส่งเฉพาะฟิลด์ที่เปลี่ยน) |
| ลบรายการ | `DELETE /api/v1/todos/:id` |
| ลบที่เสร็จแล้วทั้งหมด | `DELETE /api/v1/todos/completed` |

**การจัดการสถานะ**

- `useTodos` เป็นเจ้าของข้อมูล todo ทั้งหมด: โหลดจาก API ตอน mount, ส่ง mutation ทุกครั้งก่อนอัปเดต state และใช้ response จากเซิร์ฟเวอร์เป็นแหล่งความจริง
- การติ๊กเสร็จสิ้นเป็น optimistic update เพื่อให้ตอบสนองทันที และจะ rollback กลับเป็นค่าเดิมพร้อมแสดง error toast ถ้า API ล้มเหลว
- ขณะที่รายการใดกำลังบันทึก ปุ่มของรายการนั้นจะถูกปิดชั่วคราว (`busyIds`) เพื่อป้องกันการกดซ้ำ
- ถ้าโหลดรายการไม่สำเร็จ (เช่น API ปิดอยู่) จะแสดงสถานะข้อผิดพลาดพร้อมปุ่ม **ลองใหม่อีกครั้ง**
- การกรองสถานะและค้นหา (ชื่อ + รายละเอียด) ทำฝั่ง client จากรายการทั้งหมดที่โหลดมา เพื่อให้ตัวเลขสรุปและป้ายนับถูกต้องสอดคล้องกันเสมอ

---

## โครงสร้างโปรเจกต์

```text
frontend/
├── docs/
│   └── screenshots/            # ภาพหน้าจอเดสก์ท็อป มือถือ และโหมดแก้ไข
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── AddTodoForm.tsx     # ฟอร์มเพิ่มรายการ + รายละเอียดแบบไม่บังคับ
│   │   ├── ConfirmDialog.tsx   # กล่องยืนยันการลบ (Escape / คลิกฉากหลังเพื่อปิด)
│   │   ├── Footer.tsx
│   │   ├── Header.tsx          # โลโก้ ชื่อแอป และวันที่ปัจจุบัน (ภาษาไทย)
│   │   ├── Icons.tsx           # SVG icon components
│   │   ├── SummaryCard.tsx     # การ์ดความคืบหน้า + วงแหวนเปอร์เซ็นต์ + สถิติ
│   │   ├── ToastStack.tsx      # การแจ้งเตือนมุมล่างขวา (มือถือเต็มความกว้าง)
│   │   ├── TodoItem.tsx        # รายการ todo, checkbox, โหมดแก้ไข, ปุ่มลบ
│   │   ├── TodoList.tsx        # รายการ, skeleton loading, empty states, error state
│   │   └── TodoToolbar.tsx     # ป้ายกรองสถานะ + ช่องค้นหา
│   ├── hooks/
│   │   ├── useTodos.ts         # โหลด/เพิ่ม/แก้ไข/ลบ ผ่าน API + optimistic toggle
│   │   └── useToasts.ts        # จัดการ toast (ปิดอัตโนมัติ 3.8 วินาที)
│   ├── lib/
│   │   ├── errors.ts           # แปลง error เป็นข้อความภาษาไทย
│   │   └── format.ts           # จัดรูปแบบวันเวลาแบบไทย
│   ├── services/
│   │   └── api.ts              # fetch wrapper, ApiError, todoApi
│   ├── test/
│   │   ├── mockApi.ts          # in-memory REST API สำหรับทดสอบ
│   │   └── setup.ts
│   ├── types/
│   │   └── todo.ts
│   ├── App.tsx                 # ประกอบหน้าจอทั้งหมด + filter/search + confirm dialog
│   ├── App.test.tsx            # 11 component/integration tests
│   ├── index.css               # ดีไซน์และ responsive ทั้งหมด
│   └── main.tsx
├── .env.example
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts              # React plugin, proxy /api, Vitest config
```

---

## การออกแบบและ Responsive

- **Design tokens**: กำหนดสี ฟอนต์ เงา และรัศมีผ่าน CSS variables ที่ `:root`
- **Breakpoints**: `720px` (แท็บเล็ต), `560px` (มือถือ), `400px` (มือถือจอแคบ)
- **มือถือ**: ฟอร์มเพิ่มรายการซ้อนแนวตั้ง ปุ่มเพิ่มเต็มความกว้าง ช่องค้นหาอยู่บนป้ายกรอง ตัวกรองแบ่ง 3 คอลัมน์เท่ากัน และ toast ขยายเต็มความกว้างขอบจอ
- **Accessibility**:
  - ใช้ semantic elements และป้ายกำกับภาษาไทย (`aria-label`, `aria-pressed`, `aria-live`)
  - checkbox ที่ติ๊กได้ใช้ `role="checkbox"` + `aria-checked` ใช้งานด้วยคีย์บอร์ดได้
  - กล่องยืนยันใช้ `role="alertdialog"`, `aria-modal`, ล็อกการเลื่อนพื้นหลัง และกด `Escape` เพื่อยกเลิก
  - โหมดแก้ไขกด `Escape` เพื่อยกเลิกได้ และโฟกัสช่องชื่อรายการอัตโนมัติ
  - รองรับ `prefers-reduced-motion` (ลดแอนิเมชันทั้งหมด)
- **สถานะของหน้าจอ**: skeleton loading ระหว่างโหลด, สถานะว่าง 4 แบบ (ยังไม่มีรายการ / ไม่พบผลค้นหา / ทำงานครบแล้ว / ยังไม่มีงานที่เสร็จ), สถานะเชื่อมต่อเซิร์ฟเวอร์ไม่ได้พร้อมปุ่มลองใหม่

---

## การทดสอบ

```bash
npm test          # รัน Vitest 11 tests
npm run typecheck # ตรวจ TypeScript แบบ strict
npm run build     # typecheck + production build
```

### ผลการทดสอบล่าสุด

| รายการ | ผลลัพธ์ |
|---|---|
| Vitest (`npm test`) | **11 passed (11)** |
| TypeScript strict (`npm run typecheck`) | ผ่าน ไม่มี error |
| Production build (`npm run build`) | สำเร็จ |

**สิ่งที่เทสต์ครอบคลุม** (`src/App.test.tsx` ใช้ mock REST API ในหน่วยความจำที่เลียนแบบ routes/status codes ของเซิร์ฟเวอร์จริง)

1. โหลดรายการจาก `GET /api/v1/todos` ตอนเปิดหน้า และแสดงผลสรุปความคืบหน้าถูกต้อง (ข้อมูลคงอยู่หลังรีเฟรช)
2. เพิ่มรายการใหม่ผ่าน `POST` พร้อมรายละเอียด และล้างฟอร์มหลังสำเร็จ
3. แสดง validation error ในฟอร์มและไม่เรียก API เมื่อชื่อว่าง
4. ติ๊กเสร็จสิ้นผ่าน `PATCH` แล้วตัวกรอง/สถิติ/ข้อความสรุปเปลี่ยนตาม
5. rollback การติ๊กและแสดง error toast เมื่อ `PATCH` ล้มเหลว
6. แก้ไขชื่อและรายละเอียดผ่าน `PATCH` (ส่งเฉพาะฟิลด์ที่เปลี่ยน)
7. ยกเลิกโหมดแก้ไขด้วย `Escape` โดยไม่เรียก API
8. ลบรายการหลังยืนยันในกล่องยืนยัน (ยกเลิกแล้วไม่ลบ) ผ่าน `DELETE /api/v1/todos/:id`
9. ลบรายการที่เสร็จแล้วทั้งหมดผ่าน `DELETE /api/v1/todos/completed`
10. กรองตามสถานะ ค้นหา และล้างการค้นหาจากสถานะไม่พบผลลัพธ์
11. แสดงสถานะโหลดไม่สำเร็จเมื่อ API ล่ม และกู้คืนได้ด้วยปุ่มลองใหม่อีกครั้ง

นอกจากนี้ได้ทดสอบกับเบราว์เซอร์จริง (Chrome headless) คู่กับ API + MariaDB ในเครื่อง: เพิ่มรายการ → ติ๊กเสร็จ → รีเฟรชหน้า → แก้ไข → รีเฟรชหน้า → ลบ → รีเฟรชหน้า → กรองสถานะ โดยข้อมูลยังคงอยู่หลังรีเฟรชทุกขั้นตอน และไม่มี console error

---

## NPM Scripts

| คำสั่ง | คำอธิบาย |
|---|---|
| `npm run dev` | เริ่ม Vite dev server ที่ `http://localhost:5173` (proxy `/api` → `:3000`) |
| `npm run build` | ตรวจ TypeScript แล้ว build production ลง `dist/` |
| `npm run preview` | เสิร์ฟ production build ที่ `http://localhost:4173` |
| `npm run typecheck` | ตรวจสอบชนิดข้อมูลด้วย `tsc --noEmit` |
| `npm test` | รัน Vitest ทั้งหมดหนึ่งครั้ง |
| `npm run test:watch` | รัน Vitest ในโหมด watch |

---

## License

MIT
