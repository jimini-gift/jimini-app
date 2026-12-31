import Link from 'next/link';

export default function Home() {
    return <>
        <p style={{ fontSize: '3rem', margin: 0 }} aria-hidden="true">🦗</p>
        <h1>Jimini</h1>
        <p>A song or a few words, folded into a paper shape you can print and give.</p>
        <p><Link className="button" href="/dashboard">Make a gift</Link></p>
        <p><Link className="quiet" href="/guide/heart">How to fold the heart</Link></p>
    </>;
}
