'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { giver, signIn, signOut } from '@/auth';
import { isUuid, query } from '@/lib/db';
import { shapes } from '@/lib/shapes';

const MAX_AUDIO = 4 * 1024 * 1024;

export async function login() { await signIn('google', { redirectTo: '/dashboard' }); }
export async function logout() { await signOut({ redirectTo: '/' }); }

function fields(form: FormData) {
    const text = (name: string, max: number) => String(form.get(name) ?? '').trim().slice(0, max);
    const shape = text('shape', 40);
    return { shape: Object.hasOwn(shapes, shape) ? shape : 'heart', title: text('title', 40) || 'For you', lines: text('lines', 600), inside: text('inside', 120) };
}

async function audioOf(form: FormData) {
    const file = form.get('audio');
    if (!(file instanceof File) || !file.size) return null;
    if (file.size > MAX_AUDIO || !file.type.startsWith('audio/')) throw new Error('Use an audio file under 4 MB.');
    return { data: Buffer.from(await file.arrayBuffer()).toString('base64'), type: file.type };
}

export async function createGift(form: FormData) {
    const owner = await giver();
    if (!owner) redirect('/dashboard');
    const f = fields(form), audio = await audioOf(form);
    const [row] = await query('insert into gifts (owner, shape, title, lines, inside, audio, audio_type) values ($1,$2,$3,$4,$5,$6,$7) returning id', [owner, f.shape, f.title, f.lines, f.inside, audio?.data ?? null, audio?.type ?? null]);
    redirect(`/dashboard/${row.id}`);
}

export async function updateGift(id: string, form: FormData) {
    const owner = await giver();
    if (!owner || !isUuid(id)) redirect('/dashboard');
    const f = fields(form), audio = await audioOf(form);
    await query('update gifts set shape=$3, title=$4, lines=$5, inside=$6, audio=coalesce($7, audio), audio_type=coalesce($8, audio_type) where id=$1 and owner=$2', [id, owner, f.shape, f.title, f.lines, f.inside, audio?.data ?? null, audio?.type ?? null]);
    revalidatePath(`/dashboard/${id}`);
}

export async function deleteGift(id: string) {
    const owner = await giver();
    if (owner && isUuid(id)) await query('delete from gifts where id=$1 and owner=$2', [id, owner]);
    redirect('/dashboard');
}
