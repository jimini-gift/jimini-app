/* Sheet coordinates are a diamond, with y pointing up and the QR corner at (0, 2). */
export const creases = [
    [-1, 1, 1, 1, '#eeb0b4'],
    [-1.5, -0.5, 1.5, -0.5, '#eeb0b4'],
    [0, -0.5, 1.25, 0.75, '#eeb0b4'],
    [0, -0.5, -1.25, 0.75, '#eeb0b4'],
    [0, -0.5, 0.75, -1.25, '#a89c96'],
    [0, -0.5, -0.75, -1.25, '#a89c96'],
] as const;

export const steps = [
    { title: 'Set up the square', text: 'Print one-sided at Actual size (100%), then cut along the solid square outline. Flip the sheet over so the printing faces the table. Turn it like a diamond with the QR corner pointing away from you.', alt: 'Flat diamond viewed from the blank side, with the QR corner at the top.' },
    { title: 'Bring the top point down', text: 'Fold the top point down to the centre of the original square, where its two diagonals would meet. Press the horizontal crease. Keep the paper facing the same way.', alt: 'The top point is folded down to the middle, leaving a flat top edge.' },
    { title: 'Bring the bottom point up', text: 'Fold the bottom point up until its tip meets the middle of the new top edge. Press the crease. You now have a long, straight edge at the bottom.', alt: 'The bottom point meets the top edge, leaving a long straight lower edge.' },
    { title: 'Fold the right half up', text: 'Hold the midpoint of the bottom edge still. Lift the right half of that edge and swing it up until it lines up with the vertical centre of the paper. Fold all the layers together on that side.', alt: 'The right half of the bottom edge now runs vertically up the middle; the left half is still flat.' },
    { title: 'Fold the left half up', text: 'Repeat on the left: bring the left half of the bottom edge up to meet the right half at the centre. Press the crease. The title is already facing you. Open the folds in reverse to find the QR and any message.', alt: 'The finished red heart has two halves meeting along the middle, with the sample title visible.' },
] as const;
