import type { PaperView } from '../view';
import { apply, determinant, inverse, hullPatches, linesOnSheet, meshAt, topAt, type Design, type Facet, type Point } from './model';

const W = 1024;
const cream = '#fbf6f0';
const ease = (t:number) => t<=0?0:t>=1?1:t*t*(3-2*t);
const path = (g:CanvasRenderingContext2D, points:Point[]) => {
    g.beginPath(); points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y)); g.closePath();
};
function sheet(draw:(g:CanvasRenderingContext2D)=>void) {
    const canvas=document.createElement('canvas'); canvas.width=canvas.height=W;
    const ctx=canvas.getContext('2d')!;
    ctx.setTransform(W/4,0,0,-W/4,W/2,W/2); draw(ctx);
    return canvas;
}
function text(g:CanvasRenderingContext2D, content:string, y:number, size:number, width:number, color:string) {
    g.save(); g.scale(.01,-.01); g.font=`italic ${size*100}px Georgia, serif`; g.textAlign='center'; g.textBaseline='middle';
    g.fillStyle=color; g.fillText(content,0,-y*100,width*100); g.restore();
}
function creases(g:CanvasRenderingContext2D,d:Design,color:string) {
    g.strokeStyle=color; g.lineWidth=.011; g.setLineDash([.039,.032]);
    for (const [[ax,ay],[bx,by]] of linesOnSheet(d)) { g.beginPath(); g.moveTo(ax,ay); g.lineTo(bx,by); g.stroke(); }
    g.setLineDash([]);
}
function front(d:Design, lines:string[], guide:boolean, decorated=false) {
    return sheet(g=>{
        g.fillStyle=cream; g.fillRect(-2,-2,4,4);
        creases(g,d,guide?'rgba(96,53,70,.36)':'rgba(96,53,70,.18)');
        // The upper triangle reflects over y=0 in the first fold. The pencil
        // marks are shown only on the finished sample, never on the print.
        if (decorated) {
            g.fillStyle='#473448'; g.strokeStyle='#473448'; g.lineWidth=.025;
            g.beginPath();g.ellipse(0,.46,.039,.31,0,0,2*Math.PI);g.fill();
            g.beginPath();g.arc(0,.155,.048,0,2*Math.PI);g.fill();
            for(const side of [-1,1]){
                g.beginPath();g.moveTo(.026*side,.155);g.bezierCurveTo(.063*side,.058,.106*side,.024,.152*side,.033);g.stroke();
                g.beginPath();g.arc(.152*side,.033,.020,0,2*Math.PI);g.fill();
            }
        }
        if (!guide) {
            text(g,d.mark,1.25,.29,1,d.accent);
            lines.slice(0,8).forEach((s,i)=>text(g,s,.77-i*.22,.16,2.05,'#2b2023'));
        }
    });
}
function back(d:Design,title:string,guide:boolean,facets:Facet[]) {
    return sheet(g=>{
        g.fillStyle=d.accent; g.fillRect(-2,-2,4,4);
        if(guide&&d.key==='butterfly'){g.fillStyle='#fff';g.beginPath();g.arc(0,1.76,.044,0,2*Math.PI);g.fill();}
        if(d.hull){g.fillStyle=d.hull.color; for(const p of hullPatches(d,facets)){path(g,p);g.fill();}}
        creases(g,d,'rgba(255,255,255,.46)');
        const f=topAt(facets,d.titleAt);
        if(f && (determinant(f.placement.matrix)>0)===(d.inkSide==='front')){
            const {matrix:[[a,b],[c,e]],t:[x,y]}=inverse(f.placement);
            g.save(); path(g,f.poly); g.clip(); g.transform(a,c,b,e,x,y); g.translate(...d.titleAt);
            text(g,title,0,.25,d.titleWidth,'#fff'); g.restore();
        }
        if (guide) {
            g.fillStyle='#fff'; const [x,y]=d.qr, q=d.qrSize;
            g.fillRect(x-q/2,y-q/2,q,q);
            for (const [a,b] of [[-.30,.15],[.15,.15],[-.30,-.30]]) {
                g.fillStyle='#2b2023';g.fillRect(x+a*q,y+b*q,.22*q,.22*q);
                g.fillStyle='#fff';g.fillRect(x+(a+.06)*q,y+(b+.06)*q,.10*q,.10*q);
            }
        }
    });
}

const VS=`attribute vec3 p;attribute vec2 tex;attribute vec3 normal;
    uniform vec2 center; uniform float zoom;uniform float tilt;uniform float yaw;
    varying vec2 uv;varying float light;
    void main(){vec3 q=p-vec3(center,0.0);float x=q.x*cos(yaw)+q.z*sin(yaw);float z=q.z*cos(yaw)-q.x*sin(yaw);
    float y=q.y*cos(tilt)-z*sin(tilt); z=q.y*sin(tilt)+z*cos(tilt);
    float w=(13.0-z)/13.0; gl_Position=vec4(vec2(x,y)*zoom,-z*.1*w,w);
    uv=tex;light=.77+.23*abs(dot(normal,normalize(vec3(-.14,-.27,.95))));}`;
const FS=`precision mediump float; uniform sampler2D paperFront; uniform sampler2D paperBack; uniform bool edge;
    varying vec2 uv;varying float light;
    void main(){ if(edge){gl_FragColor=vec4(.19,.07,.10,.27);return;}
    vec4 c=gl_FrontFacing?texture2D(paperFront,uv):texture2D(paperBack,uv);gl_FragColor=vec4(c.rgb*light,1.0);}`;

export function createFlatScene(d:Design,canvas:HTMLCanvasElement,lines:string[],title:string,guide=false) {
    const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false});
    if(!gl) return null;
    const program=gl.createProgram()!;
    const shaders:WebGLShader[]=[];
    for(const [kind,src] of [[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]] as const){
        const s=gl.createShader(kind)!; gl.shaderSource(s,src); gl.compileShader(s); gl.attachShader(program,s);shaders.push(s);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);shaders.forEach(s=>gl.deleteShader(s));return null;}
    gl.useProgram(program);
    const facets=meshAt(d);
    const artwork=back(d,title,guide,facets),reverse=front(d,lines,guide);
    const decorate=guide&&d.key==='butterfly';
    const faces=d.inkSide==='front'?[artwork,reverse]:[reverse,artwork];
    if(decorate)faces.push(front(d,lines,guide,true));
    const textures=faces.map((image,i)=>{
        const tex=gl.createTexture()!;
        gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);return tex;
    });
    const loc=(name:string)=>gl.getUniformLocation(program,name);
    gl.uniform1i(loc('paperFront'),0);gl.uniform1i(loc('paperBack'),1);
    const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    for(const [name,size,offset] of [['p',3,0],['tex',2,12],['normal',3,20]] as const){
        const a=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,size,gl.FLOAT,false,32,offset);
    }
    gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
    const bounds=Array.from({length:d.hinges.length+1},(_,i)=>{
        const p=meshAt(d,i).flatMap(f=>f.poly.map(v=>apply(f.placement,v)));
        const lo=[Math.min(...p.map(q=>q[0])),Math.min(...p.map(q=>q[1]))];
        const hi=[Math.max(...p.map(q=>q[0])),Math.max(...p.map(q=>q[1]))];
        return [(lo[0]+hi[0])/2,(lo[1]+hi[1])/2,Math.min(.73,1.62/Math.max(hi[0]-lo[0],hi[1]-lo[1]))];
    });
    const max=d.hinges.length;
    const remap=(p:Point,m:number[],angles:number[])=>{
        let [x,y]=p;let z=0;
        for(const i of m){
            const {normal:[a,b],offset:k,layerHeight:h}=d.hinges[i];
            const dist=x*a+y*b-k,w=z-h,s=Math.sin(angles[i]),c=Math.cos(angles[i]);
            const diff=(c-1)*dist+s*w;
            x+=a*diff;y+=b*diff;z=h-s*dist+c*w;
        }
        return [x,y,z];
    };
    function draw(progress:number,time:number,view?:PaperView){
        const size=Math.round(canvas.clientWidth*Math.min(window.devicePixelRatio||1,2));
        if(size&&canvas.width!==size)canvas.width=canvas.height=size;
        gl!.viewport(0,0,canvas.width,canvas.height);gl!.clearColor(0,0,0,0);gl!.clear(gl!.COLOR_BUFFER_BIT|gl!.DEPTH_BUFFER_BIT);
        const fold=(1-Math.max(0,Math.min(1,progress)))*max, i=Math.min(max-1,Math.floor(fold)), q=ease(fold-i);
        const [x,y,zoom]=bounds[i].map((value,j)=>value+(bounds[i+1][j]-value)*q);
        gl!.uniform2f(loc('center'),x,y);gl!.uniform1f(loc('zoom'),zoom);
        gl!.uniform1f(loc('tilt'),guide?-.41+(view?.pitch??0):-.10-.37*Math.sin(Math.PI*progress));
        gl!.uniform1f(loc('yaw'),guide?(view?.yaw??0):Math.sin(time/970)*.19*(1-ease(progress*5)));
        if(decorate){gl!.activeTexture(gl!.TEXTURE1);gl!.bindTexture(gl!.TEXTURE_2D,textures[progress<=.001?2:1]);}
        const angles=d.hinges.map((h,i)=>(h.under?-Math.PI:Math.PI)*ease(fold-i));
        for(const f of facets){
            const remapped=f.poly.map(p=>remap(p,f.moves,angles));
            const [a,b,c]=remapped;
            const u=b.map((n,i)=>n-a[i]),v=c.map((n,i)=>n-a[i]);
            const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]], norm=Math.hypot(...n)||1;
            const verts=f.poly.flatMap(([x,y],i)=>[...remapped[i],(x+2)/4,(y+2)/4,...n.map(v=>v/norm)]);
            gl!.bufferData(gl!.ARRAY_BUFFER,new Float32Array(verts),gl!.DYNAMIC_DRAW);
            gl!.uniform1i(loc('edge'),0);gl!.drawArrays(gl!.TRIANGLE_FAN,0,f.poly.length);
            gl!.uniform1i(loc('edge'),1);gl!.drawArrays(gl!.LINE_LOOP,0,f.poly.length);
        }
    }
    return {draw,dispose(){gl.deleteBuffer(buffer);textures.forEach(t=>gl.deleteTexture(t));shaders.forEach(s=>gl.deleteShader(s));gl.deleteProgram(program);}};
}
