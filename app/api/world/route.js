import { createClient } from 'redis';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const WORLD_KEY = 'econation_global_state_v1';

async function withRedis(fn) {
  const url = process.env.REDIS_URL || process.env.KV_URL;
  if (!url) return null;
  const client = createClient({ url });
  await client.connect();
  try {
    return await fn(client);
  } finally {
    await client.disconnect();
  }
}

export async function GET() {
  try {
    const raw = await withRedis((c) => c.get(WORLD_KEY));
    if (!raw) {
      return NextResponse.json({ empty: true });
    }
    return NextResponse.json({ empty: false, state: JSON.parse(raw) });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const body = await req.json();
    if (!body || !body.state) {
      return NextResponse.json({ error: 'Invalid state' }, { status: 400 });
    }
    await withRedis((c) => c.set(WORLD_KEY, JSON.stringify(body.state)));
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
