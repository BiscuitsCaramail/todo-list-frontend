import type { Todo } from '../types/todo';

export interface ValidationDetail {
  field: string;
  message: string;
}

interface ApiErrorBody {
  error?: {
    code?: string;
    message?: string;
    details?: ValidationDetail[] | null;
  };
}

interface DataEnvelope<T> {
  data: T;
}

const rawBaseUrl = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '/api/v1';
export const API_BASE_URL = rawBaseUrl.replace(/\/+$/, '');

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details: ValidationDetail[] | null;

  constructor(
    status: number,
    code: string,
    message: string,
    details: ValidationDetail[] | null = null
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set('Accept', 'application/json');
  if (init.body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, { ...init, headers });
  } catch (cause) {
    if (cause instanceof DOMException && cause.name === 'AbortError') {
      throw cause;
    }
    throw new ApiError(0, 'NETWORK_ERROR', 'ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ได้');
  }

  if (response.status === 204) {
    return undefined as T;
  }

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const error = (payload as ApiErrorBody | null)?.error;
    throw new ApiError(
      response.status,
      error?.code ?? 'UNKNOWN_ERROR',
      error?.message ?? `คำขอไม่สำเร็จ (HTTP ${response.status})`,
      error?.details ?? null
    );
  }

  return (payload as DataEnvelope<T>).data;
}

export interface CreateTodoInput {
  title: string;
  description?: string;
}

export interface UpdateTodoPatch {
  title?: string;
  description?: string;
  completed?: boolean;
}

export const todoApi = {
  list(signal?: AbortSignal): Promise<Todo[]> {
    return request<Todo[]>('/todos', { signal });
  },

  create(input: CreateTodoInput): Promise<Todo> {
    return request<Todo>('/todos', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  update(id: number, patch: UpdateTodoPatch): Promise<Todo> {
    return request<Todo>(`/todos/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
  },

  remove(id: number): Promise<void> {
    return request<void>(`/todos/${id}`, { method: 'DELETE' });
  },

  clearCompleted(): Promise<{ deleted: number }> {
    return request<{ deleted: number }>('/todos/completed', { method: 'DELETE' });
  },
};
