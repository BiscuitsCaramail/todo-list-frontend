import { vi } from 'vitest';
import type { Todo } from '../types/todo';

export interface SeedTodo {
  title: string;
  description?: string;
  completed?: boolean;
}

export interface RecordedRequest {
  method: string;
  url: string;
  body: Record<string, unknown> | null;
}

interface FailInstruction {
  method: string;
  network?: boolean;
  status?: number;
  code?: string;
  message?: string;
}

function fakeResponse(status: number, body: unknown): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
    text: async () => (body === undefined ? '' : JSON.stringify(body)),
    headers: new Headers({ 'Content-Type': 'application/json' }),
  } as unknown as Response;
}

/**
 * In-memory implementation of the Todo REST API used by component tests.
 * Mirrors the real server's routes, envelopes and status codes.
 */
export function createMockApi(seed: SeedTodo[] = []) {
  let nextId = 1;
  let clock = Date.parse('2026-12-17T10:00:00.000Z');
  const todos: Todo[] = [];

  const stamp = () => new Date((clock += 1000)).toISOString();

  // Seed items are given in display order (newest first).
  for (const item of seed) {
    todos.push({
      id: nextId++,
      title: item.title,
      description: item.description ?? '',
      completed: item.completed ?? false,
      createdAt: stamp(),
      updatedAt: stamp(),
    });
  }

  const requests: RecordedRequest[] = [];
  let failNext: FailInstruction | null = null;

  const notFound = () =>
    fakeResponse(404, {
      error: { code: 'TODO_NOT_FOUND', message: 'ไม่พบรายการ todo', details: null },
    });

  const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input.toString();
    const method = (init?.method ?? 'GET').toUpperCase();
    const body = init?.body ? (JSON.parse(String(init.body)) as Record<string, unknown>) : null;

    requests.push({ method, url, body });

    if (url.endsWith('/todos/completed') && method === 'DELETE') {
      const before = todos.length;
      for (let index = todos.length - 1; index >= 0; index -= 1) {
        if (todos[index].completed) todos.splice(index, 1);
      }
      return fakeResponse(200, { data: { deleted: before - todos.length } });
    }

    if (failNext && failNext.method === method) {
      const instruction = failNext;
      failNext = null;
      if (instruction.network) {
        throw new TypeError('Failed to fetch');
      }
      return fakeResponse(instruction.status ?? 500, {
        error: {
          code: instruction.code ?? 'INTERNAL_ERROR',
          message: instruction.message ?? 'เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์',
          details: null,
        },
      });
    }

    const path = url.replace(/^.*\/api\/v1/, '').split('?')[0];

    if (path === '/todos' && method === 'GET') {
      return fakeResponse(200, {
        data: todos.map((todo) => ({ ...todo })),
        meta: {
          total: todos.length,
          active: todos.filter((todo) => !todo.completed).length,
          completed: todos.filter((todo) => todo.completed).length,
          count: todos.length,
        },
      });
    }

    if (path === '/todos' && method === 'POST') {
      const title = String(body?.title ?? '').trim();
      if (!title) {
        return fakeResponse(400, {
          error: {
            code: 'VALIDATION_ERROR',
            message: 'ข้อมูลที่ส่งมาไม่ถูกต้อง',
            details: [{ field: 'title', message: 'ชื่อรายการต้องไม่ว่างเปล่า' }],
          },
        });
      }
      const now = stamp();
      const created: Todo = {
        id: nextId++,
        title,
        description: String(body?.description ?? '').trim(),
        completed: false,
        createdAt: now,
        updatedAt: now,
      };
      todos.unshift(created);
      return fakeResponse(201, { data: { ...created } });
    }

    const idMatch = path.match(/^\/todos\/(\d+)$/);
    if (idMatch) {
      const id = Number(idMatch[1]);
      const index = todos.findIndex((todo) => todo.id === id);
      if (index === -1) return notFound();

      if (method === 'PATCH') {
        const current = todos[index];
        const updated: Todo = {
          ...current,
          title: body?.title !== undefined ? String(body.title) : current.title,
          description:
            body?.description !== undefined ? String(body.description) : current.description,
          completed:
            body?.completed !== undefined ? Boolean(body.completed) : current.completed,
          updatedAt: stamp(),
        };
        todos[index] = updated;
        return fakeResponse(200, { data: { ...updated } });
      }

      if (method === 'DELETE') {
        todos.splice(index, 1);
        return fakeResponse(204, undefined);
      }
    }

    return fakeResponse(404, {
      error: { code: 'ROUTE_NOT_FOUND', message: 'ไม่พบ endpoint', details: null },
    });
  });

  return {
    fetch: fetchMock,
    requests,
    todos,
    failNext(instruction: FailInstruction) {
      failNext = instruction;
    },
  };
}
