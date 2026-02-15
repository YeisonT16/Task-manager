'use client';
export default function Error({ error }: { error: Error }) {
  return <div>Ups, algo salió mal: {error.message}</div>;
}