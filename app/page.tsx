import Link from 'next/link';
import { flatDesigns } from '@/lib/shapes/flat';

export default function Home() {
    return <>
        <p style={{ fontSize: '3rem', margin: 0 }} aria-hidden="true">🦗</p>
        <h1>Jimini</h1>
        <p>A song or a few words, folded into a paper shape you can print and give.</p>
        <p><Link className="button" href="/dashboard">Make a gift</Link></p>
        <nav className="guide-list" aria-label="Folding guides">
            <Link className="quiet" href="/guide/heart">Heart</Link>
            {Object.values(flatDesigns).map(d=><Link className="quiet" key={d.key} href={`/guide/${d.key}`}>{d.name}</Link>)}
        </nav>
    </>;
}
