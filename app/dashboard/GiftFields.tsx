import { shapes } from '@/lib/shapes';
import type { Gift } from '@/lib/db';

export function GiftFields({ gift }: { gift?: Gift }) {
    return <>
        <label>Shape <select name="shape" defaultValue={gift?.shape}>{Object.entries(shapes).map(([key, s]) => <option key={key} value={key}>{s.name}</option>)}</select></label>
        <label>Title on the outside <input name="title" maxLength={40} required defaultValue={gift?.title} /></label>
        <label>Words revealed when it unfolds <textarea name="lines" rows={8} maxLength={600} defaultValue={gift?.lines} /></label>
        <label>Line printed inside the paper <textarea name="inside" rows={3} maxLength={120} defaultValue={gift?.inside} /></label>
        <label>Song or voice note, under 4 MB {gift?.has_audio && '(choose a file only to replace it)'} <input type="file" name="audio" accept="audio/*" /></label>
    </>;
}
