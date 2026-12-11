export const API: string = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export const imgUrl = (name: string): string => `${API}/uploads/${name}`;

export const formatDate = (d: string): string =>
  new Date(String(d).slice(0, 10) + 'T00:00:00').toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });