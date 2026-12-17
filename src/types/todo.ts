export interface Todo {
  id: number;
  title: string;
  description: string;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TodoCounts {
  total: number;
  active: number;
  completed: number;
}

export type TodoFilter = 'all' | 'active' | 'completed';
