import Link from 'next/link';
import { notFound } from 'next/navigation';
import QRCode from 'qrcode';
import { giver } from '@/auth';
import { giftById } from '@/lib/db';
import { halves } from '@/lib/shapes';
import { facets } from '@/lib/shapes/heart/facets';
import { creases } from '@/lib/shapes/heart/folding';
import { giftUrl } from '@/lib/url';
import { flatDesign } from '@/lib/shapes/flat';
import { FlatSheet } from './FlatSheet';

const RED = '#c93240';
const points = (list: number[][]) => list.map((p) => p.join(',')).join(' ');

/* The heart's print sheet: an 8 inch square, drawn in diamond units (corners at 2), y up. */
export default async function Print({ params }: { params: Promise<{ id: string }> }) {
    const owner = await giver();
    const gift = await giftById((await params).id);
    if (!owner || !gift || gift.owner !== owner) notFound();
    const flat = flatDesign(gift.shape);
    if (flat) return <FlatSheet d={flat} title={gift.title} inside={gift.inside} url={giftUrl(gift.id)} />;
    const { modules } = QRCode.create(giftUrl(gift.id), { errorCorrectionLevel: 'M' });
    const n = modules.size, side = 0.62, cell = side / (n + 8);
    const words = halves(gift.title);
    const half = Math.SQRT2;
    return <div className="heart-print">
        <p className="print-guide-link"><Link href="/guide/heart">See the folding guide</Link></p>
        <p>Print one-sided at Actual size (100%). Cut along the solid outline. Start printed side down, with the QR corner pointing away from you. Fold the top point to the centre and the bottom point to the new top edge. Bring the right half of the bottom edge up to the vertical centre, then repeat on the left.</p>
        <svg width="7.5in" height="7.5in" viewBox={`${-half} ${-half} ${2 * half} ${2 * half}`} className="heart-sheet">
            <g transform="rotate(45) scale(1,-1)">
                <polygon points="0,2 -2,0 0,-2 2,0" fill="#fbf6f0" stroke="#999" strokeWidth="0.008" />
                <polygon points="-1,1 -2,0 -1.5,-0.5 1.5,-0.5 2,0 1,1" fill={RED} />
                {/* The sheet is seen from its printed side, the reverse of the fold model. */}
                <g transform="scale(-1,1)">
                {[7, 9].map((index) => {
                    const f = facets[index];
                    const [[a, b], [c, d]] = f.M;
                    const det = a * d - b * c;
                    const ia = d / det, ib = -b / det, ic = -c / det, id = a / det;
                    const centre = f.p.reduce((s, [x, y]) => s + a * x + b * y + f.t[0], 0) / f.p.length;
                    const s = centre > 0 ? 1 : -1;
                    return <g key={index}>
                        <clipPath id={`c${index}`}><polygon points={points(f.p)} /></clipPath>
                        <g clipPath={`url(#c${index})`}>
                            <g transform={`matrix(${ia} ${ic} ${ib} ${id} ${-(ia * f.t[0] + ib * f.t[1])} ${-(ic * f.t[0] + id * f.t[1])})`}>
                                <g transform={`translate(${s * 0.56} 0.66) scale(0.01 -0.01)`}>
                                    <text textAnchor="middle" dominantBaseline="middle" fontSize="24" fontStyle="italic" fill="#fff">{words[s < 0 ? 0 : 1]}</text>
                                </g>
                            </g>
                        </g>
                    </g>;
                })}
                </g>
                {creases.map(([x1, y1, x2, y2, color], i) => <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth="0.008" strokeDasharray="0.04 0.03" />)}
                <rect x={-side / 2} y={1.05} width={side} height={side} fill="#fff" />
                {Array.from({ length: n * n }, (_, i) => {
                    const row = Math.floor(i / n), col = i % n;
                    return modules.get(row, col) ? <rect key={i} x={-side / 2 + (col + 4) * cell} y={1.05 + side - (row + 5) * cell} width={cell * 1.02} height={cell * 1.02} fill="#2b2023" /> : null;
                })}
                <g transform="translate(0 -1.22) scale(0.01 -0.01)" fill="#2b2023" fontStyle="italic" fontSize="10" textAnchor="middle">
                    {gift.inside.split('\n').slice(0, 3).map((line, i) => <text key={i} y={i * 12}>{line}</text>)}
                </g>
            </g>
        </svg>
    </div>;
}
