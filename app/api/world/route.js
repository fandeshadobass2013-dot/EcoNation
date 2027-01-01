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
    const result = await withRedis(async (c) => {
      const existingRaw = await c.get(WORLD_KEY);
      const existing = existingRaw ? JSON.parse(existingRaw) : {};
      const incoming = body.state;

      const merged = {
        ...existing,
        ...incoming,
        world: (incoming.updatedAt || 0) >= (existing.updatedAt || 0)
          ? (incoming.world || existing.world)
          : (existing.world || incoming.world),
        countries: (incoming.countries && incoming.countries.length > 0)
          ? incoming.countries
          : (existing.countries || []),
        pending: incoming.pending || existing.pending || [],
        reforms: incoming.reforms || existing.reforms || [],
        messages: incoming.messages || existing.messages || [],
        missions: incoming.missions || existing.missions || [],
        weeklyNews: { ...(existing.weeklyNews || {}), ...(incoming.weeklyNews || {}) },
        adminDecisions: incoming.adminDecisions || existing.adminDecisions || [],
        deletedCountries: incoming.deletedCountries || existing.deletedCountries || []
      };

      await c.set(WORLD_KEY, JSON.stringify(merged));
      return merged;
    });

    if (!result) {
      return NextResponse.json({ error: 'REDIS_URL non configurée sur Vercel' }, { status: 500 });
    }
    return NextResponse.json({ ok: true, state: result });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

