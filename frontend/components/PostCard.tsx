import Link from 'next/link';
import { imgUrl, formatDate } from '@/lib/api';
import type { Post } from '@/lib/types';
import DeleteButton from './DeleteButton';

interface PostCardProps {
  post: Post;
}

export default function PostCard({ post }: PostCardProps) {
  return (
    <article className="card">
      <Link href={`/posts/${post.id}`}>
        <img src={imgUrl(post.image)} alt={post.title} className="card-img" />
      </Link>
      <p className="card-date">{formatDate(post.publish_date)}</p>
      <h3 className="card-title">{post.title}</h3>
      <p className="card-text clamp">{post.description}</p>
      <div className="card-actions">
        <Link href={`/posts/${post.id}`} className="btn">Read</Link>
        <Link href={`/posts/${post.id}/edit`} className="btn">Edit</Link>
        <DeleteButton id={post.id} title={post.title} />
      </div>
    </article>
  );
}