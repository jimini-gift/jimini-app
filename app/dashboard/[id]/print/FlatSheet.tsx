import QRCode from 'qrcode';
import Link from 'next/link';
import { determinant, inverse, hullPatches, linesOnSheet, meshAt, topAt, type Design } from '@/lib/shapes/flat/model';

const HALF=Math.SQRT2;
export function FlatSheet({d,title,inside,url}:{d:Design;title:string;inside:string;url:string}){
    const layers=meshAt(d), exterior=topAt(layers,d.titleAt);
    const q=QRCode.create(url,{errorCorrectionLevel:'M'}).modules,n=q.size,side=d.qrSize,cell=side/(n+8);
    const face=d.inkSide==='front', mirror=face?1:-1;
    const transform=exterior&&(determinant(exterior.placement.matrix)>0)===face?inverse(exterior.placement):null;
    const titlePosition=transform?`matrix(${transform.matrix[0][0]} ${transform.matrix[1][0]} ${transform.matrix[0][1]} ${transform.matrix[1][1]} ${transform.t.join(' ')})`:null;
    return <div className="heart-print">
        <p className="print-guide-link"><Link href={`/guide/${d.key}`}>See the folding guide</Link></p>
        <p>Print one-sided at Actual size (100%). Cut along the solid outline. Start printed side {face?'up':'down'} with the dot at the top. {d.steps.slice(1).map(s=>s.title).join('. ')}.</p>
        <svg width="7.5in" height="7.5in" viewBox={`${-HALF} ${-HALF} ${2*HALF} ${2*HALF}`} className="heart-sheet">
            {/* Reflect the printed face across the vertical axis relative to the folding view. */}
            <g transform={`rotate(45) scale(${mirror},-1)`}>
                <polygon points={d.blank.map(p=>p.join(',')).join(' ')} fill={d.accent} stroke="#4e3340" strokeWidth="0.008" />
                {d.hull&&hullPatches(d,layers).map((p,i)=><polygon key={i} points={p.map(x=>x.join(',')).join(' ')} fill={d.hull!.color}/>)}
                {linesOnSheet(d).map(([[x1,y1],[x2,y2],s],i)=><line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#fff" strokeOpacity={s===0?.8:.55} strokeWidth="0.01" strokeDasharray="0.05 0.035" />)}
                <circle cx="0" cy="1.76" r=".044" fill="#fff" />
                {titlePosition&&<g transform={titlePosition}>
                    <g transform={`translate(${d.titleAt.join(' ')}) scale(.01 -.01)`}>
                        <text textAnchor="middle" dominantBaseline="middle" fill="#fff" fontSize={25} fontStyle="italic" textLength={Math.min(d.titleWidth*100,title.length*12)} lengthAdjust="spacingAndGlyphs">{title}</text>
                    </g>
                </g>}
                <g transform={`translate(${d.qr.join(' ')}) scale(${mirror},-1)`}>
                    <rect x={-side/2} y={-side/2} width={side} height={side} fill="#fff" />
                    {Array.from({length:n*n},(_,i)=>{const y=Math.floor(i/n), x=i%n;return q.get(y,x)?<rect key={i} x={-side/2+(x+4)*cell} y={-side/2+(y+4)*cell} width={cell*1.018} height={cell*1.018} fill="#241b20"/>:null;})}
                </g>
                <g transform={`translate(${d.note.join(' ')}) scale(${mirror*.01},-.01)`} fill="#fff" fontStyle="italic" fontSize="11" textAnchor="middle">
                    {inside.split('\n').slice(0,3).filter(Boolean).map((line,i)=><text key={i} y={i*12-12} textLength={Math.min(65,line.length*5)} lengthAdjust="spacingAndGlyphs">{line}</text>)}
                </g>
            </g>
        </svg>
    </div>;
}
