import { diamond, hinge, type Design } from './model';

export const boat: Design = {
    key:'boat',name:'Sailboat',accent:'#22657c',mark:'⚓',blank:diamond,hull:{y:.88,color:'#143747'},
    hinges:[
        hinge([-2,0],[2,0],[0,-2],.005),
        hinge([-1,1],[1,1],[0,2],.014),
        hinge([0,0],[1,1],[2,0],.024),
        hinge([0,0],[-1,1],[-2,0],.024),
        hinge([-.45,.45],[.45,.45],[0,0],.038),
    ],
    steps:[
        {title:'Set up the square',text:'Print one-sided at Actual size (100%) and cut out the square. Set it printed side down with the dot at the top.',alt:'Flat paper diamond viewed from the blank side.'},
        {title:'Make a triangle',text:'Bring the point nearest you up to the top point. Line up the diagonal sides and crease the long base.',alt:'An upward-pointing two-layer triangle.'},
        {title:'Lower the top tips',text:'Bring the two top tips down together until they touch the midpoint of the base. Press the crease across the top.',alt:'A wide trapezoid with a triangular flap folded down in the middle.'},
        {title:'Raise the right sail',text:'Bring both layers of the right corner up to where the top tip was before the last fold. The crease runs from the base midpoint to the right end of the top edge.',alt:'The right corner has swung up to the top.'},
        {title:'Raise the left sail',text:'Repeat on the left and line up the two tips at the top. Press the two side folds flat.',alt:'Two sails meet along the vertical middle of the diamond.'},
        {title:'Fold the hull',text:'Fold the lower tip up along the short horizontal crease, moving every layer at that tip. Press the new level bottom edge flat. This sailboat is made to lie flat, not float.',alt:'A straight hull edge beneath two pointed sails.'},
    ],
    qr:[.09,-1.08],qrSize:.56,note:[-.60,-.61],titleAt:[.49,.94],titleWidth:.55,sample:'Bon voyage',
};
