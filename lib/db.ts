import 'server-only';
import { neon } from '@neondatabase/serverless';

type Query = (text: string, params?: unknown[]) => Promise<any[]>;
const SCHEMA = `create table if not exists gifts (
    id uuid primary key default gen_random_uuid(),
    owner text not null,
    shape text not null default 'heart',
    title text not null,
    lines text not null default '',
    inside text not null default '',
    audio text,
    audio_type text,
    created_at timestamptz not null default now()
)`;

let ready: Promise<Query> | null = null;

async function connect(): Promise<Query> {
    let run: Query;
    if (process.env.DATABASE_URL) {
        const sql = neon(process.env.DATABASE_URL);
        run = (text, params = []) => sql.query(text, params) as Promise<any[]>;
    } else {
        if (process.env.NODE_ENV === 'production') throw new Error('DATABASE_URL is not set');
        const { PGlite } = await import('@electric-sql/pglite');
        const local = new PGlite('./.local-db');
        run = async (text, params = []) => (await local.query(text, params)).rows as any[];
    }
    await run(SCHEMA);
    return run;
}

export async function query(text: string, params: unknown[] = []) {
    ready ??= connect();
    return (await ready)(text, params);
}

export type Gift = { id: string; owner: string; shape: string; title: string; lines: string; inside: string; has_audio: boolean };
const FIELDS = 'id, owner, shape, title, lines, inside, audio is not null as has_audio';
export const isUuid = (value: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);

export async function giftById(id: string): Promise<Gift | null> {
    if (!isUuid(id)) return null;
    return (await query(`select ${FIELDS} from gifts where id = $1`, [id]))[0] ?? null;
}
export async function giftsOf(owner: string): Promise<Gift[]> {
    return query(`select ${FIELDS} from gifts where owner = $1 order by created_at desc`, [owner]);
}
