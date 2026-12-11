import { notFound } from 'next/navigation';
import PostForm from '@/components/PostForm';
import { API } from '@/lib/api';
import type { Post } from '@/lib/types';

export default async function EditPost({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const res = await fetch(`${API}/api/posts/${id}`, { cache: 'no-store' });
  if (res.status === 404) notFound();
  if (!res.ok) return <p className="alert">Could not load the post.</p>;

  const post = (await res.json()) as Post;
  return <PostForm initialData={post} />;
}