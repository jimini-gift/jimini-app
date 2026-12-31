import Link from 'next/link';
import { steps } from '@/lib/shapes/heart/folding';
import { Player } from './Player';
import './guide.css';

export const metadata = { title: 'How to fold the Jimini heart' };

export default function Guide() {
    return <article className="folding-guide">
        <header>
            <Link href="/" className="guide-brand">Jimini</Link>
            <h1>How to fold the heart</h1>
            <p>One printed square, four folds. Watch the fold at your own pace, or follow the pictures with your paper on the table.</p>
        </header>
        <Player />
        <section className="guide-steps" aria-labelledby="pictures">
            <h2 id="pictures">Each step in pictures</h2>
            <p className="guide-note">Rendered views of a sample sheet, seen from where you sit.</p>
            <ol className="guide-cards">
                {steps.map((item, index) => <li key={item.title}>
                    <figure>
                        <img src={`/guide/heart/step-${index + 1}.webp`} width={448} height={448} alt={item.alt} loading="lazy" />
                        <figcaption><h3>{index + 1}. {item.title}</h3><p>{item.text}</p></figcaption>
                    </figure>
                </li>)}
            </ol>
        </section>
    </article>;
}
