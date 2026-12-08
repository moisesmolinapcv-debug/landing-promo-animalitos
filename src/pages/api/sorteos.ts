import type { APIRoute } from 'astro';
import { getSorteos } from '@/lib/animalitos-api';

export const prerender = false;

const SERVER_FETCH_TIMEOUT_MS = 6000;

export const GET: APIRoute = async () => {
  const sorteos = await getSorteos(SERVER_FETCH_TIMEOUT_MS);

  return new Response(
    JSON.stringify({
      sorteos,
      updatedAt: new Date().toISOString(),
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'public, max-age=30, s-maxage=60, stale-while-revalidate=300',
      },
    },
  );
};
