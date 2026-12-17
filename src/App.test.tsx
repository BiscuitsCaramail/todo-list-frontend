import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import { createMockApi, type SeedTodo } from './test/mockApi';

function setup(seed: SeedTodo[] = []) {
  const api = createMockApi(seed);
  vi.stubGlobal('fetch', api.fetch);
  const user = userEvent.setup();
  const view = render(<App />);
  return { api, user, view };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Todo List frontend', () => {
  it('loads todos from the API on mount (data persists after refresh)', async () => {
    const { api } = setup([
      { title: 'อ่านหนังสือ', description: 'บทที่ 1' },
      { title: 'ซื้อของ', completed: true },
    ]);

    expect(await screen.findByText('อ่านหนังสือ')).toBeInTheDocument();
    expect(screen.getByText('ซื้อของ')).toBeInTheDocument();
    expect(screen.getByText('บทที่ 1')).toBeInTheDocument();

    // Called GET /api/v1/todos to load persisted data.
    expect(api.requests[0]).toMatchObject({ method: 'GET', url: '/api/v1/todos' });

    // Progress summary reflects server data.
    expect(screen.getByText('เหลืออีก 1 งานที่ต้องทำ')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'ความคืบหน้า 50%' })).toBeInTheDocument();
  });

  it('creates a new todo via POST and shows it in the list', async () => {
    const { api, user } = setup();

    expect(await screen.findByText('ยังไม่มีรายการ Todo')).toBeInTheDocument();

    await user.type(screen.getByPlaceholderText('วันนี้มีอะไรต้องทำบ้าง?'), 'ทำการบ้าน');
    await user.click(screen.getByRole('button', { name: 'เพิ่มรายละเอียด (ไม่บังคับ)' }));
    await user.type(screen.getByPlaceholderText(/จดบันทึกรายละเอียด/), 'บทที่ 2-3');
    await user.click(screen.getByRole('button', { name: /เพิ่มรายการ$/ }));

    expect(await screen.findByText('ทำการบ้าน')).toBeInTheDocument();
    expect(screen.getByText('บทที่ 2-3')).toBeInTheDocument();

    const post = api.requests.find((request) => request.method === 'POST');
    expect(post?.body).toEqual({ title: 'ทำการบ้าน', description: 'บทที่ 2-3' });

    // Input is cleared and success feedback is shown.
    expect(screen.getByPlaceholderText('วันนี้มีอะไรต้องทำบ้าง?')).toHaveValue('');
    expect(await screen.findByText('เพิ่มรายการลงใน Todo List แล้ว')).toBeInTheDocument();
    expect(screen.getByText('เหลืออีก 1 งานที่ต้องทำ')).toBeInTheDocument();
  });

  it('shows an inline validation error and does not call the API for an empty title', async () => {
    const { api, user } = setup();
    await screen.findByText('ยังไม่มีรายการ Todo');

    await user.click(screen.getByRole('button', { name: /เพิ่มรายการ$/ }));

    expect(await screen.findByText('กรุณาพิมพ์ชื่อรายการก่อนเพิ่มนะ')).toBeInTheDocument();
    expect(api.requests.some((request) => request.method === 'POST')).toBe(false);
  });

  it('marks a todo as completed via PATCH and updates filters/statistics', async () => {
    const { api, user } = setup([{ title: 'งานสำคัญ' }]);
    const checkbox = await screen.findByRole('checkbox', {
      name: 'ทำเครื่องหมายว่าเสร็จสิ้น: งานสำคัญ',
    });
    expect(checkbox).toHaveAttribute('aria-checked', 'false');

    await user.click(checkbox);

    await waitFor(() => {
      expect(
        screen.getByRole('checkbox', { name: 'ยกเลิกเครื่องหมายเสร็จสิ้น: งานสำคัญ' })
      ).toHaveAttribute('aria-checked', 'true');
    });
    expect(api.requests.find((request) => request.method === 'PATCH')?.body).toEqual({
      completed: true,
    });
    expect(screen.getByText('เยี่ยม! ทำครบทุกอย่างแล้ว')).toBeInTheDocument();
    expect(await screen.findByText('เยี่ยม! ทำเครื่องหมายว่าเสร็จสิ้นแล้ว')).toBeInTheDocument();

    // Completed filter shows the item, active filter shows the "all done" state.
    await user.click(screen.getByRole('button', { name: /^เสร็จแล้ว/ }));
    expect(screen.getByText('งานสำคัญ')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^กำลังทำ/ }));
    expect(screen.getByText('ไม่มีงานที่ค้างอยู่เลย')).toBeInTheDocument();
  });

  it('rolls back the optimistic toggle and shows an error toast when PATCH fails', async () => {
    const { api, user } = setup([{ title: 'งานที่ยังไม่เสร็จ' }]);
    api.failNext({ method: 'PATCH', network: true });

    const checkbox = await screen.findByRole('checkbox', {
      name: 'ทำเครื่องหมายว่าเสร็จสิ้น: งานที่ยังไม่เสร็จ',
    });
    await user.click(checkbox);

    expect(await screen.findByRole('alert')).toHaveTextContent('เชื่อมต่อเซิร์ฟเวอร์ไม่ได้');
    await waitFor(() => {
      expect(
        screen.getByRole('checkbox', { name: 'ทำเครื่องหมายว่าเสร็จสิ้น: งานที่ยังไม่เสร็จ' })
      ).toHaveAttribute('aria-checked', 'false');
    });
  });

  it('edits title and description via PATCH and saves them', async () => {
    const { api, user } = setup([{ title: 'ชื่อเดิม', description: 'คำอธิบายเดิม' }]);
    await screen.findByText('ชื่อเดิม');

    await user.click(screen.getByRole('button', { name: 'แก้ไขรายการ: ชื่อเดิม' }));

    const titleInput = screen.getByLabelText('ชื่อรายการ');
    const descriptionInput = screen.getByLabelText('รายละเอียด');
    await user.clear(titleInput);
    await user.type(titleInput, 'ชื่อใหม่');
    await user.clear(descriptionInput);
    await user.type(descriptionInput, 'คำอธิบายใหม่');
    await user.click(screen.getByRole('button', { name: 'บันทึก' }));

    expect(await screen.findByText('ชื่อใหม่')).toBeInTheDocument();
    expect(screen.getByText('คำอธิบายใหม่')).toBeInTheDocument();
    expect(screen.queryByText('ชื่อเดิม')).not.toBeInTheDocument();

    const patch = api.requests.find((request) => request.method === 'PATCH');
    expect(patch?.url).toBe('/api/v1/todos/1');
    expect(patch?.body).toEqual({ title: 'ชื่อใหม่', description: 'คำอธิบายใหม่' });
    expect(await screen.findByText('บันทึกการแก้ไขแล้ว')).toBeInTheDocument();
  });

  it('cancels editing with Escape without calling the API', async () => {
    const { api, user } = setup([{ title: 'ไม่ต้องแก้' }]);
    await screen.findByText('ไม่ต้องแก้');

    await user.click(screen.getByRole('button', { name: 'แก้ไขรายการ: ไม่ต้องแก้' }));
    await user.type(screen.getByLabelText('ชื่อรายการ'), ' เปลี่ยน');
    await user.keyboard('{Escape}');

    expect(screen.getByText('ไม่ต้องแก้')).toBeInTheDocument();
    expect(api.requests.some((request) => request.method === 'PATCH')).toBe(false);
  });

  it('deletes a todo only after confirmation via DELETE', async () => {
    const { api, user } = setup([{ title: 'จะถูกลบ', description: 'ทดสอบการลบ' }]);
    await screen.findByText('จะถูกลบ');

    // Cancel first — nothing should be deleted.
    await user.click(screen.getByRole('button', { name: 'ลบรายการ: จะถูกลบ' }));
    const dialog = screen.getByRole('alertdialog');
    expect(within(dialog).getByText('ลบรายการนี้?')).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'ยกเลิก' }));
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(api.requests.some((request) => request.method === 'DELETE')).toBe(false);

    // Confirm — DELETE is sent and the item disappears.
    await user.click(screen.getByRole('button', { name: 'ลบรายการ: จะถูกลบ' }));
    const confirmDialog = screen.getByRole('alertdialog');
    await user.click(within(confirmDialog).getByRole('button', { name: 'ลบรายการ' }));

    await waitFor(() => {
      expect(screen.queryByText('จะถูกลบ')).not.toBeInTheDocument();
    });
    expect(screen.getByText('ยังไม่มีรายการ Todo')).toBeInTheDocument();
    expect(api.requests.find((request) => request.method === 'DELETE')?.url).toBe(
      '/api/v1/todos/1'
    );
    expect(await screen.findByText('ลบรายการเรียบร้อยแล้ว')).toBeInTheDocument();
  });

  it('clears completed todos after confirmation', async () => {
    const { api, user } = setup([
      { title: 'งานค้าง' },
      { title: 'งานเสร็จ 1', completed: true },
      { title: 'งานเสร็จ 2', completed: true },
    ]);
    await screen.findByText('งานค้าง');

    await user.click(screen.getByRole('button', { name: 'ลบที่เสร็จแล้ว (2)' }));
    const dialog = screen.getByRole('alertdialog');
    expect(within(dialog).getByText('ลบรายการที่เสร็จแล้วทั้งหมด?')).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'ลบทั้งหมด (2)' }));

    await waitFor(() => {
      expect(screen.queryByText('งานเสร็จ 1')).not.toBeInTheDocument();
    });
    expect(screen.queryByText('งานเสร็จ 2')).not.toBeInTheDocument();
    expect(screen.getByText('งานค้าง')).toBeInTheDocument();
    expect(api.requests.some((request) => request.url === '/api/v1/todos/completed')).toBe(true);
  });

  it('filters by status and search, and resets the view from the empty state', async () => {
    const { user } = setup([
      { title: 'อ่านหนังสือ', description: 'เตรียมสอบ' },
      { title: 'ซื้อของ', completed: true },
      { title: 'ออกกำลังกาย', description: 'วิ่ง 5 กม.' },
    ]);
    await screen.findByText('อ่านหนังสือ');

    const searchInput = screen.getByRole('textbox', { name: 'ค้นหารายการ' });
    await user.type(searchInput, 'ออกกำลัง');
    expect(screen.getByText('ออกกำลังกาย')).toBeInTheDocument();
    expect(screen.queryByText('อ่านหนังสือ')).not.toBeInTheDocument();
    expect(screen.getByText('แสดง 1 จาก 3 รายการ')).toBeInTheDocument();

    await user.clear(searchInput);
    await user.type(searchInput, 'ไม่มีอยู่จริง');
    expect(screen.getByText('ไม่พบรายการที่ค้นหา')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'ล้างการค้นหาและตัวกรอง' }));
    expect(searchInput).toHaveValue('');
    expect(screen.getByText('อ่านหนังสือ')).toBeInTheDocument();
    expect(screen.getByText('ซื้อของ')).toBeInTheDocument();
    expect(screen.getByText('ออกกำลังกาย')).toBeInTheDocument();
  });

  it('shows the load error state when the API is offline, then retries successfully', async () => {
    const api = createMockApi([{ title: 'กลับมาแล้ว' }]);
    api.failNext({ method: 'GET', network: true });
    vi.stubGlobal('fetch', api.fetch);
    const user = userEvent.setup();
    render(<App />);

    expect(await screen.findByText('โหลดรายการไม่สำเร็จ')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('เชื่อมต่อเซิร์ฟเวอร์ไม่ได้');
    expect(screen.getByRole('textbox', { name: 'ค้นหารายการ' })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: 'ลองใหม่อีกครั้ง' }));

    expect(await screen.findByText('กลับมาแล้ว')).toBeInTheDocument();
    expect(screen.queryByText('โหลดรายการไม่สำเร็จ')).not.toBeInTheDocument();
  });
});
