import { diamond, hinge, type Design } from './model';

/* Flat eight-point star: fold the four corners to the centre, then each tip back out.
   With the tip creases at 1/√2 the points reach exactly as far as the square's corners. */
const d = Math.SQRT1_2;

export const star: Design = {
    key:'star',name:'Star',accent:'#9a5f0c',mark:'✦',blank:diamond,inkSide:'front',
    hinges:[
        hinge([-1,1],[1,1],[0,2],.005),
        hinge([-1,-1],[1,-1],[0,-2],.005),
        hinge([1,-1],[1,1],[2,0],.005),
        hinge([-1,-1],[-1,1],[-2,0],.005),
        {...hinge([-d,d],[d,d],[0,0],.012),onlyMoved:0},
        {...hinge([-d,-d],[d,-d],[0,0],.012),onlyMoved:1},
        {...hinge([d,-d],[d,d],[0,0],.012),onlyMoved:2},
        {...hinge([-d,-d],[-d,d],[0,0],.012),onlyMoved:3},
    ],
    steps:[
        {title:'Set up the square',text:'Print one-sided at Actual size (100%) and cut out the square. Put the printed face up, standing on one corner, with the small dot at the top.',alt:'A diamond with the printed face up.'},
        {title:'Top corner to the centre',text:'Fold the top corner down until its point touches the middle of the sheet. Press the crease.',alt:'The top corner lies folded onto the centre.'},
        {title:'Bottom corner to the centre',text:'Fold the bottom corner up to meet it. The two points should just touch.',alt:'Top and bottom corners meet in the middle.'},
        {title:'Right corner to the centre',text:'Fold the right corner in to the same spot.',alt:'Three corners meet in the middle.'},
        {title:'Left corner to the centre',text:'Fold the left corner in. You now have a smaller square with straight sides facing you.',alt:'A small square made of four triangles that meet in the centre.'},
        {title:'First point out',text:'Take the tip of the top flap and fold it back up along the marked crease, so it pokes out past the top edge. Fold only the flap.',alt:'A pointed tip sticks out above the top edge of the square.'},
        {title:'Second point out',text:'Fold the tip of the bottom flap back out the same way.',alt:'Points stick out above and below the square.'},
        {title:'Third point out',text:'Fold the tip of the right flap back out along its crease.',alt:'Three points stick out from the square.'},
        {title:'Last point out',text:'Fold the left tip out to finish. Press the star flat. The four new points and the four corners make eight.',alt:'A flat eight-point star with a square window in the middle.'},
    ],
    qr:[0,.1],qrSize:.62,note:[0,-1.53],titleAt:[0,-.46],titleWidth:.9,sample:'You shine',
};
