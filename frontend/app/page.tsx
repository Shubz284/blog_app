import Link from 'next/link';
import PostCard from '@/components/PostCard';
import { API } from '@/lib/api';
import type { Post } from '@/lib/types';

type PostsResult = { posts: Post[]; error?: never } | { posts?: never; error: true };

async function getPosts(): Promise<PostsResult> {
  try {
    const res = await fetch(`${API}/api/posts`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed');
    return { posts: (await res.json()) as Post[] };
  } catch {
    return { error: true };
  }
}

export default async function Home() {
  const { posts, error } = await getPosts();

  return (
    <>
      {error ? (
        <p className="alert">Could not load posts. Is the backend running on {API}?</p>
      ) : posts.length === 0 ? (
        <div className="empty">
          <p>No posts yet.</p>
          <Link href="/posts/new" className="btn btn-primary">Create your first post</Link>
        </div>
      ) : (
        <div className="grid">
          {posts.map((p) => <PostCard key={p.id} post={p} />)}
        </div>
      )}
    </>
  );
}