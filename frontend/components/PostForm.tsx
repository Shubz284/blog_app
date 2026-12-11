'use client';
import { useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { API, imgUrl } from '@/lib/api';
import type { Post, FormErrors } from '@/lib/types';

const MAX_SIZE = 2 * 1024 * 1024;
const TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const IMAGE_MSG = 'Choose a JPG, PNG or WebP image under 2 MB.';

interface PostFormProps {
  initialData?: Post;
}

interface FormValues {
  title: string;
  description: string;
  publish_date: string;
}

interface ApiResponse {
  id?: number;
  message?: string;
  errors?: FormErrors;
}

export default function PostForm({ initialData }: PostFormProps) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const isEdit = Boolean(initialData);

  const [values, setValues] = useState<FormValues>({
    title: initialData?.title ?? '',
    description: initialData?.description ?? '',
    publish_date: initialData?.publish_date?.slice(0, 10) ?? '',
  });
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(
    initialData ? imgUrl(initialData.image) : null
  );
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [serverError, setServerError] = useState<string>('');

  function handleChange(e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>): void {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  }

  function handleFile(e: ChangeEvent<HTMLInputElement>): void {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!TYPES.includes(f.type) || f.size > MAX_SIZE) {
      setErrors((prev) => ({ ...prev, image: IMAGE_MSG }));
      e.target.value = '';
      return;
    }
    setErrors((prev) => ({ ...prev, image: undefined }));
    setFile(f);
    setPreview(URL.createObjectURL(f));
  }

  function validate(): FormErrors {
    const errs: FormErrors = {};
    const title = values.title.trim();
    if (!title) errs.title = 'Enter a title.';
    else if (title.length < 3) errs.title = 'Title must be at least 3 characters.';
    if (values.description.trim().length < 20) errs.description = 'Write at least 20 characters.';
    if (!isEdit && !file) errs.image = IMAGE_MSG;
    if (!values.publish_date) errs.publish_date = 'Pick a publish date.';
    return errs;
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>): Promise<void> {
  e.preventDefault();
  if (submitting) return;
  setServerError('');
  const errs = validate();
  setErrors(errs);
  if (Object.keys(errs).length) return;

  const fd = new FormData();
  fd.append('title', values.title.trim());
  fd.append('description', values.description.trim());
  fd.append('publish_date', values.publish_date);
  if (file) fd.append('image', file);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  setSubmitting(true);

  try {
    const res = await fetch(`${API}/api/posts${initialData ? '/' + initialData.id : ''}`, {
      method: isEdit ? 'PUT' : 'POST',
      body: fd, // do NOT set Content-Type manually
      cache: 'no-store',
      signal: controller.signal,
    });
    const data: ApiResponse = await res.json().catch(() => ({}));

    if (res.status === 422 && data.errors) {
      setErrors(data.errors);
    } else if (!res.ok) {
      setServerError(data.message || 'Something went wrong');
    } else {
      const id = initialData ? initialData.id : data.id;
      if (!id) {
        setServerError('Saved, but the server did not return a post id.');
      } else {
        if (!isEdit) {
          setValues({ title: '', description: '', publish_date: '' });
          setFile(null);
          if (preview?.startsWith('blob:')) URL.revokeObjectURL(preview);
          setPreview(null);
          setErrors({});
          if (fileRef.current) fileRef.current.value = '';
        }
        router.push(`/posts/${id}`);
        router.refresh();
      }
    }
  } catch (err) {
    const timedOut = err instanceof DOMException && err.name === 'AbortError';
    setServerError(
      timedOut
        ? 'The server took too long to respond.'
        : 'Could not reach the server. Is the backend running?'
    );
  } finally {
    clearTimeout(timer);
    setSubmitting(false);
  }
}

  return (
    <form onSubmit={handleSubmit} className="form" noValidate>
      <h1>{isEdit ? 'Edit post' : 'Add post'}</h1>
      {serverError && <p className="alert">{serverError}</p>}

      <div className="field">
        <label htmlFor="title">Title</label>
        <input
          id="title"
          name="title"
          value={values.title}
          onChange={handleChange}
          maxLength={255}
          className={errors.title ? 'invalid' : ''}
        />
        {errors.title && <span className="error">{errors.title}</span>}
      </div>

      <div className="field">
        <label htmlFor="description">Description</label>
        <textarea
          id="description"
          name="description"
          rows={4}
          value={values.description}
          onChange={handleChange}
          className={errors.description ? 'invalid' : ''}
        />
        {errors.description && <span className="error">{errors.description}</span>}
      </div>

      <div className="field">
        <label htmlFor="image">Image</label>
        {isEdit ? (
          <>
            {preview && <img src={preview} alt="Current image" className="form-preview" />}
            <div>
              <button type="button" className="btn" onClick={() => fileRef.current?.click()}>
                Replace image
              </button>
            </div>
            <input
              id="image"
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFile}
              hidden
            />
          </>
        ) : (
          <>
            <div className={`dropzone ${errors.image ? 'invalid' : ''}`}>
              <input
                id="image"
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFile}
              />
            </div>
            {preview && <img src={preview} alt="Preview" className="form-preview" />}
          </>
        )}
        {errors.image && <span className="error">{errors.image}</span>}
      </div>

      <div className="field">
        <label htmlFor="publish_date">Publish date</label>
        <input
          id="publish_date"
          type="date"
          name="publish_date"
          value={values.publish_date}
          onChange={handleChange}
          className={errors.publish_date ? 'invalid' : ''}
        />
        {errors.publish_date && <span className="error">{errors.publish_date}</span>}
      </div>

      <div className="actions">
        <button type="submit" disabled={submitting} className="btn btn-primary">
          {submitting ? 'Saving...' : isEdit ? 'Save changes' : 'Publish post'}
        </button>
        <button type="button" className="btn" onClick={() => router.back()}>Cancel</button>
      </div>
    </form>
  );
}