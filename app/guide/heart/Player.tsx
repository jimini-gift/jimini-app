'use client';

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { createHeart } from '@/lib/shapes/heart/origami';
import { steps as heartSteps } from '@/lib/shapes/heart/folding';
import { flatDesign } from '@/lib/shapes/flat';
import { createFlatScene } from '@/lib/shapes/flat/scene';
import type { PaperView } from '@/lib/shapes/view';

const front: PaperView = { yaw: 0, pitch: 0 };
const back: PaperView = { yaw: Math.PI, pitch: 0 };
const angle = Math.PI / 12;

export function Player({shape='heart'}:{shape?:string}) {
    const d=flatDesign(shape),steps=d?.steps??heartSteps,last=steps.length-1;
    const image=(step:number)=>`/guide/${shape}/step-${step+1}.webp`;
    const canvas = useRef<HTMLCanvasElement>(null);
    const [scene, setScene] = useState<ReturnType<typeof createHeart>>(null);
    const [position, setPosition] = useState(0);
    const [direction, setDirection] = useState(-1);
    const [playing, setPlaying] = useState(false);
    const [view, setView] = useState<PaperView>(front);
    const [dragging, setDragging] = useState(false);
    const drag = useRef<{ id: number; x: number; y: number } | null>(null);
    const step = Math.min(last, Math.round(position));

    useEffect(() => {
        const next = canvas.current && (d?createFlatScene(d,canvas.current,[],d.sample,true):createHeart(canvas.current, [], ['For', 'you'], true));
        setScene(next);
        return () => { next?.dispose(); };
    }, [d]);

    useEffect(() => {
        if (!scene || !canvas.current) return;
        const draw = () => scene.draw(1 - position / last, 0, view);
        draw();
        const resize = new ResizeObserver(draw);
        resize.observe(canvas.current);
        return () => resize.disconnect();
    }, [scene, position, view, last]);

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

    function rotate(yaw: number, pitch: number) {
        setView(v => ({ yaw: (v.yaw + yaw) % (2 * Math.PI), pitch: Math.max(-1, Math.min(1.65, v.pitch + pitch)) }));
    }

    function startDrag(e: PointerEvent<HTMLCanvasElement>) {
        if (!e.isPrimary || e.button !== 0) return;
        drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
        e.currentTarget.setPointerCapture(e.pointerId);
        setDragging(true);
    }

    function moveDrag(e: PointerEvent<HTMLCanvasElement>) {
        const previous = drag.current;
        if (previous?.id !== e.pointerId) return;
        rotate((e.clientX - previous.x) * .012, (e.clientY - previous.y) * .012);
        drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
    }

    function stopDrag(e: PointerEvent<HTMLCanvasElement>) {
        if (drag.current?.id !== e.pointerId) return;
        drag.current = null;
        setDragging(false);
    }

    function onViewKey(e: KeyboardEvent<HTMLCanvasElement>) {
        switch (e.key) {
            case 'ArrowLeft': rotate(-angle, 0); break;
            case 'ArrowRight': rotate(angle, 0); break;
            case 'ArrowUp': rotate(0, -angle); break;
            case 'ArrowDown': rotate(0, angle); break;
            case 'Home': setView(front); break;
            default: return;
        }
        e.preventDefault();
    }

    return <section className="guide-player" aria-label="Interactive folding animation">
        <div className="guide-stage">
            <canvas ref={canvas} className={`guide-canvas${dragging ? ' is-dragging' : ''}`} width={448} height={448} hidden={!scene} aria-label={`3D paper model: ${steps[step].title}`} role="img" tabIndex={scene ? 0 : undefined}
                aria-describedby={scene ? 'guide-view-help' : undefined}
                onKeyDown={onViewKey} onPointerDown={startDrag} onPointerMove={moveDrag}
                onPointerUp={stopDrag} onPointerCancel={stopDrag} onLostPointerCapture={stopDrag} />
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
            {scene && <div className="guide-view">
                <p id="guide-view-help">Drag the model or use the arrow keys when it has focus.</p>
                <div className="guide-buttons" role="group" aria-label="Model view">
                    <button className="guide-secondary" type="button" onClick={() => setView(front)} aria-pressed={view === front}>Front view</button>
                    <button className="guide-secondary" type="button" onClick={() => setView(back)} aria-pressed={view === back}>Back view</button>
                </div>
            </div>}
            <p className="guide-current">{steps[step].text}</p>
        </div>
    </section>;
}
