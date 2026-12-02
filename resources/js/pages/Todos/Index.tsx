import { Form, Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';

interface Todo {
  id: number;
  title: string;
  notes: string | null;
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

  const totalCount = todos.length;
  const completedCount = todos.filter((todo) => todo.completed).length;
  const activeCount = totalCount - completedCount;
  const progress = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const filteredTodos = todos.filter((todo) => {
    if (filter === 'active') return !todo.completed;
    if (filter === 'completed') return todo.completed;
    return true;
  });

  const tabs: { key: Filter; label: string; count: number }[] = [
    { key: 'all', label: 'All', count: totalCount },
    { key: 'active', label: 'Active', count: activeCount },
    { key: 'completed', label: 'Completed', count: completedCount },
  ];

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

      <div className="min-h-screen bg-canvas px-4 py-12 text-ink sm:px-6 sm:py-16">
        <div className="mx-auto flex max-w-2xl flex-col gap-8">
          <header className="flex flex-col gap-4">
            <div className="flex items-end justify-between gap-4">
              <div className="flex flex-col gap-1">
                <span className="text-xs font-medium tracking-widest text-accent uppercase">
                  Workspace
                </span>
                <h1 className="font-serif text-4xl leading-none tracking-tight sm:text-5xl">
                  Today&rsquo;s Tasks
                </h1>
              </div>

              <div className="flex flex-col items-end gap-0.5 tabular-nums">
                <span className="text-sm font-medium text-ink">
                  {activeCount} {activeCount === 1 ? 'task' : 'tasks'} left
                </span>
                <span className="text-xs text-ink-muted">
                  {completedCount} of {totalCount} done
                </span>
              </div>
            </div>

            <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-muted">
              <div
                className="h-full rounded-full bg-accent transition-all duration-300 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
          </header>

          <Form action="/todos" method="post" resetOnSuccess>
            {({ errors, processing }) => (
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2 rounded-2xl border border-line bg-surface p-2 shadow-card transition focus-within:border-accent/60 focus-within:ring-4 focus-within:ring-accent/10">
                  <input
                    type="text"
                    name="title"
                    placeholder="Add a new task..."
                    autoFocus
                    className="grow bg-transparent px-3 py-2 text-sm text-ink placeholder:text-ink-muted/70 focus:outline-none sm:text-base"
                  />
                  <button
                    type="submit"
                    disabled={processing}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-accent px-4 py-2.5 text-sm font-medium text-white shadow-input transition hover:bg-accent-hover active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <svg
                      className="size-4"
                      viewBox="0 0 16 16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                    >
                      <path d="M8 3.5v9M3.5 8h9" />
                    </svg>
                    <span>Add</span>
                  </button>
                </div>

                {errors.title && (
                  <p className="px-2 text-xs font-medium text-accent">
                    {errors.title}
                  </p>
                )}
              </div>
            )}
          </Form>

          <section className="overflow-hidden rounded-2xl border border-line bg-surface shadow-card">
            <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
              <div className="inline-flex items-center gap-1 rounded-xl bg-surface-muted p-1">
                {tabs.map((tab) => {
                  const isActive = filter === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setFilter(tab.key)}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                        isActive
                          ? 'bg-surface text-ink shadow-input'
                          : 'text-ink-muted hover:text-ink'
                      }`}
                    >
                      <span>{tab.label}</span>
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[11px] leading-none tabular-nums ${
                          isActive
                            ? 'bg-surface-muted text-ink'
                            : 'text-ink-muted/80'
                        }`}
                      >
                        {tab.count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {totalCount > 0 && (
                <span className="hidden text-xs text-ink-muted sm:inline">
                  Click a task to open notes
                </span>
              )}
            </div>

            {filteredTodos.length === 0 ? (
              <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
                <div className="flex size-12 items-center justify-center rounded-2xl bg-surface-muted text-ink-muted">
                  <svg
                    className="size-6"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M9 11l3 3L22 4" />
                    <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
                  </svg>
                </div>
                <div className="flex flex-col gap-1">
                  <p className="text-sm font-medium text-ink">
                    {totalCount === 0
                      ? 'Your list is clear'
                      : `No ${filter} tasks`}
                  </p>
                  <p className="text-xs text-ink-muted">
                    {totalCount === 0
                      ? 'Add your first task above to get started.'
                      : 'Switch filters above to see your other tasks.'}
                  </p>
                </div>
              </div>
            ) : (
              <ul className="divide-y divide-line">
                {filteredTodos.map((todo) => (
                  <li
                    key={todo.id}
                    className="group flex items-center gap-3.5 px-4 py-3.5 transition hover:bg-surface-muted/40"
                  >
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={todo.completed}
                      aria-label={`Mark "${todo.title}" as ${todo.completed ? 'incomplete' : 'complete'}`}
                      onClick={() => toggleTodo(todo)}
                      className={`flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-full border transition ${
                        todo.completed
                          ? 'border-success bg-success text-white'
                          : 'border-line bg-surface hover:border-accent'
                      }`}
                    >
                      {todo.completed && (
                        <svg
                          className="size-3"
                          viewBox="0 0 12 12"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M2.5 6.5L5 9l4.5-6" />
                        </svg>
                      )}
                    </button>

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
                        className="grow rounded-lg border border-accent/60 bg-surface px-2.5 py-1 text-sm text-ink ring-4 ring-accent/10 focus:outline-none"
                      />
                    ) : (
                      <Link
                        href={`/todos/${todo.id}`}
                        className={`flex grow items-center gap-2 text-sm leading-relaxed transition hover:text-accent sm:text-[15px] ${
                          todo.completed
                            ? 'text-ink-muted line-through decoration-ink-muted/60'
                            : 'text-ink'
                        }`}
                      >
                        <span className="truncate">{todo.title}</span>
                        {todo.notes?.trim() && (
                          <span className="inline-flex shrink-0 items-center rounded-md bg-surface-muted px-1.5 py-0.5 text-[11px] font-medium text-ink-muted no-underline">
                            Notes
                          </span>
                        )}
                      </Link>
                    )}

                    <div className="flex shrink-0 items-center gap-1 opacity-100 transition sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
                      {editingId !== todo.id && (
                        <button
                          type="button"
                          onClick={() => startEditing(todo)}
                          aria-label={`Edit "${todo.title}"`}
                          className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-ink-muted transition hover:bg-surface-muted hover:text-ink"
                        >
                          <svg
                            className="size-4"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.75"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M12 20h9" />
                            <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
                          </svg>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => deleteTodo(todo)}
                        aria-label={`Delete "${todo.title}"`}
                        className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-ink-muted transition hover:bg-accent/10 hover:text-accent"
                      >
                        <svg
                          className="size-4"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.75"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M3 6h18" />
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
                          <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                        </svg>
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
