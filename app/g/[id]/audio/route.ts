import { isUuid, query } from '@/lib/db';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const [row] = isUuid(id) ? await query('select audio, audio_type from gifts where id = $1', [id]) : [];
    if (!row?.audio) return new Response('Not found', { status: 404 });
    const data = Buffer.from(row.audio, 'base64');
    const headers: Record<string, string> = { 'Content-Type': row.audio_type, 'Accept-Ranges': 'bytes', 'Cache-Control': 'private, max-age=300' };
    /* iPhones ask for byte ranges before they will play */
    const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('range') ?? '');
    if (range && (range[1] || range[2])) {
        const start = range[1] ? Number(range[1]) : Math.max(data.length - Number(range[2]), 0);
        const end = range[1] && range[2] ? Math.min(Number(range[2]), data.length - 1) : data.length - 1;
        if (start > end) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${data.length}` } });
        return new Response(data.subarray(start, end + 1), { status: 206, headers: { ...headers, 'Content-Range': `bytes ${start}-${end}/${data.length}` } });
    }
    return new Response(data, { headers });
}
