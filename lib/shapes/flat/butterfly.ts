import { diamond, hinge, type Design } from './model';

// Single-square flat butterfly, adapted from OrigamiYō's easy fold.
// The wider lower wings and a single mountain tuck leave room for the drawn body.
export const butterfly: Design = {
    key:'butterfly',name:'Butterfly',accent:'#56448d',mark:'❋',blank:diamond,inkSide:'front',
    reference: { name:'OrigamiYō’s flat butterfly', url:'https://origamiyo.com/easy-origami-butterfly/' },
    hinges:[
        hinge([-2,0],[2,0],[0,2],.005),
        {...hinge([.09,0],[1.40,-.60],[2,0],.014),onlyMoved:0},
        {...hinge([-.09,0],[-1.40,-.60],[-2,0],.014),onlyMoved:0},
        {...hinge([-.97,-1.03],[.97,-1.03],[0,-2],-.012),under:true,skipMoved:[1,2]},
    ],
    steps:[
        {title:'Set up the square',text:'Print one-sided at Actual size (100%) and cut out the square. Put the printed face up with the small dot at the top.',alt:'A purple diamond with the printed face up.'},
        {title:'Fold the top point down',text:'Bring the top point down to meet the bottom point. Match the edges and press the long crease across the top. The plain side is now facing up.',alt:'A wide white triangle pointing down, with its folded edge across the top.'},
        {title:'Fold out the right lower wing',text:'Lift only the top layer at the right point. Fold it down and out. The crease runs from just right of the middle of the long edge to a point about a third of the way down the right sloping edge. Use the dashed guide on the underside to check it. Leave the layer underneath in place.',alt:'One purple lower wing points out below the right upper wing.'},
        {title:'Fold out the left lower wing',text:'Repeat on the left, lifting only the top layer. The lower wing tips should stick out past the sloped edges. The original top corners form the upper wings.',alt:'Two purple lower wings mirror each other on either side of the pointed white center.'},
        {title:'Tuck the body behind',text:'Take both layers of the bottom point and fold them behind on a horizontal crease halfway from the long top edge to the point. Leave the two lower wing flaps where they are. Press flat. If you like, draw a thin body and two antennae on the white center.',alt:'A flat butterfly with four purple wing tips and a short white center marked with a body and antennae.'},
    ],
    qr:[0,.56],qrSize:.53,note:[0,1.2],titleAt:[1.38,-.20],titleWidth:.46,sample:'Make a wish',
};
