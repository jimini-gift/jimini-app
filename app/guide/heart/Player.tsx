'use client';

import { useEffect, useRef, useState } from 'react';
import { createHeart } from '@/lib/shapes/heart/origami';
import { steps as heartSteps } from '@/lib/shapes/heart/folding';
import { flatDesign } from '@/lib/shapes/flat';
import { createFlatScene } from '@/lib/shapes/flat/scene';

export function Player({shape='heart'}:{shape?:string}) {
    const d=flatDesign(shape),steps=d?.steps??heartSteps,last=steps.length-1;
    const image=(step:number)=>`/guide/${shape}/step-${step+1}.webp`;
    const canvas = useRef<HTMLCanvasElement>(null);
    const [scene, setScene] = useState<ReturnType<typeof createHeart>>(null);
    const [position, setPosition] = useState(0);
    const [direction, setDirection] = useState(-1);
    const [playing, setPlaying] = useState(false);
    const step = Math.min(last, Math.round(position));

    useEffect(() => {
        const next = canvas.current && (d?createFlatScene(d,canvas.current,[],d.sample,true):createHeart(canvas.current, [], ['For', 'you'], true));
        setScene(next);
        return () => { next?.dispose(); };
    }, [d]);

    useEffect(() => {
        if (!scene || !canvas.current) return;
        const draw = () => scene.draw(1 - position / last, 0);
        draw();
        const resize = new ResizeObserver(draw);
        resize.observe(canvas.current);
        return () => resize.disconnect();
    }, [scene, position]);

    useEffect(() => {
        if (!playing) return;
        const start = position;
        const began = performance.now();
        let frame = 0;
        const tick = (time: number) => {
            const next = Math.max(0, Math.min(last, start + direction * (time - began) / 1900));
            setPosition(next);
            if (next === (direction > 0 ? last : 0)) setPlaying(false);
            else frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(frame);
        // Position is sampled when playback starts; later updates come from this loop.
    }, [playing, direction]);

    function seek(next: number) {
        setPlaying(false);
        setPosition(Math.min(last, Math.max(0, next)));
    }

    function play(next: number) {
        if (playing && direction === next) { setPlaying(false); return; }
        if (next > 0 && position === last) setPosition(0);
        if (next < 0 && position === 0) setPosition(last);
        setDirection(next);
        setPlaying(true);
    }

    return <section className="guide-player" aria-label="Interactive folding animation">
        <div className="guide-stage">
            <canvas ref={canvas} className="guide-canvas" width={448} height={448} hidden={!scene} aria-label={`3D paper model: ${steps[step].title}`} role="img" />
            {!scene && <img src={image(step)} width={448} height={448} alt={steps[step].alt} />}
        </div>
        <div className="guide-controls">
            <label htmlFor="fold-position">Step {step + 1} of {steps.length} · {steps[step].title}</label>
            <input id="fold-position" type="range" min={0} max={last} step={0.01} value={position} aria-valuetext={`Step ${step + 1}: ${steps[step].title}`} onChange={e => seek(e.currentTarget.valueAsNumber)} />
            <div className="guide-buttons">
                <button className="guide-secondary" type="button" onClick={() => seek(Math.ceil(position) - 1)} disabled={position === 0}>‹ Back</button>
                <button type="button" onClick={() => seek(Math.floor(position) + 1)} disabled={position === last}>Next ›</button>
            </div>
            {scene && <div className="guide-buttons guide-play">
                <button className="guide-secondary" type="button" onClick={() => play(-1)}>{playing && direction < 0 ? 'Pause' : 'Play unfolding'}</button>
                <button className="guide-secondary" type="button" onClick={() => play(1)}>{playing && direction > 0 ? 'Pause' : 'Play folding'}</button>
            </div>}
            <p className="guide-current">{steps[step].text}</p>
        </div>
    </section>;
}
