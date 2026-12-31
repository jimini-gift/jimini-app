'use client';
import { useEffect, useRef, useState } from 'react';
import { halves, shapes } from '@/lib/shapes';

export function Gift({ id, shape, title, lines, hasAudio }: { id: string; shape: string; title: string; lines: string; hasAudio: boolean }) {
    const canvas = useRef<HTMLCanvasElement>(null);
    const audio = useRef<HTMLAudioElement>(null);
    const started = useRef<number | null>(null);
    const [opened, setOpened] = useState(false);
    const [flat, setFlat] = useState(false);

    useEffect(() => {
        const scene = canvas.current && (shapes[shape] ?? shapes.heart).create(canvas.current, lines.split('\n').slice(0, 8), halves(title));
        if (!scene) { setFlat(true); return; }
        let frame = 0;
        const tick = (time: number) => {
            scene.draw(started.current === null ? 0 : Math.min((performance.now() - started.current) / 6500, 1), time);
            frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
        return () => { cancelAnimationFrame(frame); scene.dispose(); };
    }, [shape, lines, title]);

    function tap() {
        const player = audio.current;
        if (started.current === null) { started.current = performance.now(); setOpened(true); }
        else if (player && !player.paused) { player.pause(); return; }
        /* play() stays inside the tap so phones allow the sound */
        player?.play().catch(() => {});
    }

    return <>
        <h1>{title}</h1>
        <canvas ref={canvas} className="stage" role="button" aria-label="Unfold your gift" onClick={tap} />
        <p>{opened ? (hasAudio ? 'Tap the paper to pause or play.' : '') : 'Tap to unfold.'}</p>
        {flat && <p className="verses">{lines}</p>}
        {hasAudio && <audio ref={audio} src={`/g/${id}/audio`} preload="auto" />}
    </>;
}
