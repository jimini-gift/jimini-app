import Link from 'next/link';
import { notFound } from 'next/navigation';
import QRCode from 'qrcode';
import { giver } from '@/auth';
import { giftById } from '@/lib/db';
import { giftUrl } from '@/lib/url';
import { deleteGift, updateGift } from '../actions';
import { GiftFields } from '../GiftFields';

export default async function Edit({ params }: { params: Promise<{ id: string }> }) {
    const owner = await giver();
    const gift = await giftById((await params).id);
    if (!owner || !gift || gift.owner !== owner) notFound();
    const url = giftUrl(gift.id);
    const qr = await QRCode.toString(url, { type: 'svg', margin: 2 });
    return <>
        <p><Link href="/dashboard">All gifts</Link></p>
        <h1>{gift.title}</h1>
        <div className="qr" dangerouslySetInnerHTML={{ __html: qr }} />
        <p><a href={url}>Open the gift</a></p>
        <p><Link className="button" href={`/dashboard/${gift.id}/print`}>Print the paper</Link></p>
        <form action={updateGift.bind(null, gift.id)}><GiftFields gift={gift} /><button>Save</button></form>
        <form action={deleteGift.bind(null, gift.id)}><button className="quiet">Delete this gift</button></form>
    </>;
}
