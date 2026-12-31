import { notFound } from 'next/navigation';
import { giftById } from '@/lib/db';
import { Gift } from './Gift';

export const dynamic = 'force-dynamic';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
    const gift = await giftById((await params).id);
    if (!gift) notFound();
    return <Gift id={gift.id} shape={gift.shape} title={gift.title} lines={gift.lines} hasAudio={gift.has_audio} />;
}
