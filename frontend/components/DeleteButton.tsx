'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { API } from '@/lib/api';

interface DeleteButtonProps {
  id: number;
  title: string;
  label?: string;
}

export default function DeleteButton({ id, title, label = 'Delete' }: DeleteButtonProps) {
  const router = useRouter();
  const [open, setOpen] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !loading) setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, loading]);

  async function handleDelete(): Promise<void> {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API}/api/posts/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      setOpen(false);
      router.push('/');
      router.refresh();
    } catch {
      setError('Failed to delete the post. Please try again.');
    }
    setLoading(false);
  }

  return (
    <>
      <button type="button" className="btn btn-danger" onClick={() => setOpen(true)}>
        {label}
      </button>

      {open && (
        <div className="overlay" onClick={() => !loading && setOpen(false)}>
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <h2>Delete this post?</h2>
            <p>“{title}” and its image will be removed. You can’t undo this.</p>
            {error && <p className="error">{error}</p>}
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-danger-solid"
                onClick={handleDelete}
                disabled={loading}
              >
                {loading ? 'Deleting...' : 'Delete post'}
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => setOpen(false)}
                disabled={loading}
              >
                Keep post
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}