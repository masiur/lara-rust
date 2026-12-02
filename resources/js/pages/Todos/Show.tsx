import { Head, Link, router, useForm } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import Markdown from '../../components/Markdown';

interface Todo {
  id: number;
  title: string;
  notes: string | null;
  completed: boolean;
}

interface Props {
  todo: Todo;
}

type EditorMode = 'preview' | 'write' | 'split';

export default function Show({ todo }: Props) {
  const [mode, setMode] = useState<EditorMode>(
    todo.notes?.trim() ? 'preview' : 'write',
  );
  const [savedNotice, setSavedNotice] = useState(false);

  const form = useForm({
    title: todo.title,
    notes: todo.notes ?? '',
  });

  function save() {
    form.patch(`/todos/${todo.id}`, {
      preserveScroll: true,
      onSuccess: () => {
        setSavedNotice(true);
        window.setTimeout(() => setSavedNotice(false), 2000);
      },
    });
  }

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (form.isDirty && !form.processing) {
          save();
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [form.isDirty, form.processing, form.data.title, form.data.notes]);

  function toggleComplete() {
    router.patch(
      `/todos/${todo.id}`,
      { completed: !todo.completed },
      { preserveScroll: true },
    );
  }

  function deleteTodo() {
    router.delete(`/todos/${todo.id}`);
  }

  const modes: { key: EditorMode; label: string }[] = [
    { key: 'preview', label: 'Preview' },
    { key: 'write', label: 'Write' },
    { key: 'split', label: 'Split' },
  ];

  return (
    <>
      <Head title={todo.title} />

      <div className="min-h-screen bg-canvas px-4 py-10 text-ink sm:px-6 sm:py-14">
        <div className="mx-auto flex max-w-4xl flex-col gap-6">
          <nav className="flex items-center justify-between gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-sm font-medium text-ink-muted transition hover:bg-surface-muted hover:text-ink"
            >
              <svg
                className="size-4"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M10 3.5L5.5 8l4.5 4.5" />
              </svg>
              <span>All Tasks</span>
            </Link>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleComplete}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                  todo.completed
                    ? 'border-success/30 bg-success/10 text-success'
                    : 'border-line bg-surface text-ink-muted hover:border-accent/50 hover:text-ink'
                }`}
              >
                <span
                  className={`size-2 rounded-full ${
                    todo.completed ? 'bg-success' : 'bg-ink-muted/50'
                  }`}
                />
                <span>{todo.completed ? 'Completed' : 'Mark complete'}</span>
              </button>

              <button
                type="button"
                onClick={deleteTodo}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink-muted transition hover:border-accent/40 hover:bg-accent/10 hover:text-accent"
              >
                Delete
              </button>
            </div>
          </nav>

          <article className="overflow-hidden rounded-2xl border border-line bg-surface shadow-card">
            <div className="flex flex-col gap-3 border-b border-line px-6 py-6 sm:px-8">
              <input
                type="text"
                value={form.data.title}
                onChange={(e) => form.setData('title', e.target.value)}
                placeholder="Task title"
                className={`w-full bg-transparent font-serif text-3xl leading-tight tracking-tight focus:outline-none sm:text-4xl ${
                  todo.completed ? 'text-ink-muted line-through' : 'text-ink'
                }`}
              />
              {form.errors.title && (
                <p className="text-xs font-medium text-accent">
                  {form.errors.title}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="inline-flex items-center gap-1 rounded-xl bg-surface-muted p-1">
                  {modes.map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setMode(tab.key)}
                      className={`cursor-pointer rounded-lg px-3 py-1 text-xs font-medium transition ${
                        mode === tab.key
                          ? 'bg-surface text-ink shadow-input'
                          : 'text-ink-muted hover:text-ink'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-3">
                  {savedNotice && (
                    <span className="text-xs font-medium text-success">
                      Saved
                    </span>
                  )}
                  {form.isDirty && !savedNotice && (
                    <span className="text-xs text-ink-muted">
                      Unsaved changes
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={save}
                    disabled={form.processing || !form.isDirty}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-accent px-4 py-1.5 text-xs font-medium text-white shadow-input transition hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <span>{form.processing ? 'Saving...' : 'Save'}</span>
                    <kbd className="hidden rounded bg-white/15 px-1.5 py-0.5 font-mono text-[10px] sm:inline">
                      ⌘S
                    </kbd>
                  </button>
                </div>
              </div>
            </div>

            <div
              className={
                mode === 'split'
                  ? 'grid divide-y divide-line md:grid-cols-2 md:divide-x md:divide-y-0'
                  : ''
              }
            >
              {(mode === 'write' || mode === 'split') && (
                <div className="flex flex-col">
                  <textarea
                    value={form.data.notes}
                    onChange={(e) => form.setData('notes', e.target.value)}
                    placeholder={`Write detailed notes in Markdown...\n\n## Checklist\n- [ ] First step\n- [ ] Second step\n\n> Tip: Press Cmd+S to save.`}
                    rows={16}
                    className="min-h-[380px] w-full resize-y bg-transparent px-6 py-6 font-mono text-sm leading-relaxed text-ink placeholder:text-ink-muted/60 focus:outline-none sm:px-8"
                  />
                </div>
              )}

              {(mode === 'preview' || mode === 'split') && (
                <div className="min-h-[380px] px-6 py-6 sm:px-8">
                  {form.data.notes.trim() ? (
                    <Markdown content={form.data.notes} />
                  ) : (
                    <div className="flex h-full min-h-[320px] flex-col items-center justify-center gap-2 text-center">
                      <p className="text-sm font-medium text-ink">
                        No notes yet
                      </p>
                      <p className="text-xs text-ink-muted">
                        Switch to Write mode to add Markdown details, checklists,
                        and code blocks.
                      </p>
                      <button
                        type="button"
                        onClick={() => setMode('write')}
                        className="mt-2 cursor-pointer rounded-xl bg-surface-muted px-3.5 py-1.5 text-xs font-medium text-ink transition hover:bg-line"
                      >
                        Start writing
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </article>
        </div>
      </div>
    </>
  );
}
