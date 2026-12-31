import Link from 'next/link';
import { giver } from '@/auth';
import { giftsOf } from '@/lib/db';
import { createGift, login, logout } from './actions';
import { GiftFields } from './GiftFields';

export default async function Dashboard() {
    const owner = await giver();
    if (!owner) return <><h1>Your gifts</h1><form action={login}><button>Sign in with Google</button></form></>;
    const gifts = await giftsOf(owner);
    return <>
        <h1>Your gifts</h1>
        <ul>{gifts.map((g) => <li key={g.id}><Link href={`/dashboard/${g.id}`}>{g.title}</Link></li>)}</ul>
        <h2>New gift</h2>
        <form action={createGift}><GiftFields /><button>Create</button></form>
        <form action={logout}><button className="quiet">Sign out</button></form>
    </>;
}
