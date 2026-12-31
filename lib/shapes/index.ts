/* Origami shapes. To add one: make a folder with its animation and print sheet, then register it here. */
import { createHeart } from './heart/origami';

export type Scene = { draw: (progress: number, time: number) => void; dispose: () => void };
export type Shape = {
    name: string;
    create: (canvas: HTMLCanvasElement, lines: string[], words: [string, string]) => Scene | null;
};

export const shapes: Record<string, Shape> = {
    heart: { name: 'Heart', create: createHeart },
};

/* The two halves of the title, for the two faces of a shape. */
export function halves(title: string): [string, string] {
    const parts = title.trim().split(/\s+/);
    const middle = Math.ceil(parts.length / 2);
    return [parts.slice(0, middle).join(' '), parts.slice(middle).join(' ')];
}
