import { Form, Head, router } from '@inertiajs/react';
import { useState } from 'react';

interface Todo {
  id: number;
  title: string;
  completed: boolean;
}

interface Props {
  todos: Todo[];
}

type Filter = 'all' | 'active' | 'completed';

export default function Index({ todos }: Props) {
  const [filter, setFilter] = useState<Filter>('all');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingTitle, setEditingTitle] = useState('');

  const remaining = todos.filter((todo) => !todo.completed).length;
  const filteredTodos = todos.filter((todo) => {
    if (filter === 'active') return !todo.completed;
    if (filter === 'completed') return todo.completed;
    return true;
  });

  function toggleTodo(todo: Todo) {
    router.patch(
      `/todos/${todo.id}`,
      { completed: !todo.completed },
      { preserveScroll: true },
    );
  }

  function startEditing(todo: Todo) {
    setEditingId(todo.id);
    setEditingTitle(todo.title);
  }

  function saveEdit(todo: Todo) {
    const trimmed = editingTitle.trim();
    if (!trimmed || trimmed === todo.title) {
      setEditingId(null);
      return;
    }

    router.patch(
      `/todos/${todo.id}`,
      { title: trimmed },
      {
        preserveScroll: true,
        onSuccess: () => setEditingId(null),
      },
    );
  }

  function deleteTodo(todo: Todo) {
    router.delete(`/todos/${todo.id}`, { preserveScroll: true });
  }

  return (
    <>
      <Head title="Todos" />

      <div className="min-h-screen bg-zinc-50 px-4 py-12 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
        <div className="mx-auto flex max-w-xl flex-col gap-6">
          <header className="flex items-baseline justify-between">
            <h1 className="text-3xl font-semibold tracking-tight">Todos</h1>
            <span className="text-sm text-zinc-500 dark:text-zinc-400">
              {remaining} {remaining === 1 ? 'item' : 'items'} left
            </span>
          </header>

          <Form action="/todos" method="post" resetOnSuccess>
            {({ errors, processing }) => (
              <div className="flex flex-col gap-1.5">
                <div className="flex gap-2">
                  <input
                    type="text"
                    name="title"
                    placeholder="What needs to be done?"
                    autoFocus
                    className="grow rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm shadow-xs outline-none focus:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:focus:border-zinc-300"
                  />
                  <button
                    type="submit"
                    disabled={processing}
                    className="shrink-0 rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
                  >
                    Add
                  </button>
                </div>
                {errors.title && (
                  <p className="text-sm text-red-600 dark:text-red-400">
                    {errors.title}
                  </p>
                )}
              </div>
            )}
          </Form>

          <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex items-center gap-1 border-b border-zinc-200 px-3 py-2 text-xs font-medium dark:border-zinc-800">
              {(['all', 'active', 'completed'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`rounded-md px-2.5 py-1 capitalize transition ${
                    filter === tab
                      ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                      : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {filteredTodos.length === 0 ? (
              <p className="px-4 py-10 text-center text-sm text-zinc-500 dark:text-zinc-400">
                {todos.length === 0
                  ? 'No todos yet. Add one above!'
                  : `No ${filter} todos.`}
              </p>
            ) : (
              <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {filteredTodos.map((todo) => (
                  <li
                    key={todo.id}
                    className="flex items-center gap-3 px-4 py-3"
                  >
                    <input
                      type="checkbox"
                      checked={todo.completed}
                      onChange={() => toggleTodo(todo)}
                      aria-label={`Mark "${todo.title}" as ${todo.completed ? 'incomplete' : 'complete'}`}
                      className="size-4 shrink-0 cursor-pointer rounded border-zinc-300 accent-zinc-900 dark:border-zinc-700 dark:accent-zinc-100"
                    />

                    {editingId === todo.id ? (
                      <input
                        type="text"
                        value={editingTitle}
                        onChange={(e) => setEditingTitle(e.target.value)}
                        onBlur={() => saveEdit(todo)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') saveEdit(todo);
                          if (e.key === 'Escape') setEditingId(null);
                        }}
                        autoFocus
                        className="grow rounded border border-zinc-300 bg-white px-2 py-1 text-sm outline-none focus:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:focus:border-zinc-300"
                      />
                    ) : (
                      <span
                        onDoubleClick={() => startEditing(todo)}
                        className={`grow text-sm ${
                          todo.completed
                            ? 'text-zinc-400 line-through dark:text-zinc-500'
                            : ''
                        }`}
                      >
                        {todo.title}
                      </span>
                    )}

                    <div className="flex shrink-0 items-center gap-1">
                      {editingId !== todo.id && (
                        <button
                          type="button"
                          onClick={() => startEditing(todo)}
                          className="rounded px-2 py-1 text-xs text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                        >
                          Edit
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => deleteTodo(todo)}
                        className="rounded px-2 py-1 text-xs text-red-600 transition hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/50"
                      >
                        Delete
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
