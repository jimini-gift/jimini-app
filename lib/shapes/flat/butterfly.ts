import { diamond, hinge, type Design } from './model';

export const butterfly: Design = {
    key:'butterfly',name:'Butterfly',accent:'#56448d',mark:'❋',blank:diamond,inkSide:'front',
    hinges:[
        hinge([-2,0],[2,0],[0,2],.005),
        {...hinge([.09,0],[1.49,-.51],[2,0],.014),onlyMoved:0},
        {...hinge([-.09,0],[-1.49,-.51],[-2,0],.014),onlyMoved:0},
        {...hinge([-.94,-1.06],[.94,-1.06],[0,-2],-.012),under:true,skipMoved:[1,2]},
        {...hinge([-1.46,-.54],[1.46,-.54],[0,-1.06],-.019),under:true,skipMoved:[1,2]},
    ],
    steps:[
        {title:'Set up the square',text:'Print one-sided at Actual size (100%) and cut out the square. Put the printed face up with the small dot at the top.',alt:'A diamond with the printed face up.'},
        {title:'Fold the top point down',text:'Bring the top point down to the bottom point. Press the long crease across the top.',alt:'A wide triangle pointing down, with its folded edge at the top.'},
        {title:'Open the right wing',text:'Lift only the top layer at the right tip. Fold it down and out along the diagonal marked for the wing. Leave the other layer pointing out to the right.',alt:'Two wing tips project to the right at different heights.'},
        {title:'Open the left wing',text:'Repeat with the left tip, again lifting only the top layer. The four wing tips should now be visible.',alt:'The two lower wings mirror each other below the top wings.'},
        {title:'Tuck the body behind',text:'Turn the long centre tip underneath at the lower horizontal guide. Take both layers at that tip, without taking any of the wings with it.',alt:'The long middle tip is tucked underneath, away from the wings.'},
        {title:'Shorten the body',text:'Fold the centre section underneath again along the higher guide. Keep all four wing tips outside the fold and press the body flat.',alt:'The finished butterfly has a short flat body between its four wing tips.'},
    ],
    qr:[0,.56],qrSize:.53,note:[0,1.2],titleAt:[1.37,-.18],titleWidth:.46,sample:'Make a wish',
};
