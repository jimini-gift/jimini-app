import Link from 'next/link';
import { notFound } from 'next/navigation';
import { flatDesign, flatDesigns } from '@/lib/shapes/flat';
import { Player } from '../heart/Player';
import '../heart/guide.css';

export function generateStaticParams(){return Object.keys(flatDesigns).map(shape=>({shape}));}
export async function generateMetadata({params}:{params:Promise<{shape:string}>}){
    const d=flatDesign((await params).shape);return d?{title:`How to fold the Jimini ${d.name.toLowerCase()}`}:{title:'Jimini folding guide'};
}
export default async function Page({params}:{params:Promise<{shape:string}>}){
    const d=flatDesign((await params).shape);
    if(!d) notFound();
    return <article className="folding-guide">
        <header><Link href="/" className="guide-brand">Jimini</Link><h1>How to fold the {d.name.toLowerCase()}</h1><p>Follow the animation at your own pace, then fold your copy flat enough to slide into a card.</p></header>
        <Player shape={d.key}/>
        <section className="guide-steps" aria-labelledby="pictures">
            <h2 id="pictures">Each step in pictures</h2>
            <p className="guide-note">Rendered views of a sample sheet, seen from where you sit. {d.reference && <>Fold adapted from <a href={d.reference.url}>{d.reference.name}</a>.</>}</p>
            <ol className="guide-cards">{d.steps.map((s,i)=><li key={s.title}><figure>
                <img src={`/guide/${d.key}/step-${i+1}.webp`} width={448} height={448} alt={s.alt} loading="lazy"/>
                <figcaption><h3>{i+1}. {s.title}</h3><p>{s.text}</p></figcaption>
            </figure></li>)}</ol>
        </section>
    </article>;
}
