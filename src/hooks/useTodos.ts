import { useCallback, useEffect, useState } from 'react';
import { todoApi, type CreateTodoInput, type UpdateTodoPatch } from '../services/api';
import { getErrorMessage } from '../lib/errors';
import type { Todo } from '../types/todo';

export interface UseTodosResult {
  todos: Todo[];
  loading: boolean;
  loadError: string | null;
  busyIds: ReadonlySet<number>;
  reload: () => void;
  addTodo: (input: CreateTodoInput) => Promise<Todo>;
  toggleTodo: (id: number, completed: boolean) => Promise<Todo>;
  editTodo: (id: number, patch: UpdateTodoPatch) => Promise<Todo>;
  removeTodo: (id: number) => Promise<void>;
  clearCompleted: () => Promise<number>;
}

/**
 * Owns all todo data. Every mutation is sent to the REST API first and the
 * local list is updated from the server response, so a page refresh always
 * shows exactly what is stored in MariaDB.
 */
export function useTodos(): UseTodosResult {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [busyIds, setBusyIds] = useState<ReadonlySet<number>>(new Set());
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    setLoading(true);
    setLoadError(null);

    todoApi
      .list(controller.signal)
      .then((data) => {
        if (!active) return;
        setTodos(data);
        setLoading(false);
      })
      .catch((error: unknown) => {
        if (!active || controller.signal.aborted) return;
        setLoadError(getErrorMessage(error));
        setLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [reloadToken]);

  const reload = useCallback(() => {
    setReloadToken((token) => token + 1);
  }, []);

  const markBusy = useCallback((id: number, busy: boolean) => {
    setBusyIds((previous) => {
      const next = new Set(previous);
      if (busy) next.add(id);
      else next.delete(id);
      return next;
    });
  }, []);

  const addTodo = useCallback(async (input: CreateTodoInput): Promise<Todo> => {
    const created = await todoApi.create(input);
    setTodos((previous) => [created, ...previous.filter((todo) => todo.id !== created.id)]);
    return created;
  }, []);

  const toggleTodo = useCallback(
    async (id: number, completed: boolean): Promise<Todo> => {
      markBusy(id, true);
      // Optimistic update so the checkbox reacts instantly.
      setTodos((previous) =>
        previous.map((todo) => (todo.id === id ? { ...todo, completed } : todo))
      );
      try {
        const updated = await todoApi.update(id, { completed });
        setTodos((previous) =>
          previous.map((todo) => (todo.id === id ? updated : todo))
        );
        return updated;
      } catch (error) {
        // Roll back on failure.
        setTodos((previous) =>
          previous.map((todo) => (todo.id === id ? { ...todo, completed: !completed } : todo))
        );
        throw error;
      } finally {
        markBusy(id, false);
      }
    },
    [markBusy]
  );

  const editTodo = useCallback(
    async (id: number, patch: UpdateTodoPatch): Promise<Todo> => {
      markBusy(id, true);
      try {
        const updated = await todoApi.update(id, patch);
        setTodos((previous) =>
          previous.map((todo) => (todo.id === id ? updated : todo))
        );
        return updated;
      } finally {
        markBusy(id, false);
      }
    },
    [markBusy]
  );

  const removeTodo = useCallback(
    async (id: number): Promise<void> => {
      markBusy(id, true);
      try {
        await todoApi.remove(id);
        setTodos((previous) => previous.filter((todo) => todo.id !== id));
      } finally {
        markBusy(id, false);
      }
    },
    [markBusy]
  );

  const clearCompleted = useCallback(async (): Promise<number> => {
    const result = await todoApi.clearCompleted();
    setTodos((previous) => previous.filter((todo) => !todo.completed));
    return result.deleted;
  }, []);

  return {
    todos,
    loading,
    loadError,
    busyIds,
    reload,
    addTodo,
    toggleTodo,
    editTodo,
    removeTodo,
    clearCompleted,
  };
}
