export type Point = [number, number];
export type Matrix = [[number, number], [number, number]];
export type Transform = { matrix: Matrix; t: Point };
export type Hinge = { normal: Point; offset: number; begin: Point; end: Point; layerHeight: number; onlyMoved?: number; skipMoved?: number[]; under?: boolean };
export type Facet = { poly: Point[]; moves: number[]; placement: Transform };
export type Step = { title: string; text: string; alt: string };
export type Design = {
    key: string; name: string; accent: string; mark: string; blank: Point[]; hinges: Hinge[]; steps: Step[];
    reference?: { name: string; url: string };
    qr: Point; qrSize: number; note: Point; titleAt: Point; titleWidth: number; sample: string; inkSide?: 'front'|'back'; hull?: { y:number; color:string };
};
export const diamond: Point[] = [[0,2],[-2,0],[0,-2],[2,0]];
export const eye: Transform = { matrix: [[1,0],[0,1]], t: [0,0] };
const dot = (a: Point, b: Point) => a[0] * b[0] + a[1] * b[1];
const EPS = 1e-8;
export const apply = ({matrix:[a,b],t}: Transform, p: Point): Point => [dot(a,p)+t[0],dot(b,p)+t[1]];
export const determinant = ([[a,b],[c,d]]: Matrix) => a*d-b*c;
export const compose = (a: Transform, b: Transform): Transform => ({
    matrix: a.matrix.map(([x,y]) => [x*b.matrix[0][0]+y*b.matrix[0][1], x*b.matrix[1][0]+y*b.matrix[1][1]]) as Matrix,
    t: apply(a,b.t),
});
export function inverse({matrix:[[a,b],[c,d]],t:[x,y]}: Transform): Transform {
    const k = a*d-b*c;
    return { matrix: [[d/k,-b/k],[-c/k,a/k]], t: [(b*y-d*x)/k,(c*x-a*y)/k] };
}
export function hinge(begin: Point, end: Point, moving: Point, layerHeight: number): Hinge {
    const dx=end[0]-begin[0], dy=end[1]-begin[1], length=Math.hypot(dx,dy);
    let normal: Point = [-dy/length,dx/length];
    if (dot(normal,moving)>dot(normal,begin)) normal = [-normal[0],-normal[1]];
    return { normal, offset: dot(normal,begin), begin, end, layerHeight };
}
function clip(poly: Point[], n: Point, k: number, sign: number) {
    const output: Point[] = [];
    for (let i=0;i<poly.length;i++) {
        const p=poly[i], q=poly[(i+1)%poly.length], a=(dot(n,p)-k)*sign, b=(dot(n,q)-k)*sign;
        if (a>=-EPS) output.push(p);
        if ((a>EPS && b< -EPS)||(a< -EPS && b>EPS)) {
            const t=a/(a-b);
            output.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])]);
        }
    }
    return output;
}
export function area(poly: Point[]) {
    return Math.abs(poly.reduce((s,[x,y],i)=>s+x*poly[(i+1)%poly.length][1]-y*poly[(i+1)%poly.length][0],0))/2;
}
export function meshAt(design: Design, stage = design.hinges.length): Facet[] {
    let layers: Facet[] = [{poly: design.blank, placement: eye, moves: []}];
    for (let i=0;i<stage;i++) {
        const {normal:[x,y],offset:k,onlyMoved,skipMoved,under} = design.hinges[i];
        const reflection: Transform = {matrix:[[1-2*x*x,-2*x*y],[-2*x*y,1-2*y*y]],t:[2*k*x,2*k*y]};
        const still: Facet[] = [], over: Facet[] = [];
        for (const f of layers) {
            if ((onlyMoved!==undefined&&!f.moves.includes(onlyMoved))||skipMoved?.some(m=>f.moves.includes(m))) { still.push(f); continue; }
            const mapped=f.poly.map(p=>apply(f.placement,p)), back=inverse(f.placement);
            const a=clip(mapped,[x,y],k,1), b=clip(mapped,[x,y],k,-1);
            if (area(a)>EPS) still.push({...f,poly:a.map(p=>apply(back,p))});
            if (area(b)>EPS) over.push({poly:b.map(p=>apply(back,p)),placement:compose(reflection,f.placement),moves:[...f.moves,i]});
        }
        layers = under?over.reverse().concat(still):still.concat(over.reverse());
    }
    return layers;
}
export function contains(poly: Point[], [x,y]: Point) {
    const crosses = poly.map(([ax,ay],i) => {
        const [bx,by]=poly[(i+1)%poly.length];
        return (bx-ax)*(y-ay)-(by-ay)*(x-ax);
    });
    return crosses.every(c=>c>=-EPS)||crosses.every(c=>c<=EPS);
}
export function topAt(layers: Facet[], p: Point, fromBelow = false) {
    const ordered = fromBelow ? layers : layers.slice().reverse();
    return ordered.find(f=>contains(f.poly,apply(inverse(f.placement),p)));
}
/* Project each active hinge segment back to the original sheet. Both surfaces use these lines. */
export function linesOnSheet(design: Design) {
    const result: [Point,Point,number][]=[];
    for (let i=0;i<design.hinges.length;i++) {
        const {normal,offset,onlyMoved,skipMoved}=design.hinges[i];
        for (const facet of meshAt(design,i)) {
            if((onlyMoved!==undefined&&!facet.moves.includes(onlyMoved))||skipMoved?.some(m=>facet.moves.includes(m))) continue;
            const p=facet.poly.map(x=>apply(facet.placement,x));
            const distance=(x:Point)=>dot(normal,x)-offset;
            if (p.every(x=>distance(x)>=-EPS)||p.every(x=>distance(x)<=EPS)) continue;
            const cuts: Point[]=[];
            for (let j=0;j<p.length;j++) {
                const a=p[j],b=p[(j+1)%p.length],da=distance(a),db=distance(b);
                if (Math.abs(da)<EPS) cuts.push(a);
                if (da*db < -EPS) cuts.push([a[0]+(b[0]-a[0])*da/(da-db),a[1]+(b[1]-a[1])*da/(da-db)]);
            }
            if (cuts.length===2) {
                const back=inverse(facet.placement);
                result.push([apply(back,cuts[0]),apply(back,cuts[1]),i]);
            }
        }
    }
    return result;
}

/* Inverse-map the painted hull to the original printed ink side. */
export function hullPatches(design:Design, layers:Facet[]) {
    if(!design.hull)return [];
    const y=design.hull.y, face=design.inkSide==='front';
    return layers.filter(f=>(determinant(f.placement.matrix)>0)===face).map(f=>{
        const back=inverse(f.placement);
        return clip(f.poly.map(p=>apply(f.placement,p)),[0,1],y,-1).map(p=>apply(back,p));
    }).filter(p=>area(p)>EPS);
}
