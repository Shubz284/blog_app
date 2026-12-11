import Link from 'next/link';
import { notFound } from 'next/navigation';
import DeleteButton from '@/components/DeleteButton';
import { API, imgUrl, formatDate } from '@/lib/api';
import type { Post } from '@/lib/types';

export default async function PostDetails({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let res: Response;
  try {
    res = await fetch(`${API}/api/posts/${id}`, { cache: 'no-store' });
  } catch {
    return <p className="alert">Could not reach the server.</p>;
  }
  if (res.status === 404) notFound();
  if (!res.ok) return <p className="alert">Something went wrong.</p>;

  const post = (await res.json()) as Post;

  return (
    <article className="details">
      <Link href="/" className="btn">Back to all posts</Link>
      <h1>{post.title}</h1>
      <p className="published">Published {formatDate(post.publish_date)}</p>
      <img src={imgUrl(post.image)} alt={post.title} className="details-img" />
      <p className="content">{post.description}</p>
      <div className="actions">
        <Link href={`/posts/${post.id}/edit`} className="btn btn-primary">Edit post</Link>
        <DeleteButton id={post.id} title={post.title} label="Delete post" />
      </div>
    </article>
  );
}