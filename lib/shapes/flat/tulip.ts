import { diamond, hinge, type Design } from './model';

/* Traditional flat tulip head. The two petal hinges meet at the base midpoint. */
export const tulip: Design = {
    key: 'tulip', name: 'Tulip', accent: '#a62b58', mark: '✿', blank: diamond,
    hinges: [
        hinge([-2,0],[2,0],[0,-2],.005),
        hinge([0,0],[1.2,.8],[2,0],.015),
        hinge([0,0],[-1.2,.8],[-2,0],.023),
    ],
    steps: [
        {title:'Set up the square',text:'Print one-sided at Actual size (100%) and cut along the solid square outline. Set it down like a diamond, printed side down, with the small top marker pointing away from you.',alt:'A flat square turned to stand on one corner.'},
        {title:'Make a triangle',text:'Bring the point nearest you up to meet the top point. Match the edges, then press the long crease across the bottom.',alt:'The bottom point has been folded up to make an upward-pointing triangle.'},
        {title:'Raise the right petal',text:'Keep the middle of the long bottom crease still. Lift both layers of the right corner and fold from that midpoint to the marked crease on the right sloping edge. Press it flat.',alt:'The first petal points upward on the right of the tall central tip.'},
        {title:'Raise the left petal',text:'Mirror the same fold on the left, moving both layers. Press the blossom flat. Start opening it by lowering the two petals again.',alt:'The finished flat tulip blossom shows three pointed petals.'},
    ],
    qr: [.79,-.42], qrSize: .63, note: [-.81,-.38], titleAt: [0,1.03], titleWidth: .66, sample: 'Hello, spring',
};
