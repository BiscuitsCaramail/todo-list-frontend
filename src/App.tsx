import { useCallback, useMemo, useState } from 'react';
import { Header } from './components/Header';
import { SummaryCard } from './components/SummaryCard';
import { AddTodoForm } from './components/AddTodoForm';
import { TodoToolbar } from './components/TodoToolbar';
import { LoadErrorState, TodoList, TodoListSkeleton } from './components/TodoList';
import { ConfirmDialog } from './components/ConfirmDialog';
import { ToastStack } from './components/ToastStack';
import { Footer } from './components/Footer';
import { useTodos } from './hooks/useTodos';
import { useToasts } from './hooks/useToasts';
import { getErrorMessage } from './lib/errors';
import type { CreateTodoInput, UpdateTodoPatch } from './services/api';
import type { Todo, TodoFilter } from './types/todo';

type ConfirmState =
  | { kind: 'delete'; todo: Todo }
  | { kind: 'clear'; count: number }
  | null;

export default function App() {
  const {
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
  } = useTodos();
  const { toasts, pushToast, dismissToast } = useToasts();

  const [filter, setFilter] = useState<TodoFilter>('all');
  const [search, setSearch] = useState('');
  const [confirm, setConfirm] = useState<ConfirmState>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  const counts = useMemo(
    () => ({
      total: todos.length,
      active: todos.filter((todo) => !todo.completed).length,
      completed: todos.filter((todo) => todo.completed).length,
    }),
    [todos]
  );

  const normalizedSearch = search.trim().toLocaleLowerCase('th');

  const visibleTodos = useMemo(() => {
    return todos.filter((todo) => {
      if (filter === 'active' && todo.completed) return false;
      if (filter === 'completed' && !todo.completed) return false;
      if (normalizedSearch) {
        const haystack = `${todo.title} ${todo.description}`.toLocaleLowerCase('th');
        if (!haystack.includes(normalizedSearch)) return false;
      }
      return true;
    });
  }, [todos, filter, normalizedSearch]);

  const handleAdd = useCallback(
    async (input: CreateTodoInput) => {
      await addTodo(input);
      pushToast('เพิ่มรายการลงใน Todo List แล้ว', 'success');
      // Make sure the newly created todo is visible in the current view.
      if (filter === 'completed') setFilter('all');
      if (normalizedSearch) setSearch('');
    },
    [addTodo, filter, normalizedSearch, pushToast]
  );

  const handleToggle = useCallback(
    async (todo: Todo) => {
      try {
        const updated = await toggleTodo(todo.id, !todo.completed);
        pushToast(
          updated.completed
            ? 'เยี่ยม! ทำเครื่องหมายว่าเสร็จสิ้นแล้ว'
            : 'ย้ายกลับไปไว้ในรายการที่ต้องทำแล้ว',
          updated.completed ? 'success' : 'info'
        );
      } catch (error) {
        pushToast(getErrorMessage(error), 'error');
      }
    },
    [toggleTodo, pushToast]
  );

  const handleEdit = useCallback(
    async (id: number, patch: UpdateTodoPatch) => {
      const updated = await editTodo(id, patch);
      pushToast('บันทึกการแก้ไขแล้ว', 'success');
      return updated;
    },
    [editTodo, pushToast]
  );

  const requestDelete = useCallback((todo: Todo) => {
    setConfirm({ kind: 'delete', todo });
  }, []);

  const requestClearCompleted = useCallback(() => {
    setConfirm({ kind: 'clear', count: counts.completed });
  }, [counts.completed]);

  const closeConfirm = useCallback(() => {
    if (!confirmBusy) setConfirm(null);
  }, [confirmBusy]);

  const handleConfirm = useCallback(async () => {
    if (!confirm || confirmBusy) return;
    setConfirmBusy(true);
    try {
      if (confirm.kind === 'delete') {
        await removeTodo(confirm.todo.id);
        pushToast('ลบรายการเรียบร้อยแล้ว', 'info');
      } else {
        const deleted = await clearCompleted();
        pushToast(`ลบรายการที่เสร็จแล้ว ${deleted} รายการ`, 'info');
      }
    } catch (error) {
      pushToast(getErrorMessage(error), 'error');
    } finally {
      setConfirmBusy(false);
      setConfirm(null);
    }
  }, [confirm, confirmBusy, removeTodo, clearCompleted, pushToast]);

  const resetView = useCallback(() => {
    setFilter('all');
    setSearch('');
  }, []);

  let dialogProps = {
    open: false,
    title: '',
    description: '',
    confirmLabel: '',
  };
  if (confirm?.kind === 'delete') {
    dialogProps = {
      open: true,
      title: 'ลบรายการนี้?',
      description: `“${confirm.todo.title}” จะถูกลบออกจากรายการอย่างถาวร ไม่สามารถกู้คืนได้`,
      confirmLabel: 'ลบรายการ',
    };
  } else if (confirm?.kind === 'clear') {
    dialogProps = {
      open: true,
      title: 'ลบรายการที่เสร็จแล้วทั้งหมด?',
      description: `รายการที่ทำเครื่องหมายว่าเสร็จแล้ว ${confirm.count} รายการจะถูกลบอย่างถาวร ไม่สามารถกู้คืนได้`,
      confirmLabel: `ลบทั้งหมด (${confirm.count})`,
    };
  }

  return (
    <div className="app">
      <div className="app__backdrop" aria-hidden="true">
        <div className="app__decor app__decor--one" />
        <div className="app__decor app__decor--two" />
      </div>

      <Header />

      <main className="app__main">
        <SummaryCard
          total={counts.total}
          active={counts.active}
          completed={counts.completed}
          loading={loading}
        />

        <AddTodoForm onAdd={handleAdd} />

        <section className="board" aria-label="รายการ Todo">
          <TodoToolbar
            filter={filter}
            onFilterChange={setFilter}
            counts={counts}
            search={search}
            onSearchChange={setSearch}
            disabled={loading || Boolean(loadError)}
          />

          {loading ? (
            <TodoListSkeleton />
          ) : loadError ? (
            <LoadErrorState message={loadError} onRetry={reload} />
          ) : (
            <TodoList
              todos={visibleTodos}
              filter={filter}
              search={normalizedSearch}
              counts={counts}
              busyIds={busyIds}
              onToggle={handleToggle}
              onEdit={handleEdit}
              onDelete={requestDelete}
              onClearCompleted={requestClearCompleted}
              onResetView={resetView}
            />
          )}
        </section>
      </main>

      <Footer />

      <ConfirmDialog
        {...dialogProps}
        busy={confirmBusy}
        onConfirm={handleConfirm}
        onCancel={closeConfirm}
      />

      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
