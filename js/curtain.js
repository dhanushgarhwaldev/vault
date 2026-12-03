/* ---------- curtain: runs before anything else, draws its own cloth, needs no files ---------- */
(()=>{
const el=document.getElementById("cur"),cv=el.querySelector("canvas"),t0=performance.now(),HOLD=1400,DUR=2800;
const still=matchMedia("(prefers-reduced-motion:reduce)").matches;
let gl,U={},raf,openAt=0,asked=false,done=false,q=1,fr=0,last=0,slow=0;
const VS=`attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
const FS=`
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 R;uniform float T,P,D;
const float PI=3.14159265;
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float ease(float x){x=clamp(x,0.,1.);return x<.5?4.*x*x*x:1.-pow(2.-2.*x,3.)*.5;}
vec3 velvet(float i){
  vec3 c=mix(vec3(.045,0.,.012),vec3(.50,.004,.115),smoothstep(0.,.55,i));
  c=mix(c,vec3(.93,.02,.30),smoothstep(.5,1.05,i));
  return mix(c,vec3(1.,.30,.48),smoothstep(1.05,1.5,i));
}
vec3 gold(float i){
  vec3 c=mix(vec3(.17,.07,.005),vec3(.78,.50,.12),smoothstep(0.,.6,i));
  return mix(c,vec3(1.,.93,.66),smoothstep(.6,1.1,i));
}
float spot(float sx,float y){
  vec2 d=vec2((sx-.5-.05*sin(T*.8))*1.55,(y-.68)*1.05);
  return .34+.86*exp(-dot(d,d)*2.3)+.20*smoothstep(.6,1.,y);
}
/* one half of the curtain. x runs from its own outer side towards the middle */
vec4 drape(float x,float sx,float y,float seed,float N){
  float m=0.;
  float k=clamp(P,0.,1.),p=ease(k);
  float wave=m*(.046*sin(y*8.5-T*7.5+seed)+.017*sin(y*21.-T*11.+seed*2.))+.0045*sin(y*7.-T*1.9+seed)*(.3+y);
  float e=mix(.512,-.15,p)+wave;
  float aa=1.4/R.x;
  if(x>e+.09)return vec4(0.);
  float shade=.58*pow(clamp(1.-(x-e)/.09,0.,1.),2.);
  if(x>e+aa)return vec4(0.,0.,0.,shade);
  float o=mix(-.03,-.45,ease((P-.3)/.7));
  float w=max(e-o,.03),u=(x-o)/w,sq=clamp(.542/w,.8,3.);
  float sway=(.75*sin(y*3.1-T*1.35+u*3.+seed)+.30*sin(y*6.4-T*2.3-u*5.))*(.12+y*y)+m*1.7*sin(y*7.5-T*8.5+u*6.)*(.2+y);
  float a=u+.024*sin(u*15.+seed*3.)+.012*sin(u*29.-y*2.2+seed);
  float f=a*N*2.*PI+sway+seed;
  float h=sin(f)+.27*sin(2.*f+1.3+y*1.6)+.07*sin(3.*f-y*4.);
  float d=cos(f)+.54*cos(2.*f+1.3+y*1.6)+.21*cos(3.*f-y*4.);
  float amp=.82*min(sqrt(sq),1.6)*(.72+.45*smoothstep(0.,.55,y));
  float ry=m*.45*cos(y*17.-T*10.+u*5.)+.10*cos(y*9.-T*1.6+u*8.);
  vec3 n=normalize(vec3(-d*amp,ry,1.));
  vec3 L=normalize(vec3((.5-sx)*.9*sign(.5-x+.0001),.18,.72));
  float dif=max(dot(n,L),0.),rim=pow(1.-n.z,1.7),ao=.24+.76*smoothstep(-1.25,1.1,h),s=spot(sx,y);
  vec3 col=velvet((dif*.92+rim*.55)*ao*s*1.12);
  col*=1.-.6*smoothstep(.965,1.,u);
  col+=vec3(.35,.03,.10)*exp(-pow((u-.952)*70.,2.))*s;
  float cover=1.-smoothstep(e-aa,e+aa,x);
  return vec4(col*cover,cover+shade*(1.-cover));
}
/* scalloped valance across the top */
vec4 valance(float sx,float y){
  float lift=ease((P-.34)/.66)*.36,m=0.,yy=y+lift;
  if(yy>.27)return vec4(0.);
  float n=max(3.,floor(R.x/R.y*2.7+.5)),c=sx*n,id=floor(c),l=fract(c),sag=sin(PI*l);
  float edge=.046+.072*pow(sag,.75)+.0035*sin(T*1.7+sx*5.)+m*.016*sin(T*9.+sx*15.);
  float py=1.5/R.y,dy=yy-edge,s=spot(sx,.45)+.18;
  float v=yy/edge,f=v*v*3.4*2.*PI+.8*sin(l*PI*2.);
  float h=sin(f)+.3*sin(2.*f+1.),d=cos(f)+.6*cos(2.*f+1.);
  vec3 nn=normalize(vec3(-cos(PI*l)*.55*sag,-d*.85,1.));
  float dif=max(dot(nn,normalize(vec3((.5-sx)*.5,.55,.7))),0.);
  float ao=(.35+.65*smoothstep(-1.2,1.1,h))*(.5+.5*smoothstep(0.,.55,sag));
  vec3 col=velvet((dif*.95+pow(1.-nn.z,1.7)*.5)*ao*s);
  float twist=.5+.5*sin(sx*R.x/(D*6.)*2.*PI+yy*R.y/D);
  float rd=sqrt(max(0.,1.-pow((dy+.008)/.0085,2.)));
  col=mix(col,gold((.4+.45*twist)*rd*s+.1),smoothstep(.0085+py,.0085-py,abs(dy+.008)));
  float cover=smoothstep(py,-py,dy);
  float sid=sx*R.x/(D*4.5),st=pow(.5+.5*cos(sid*2.*PI),.7);
  float fr=smoothstep(-py,py,dy)*smoothstep(.024+py,.024-py,dy-.004*hash(vec2(floor(sid),3.)));
  vec3 fc=gold((.15+.75*st)*s*(1.-dy*14.));
  float fa=fr*(.2+.8*st);
  col=col*cover+fc*fa*(1.-cover);
  float al=cover+fa*(1.-cover);
  /* gold rosettes where the swags meet */
  vec2 g=vec2((c-floor(c+.5))/n*R.x/R.y,yy-.047);
  float r=length(g)/.021;
  if(r<1.2){
    vec3 rn=vec3(g/.021,sqrt(max(0.,1.-r*r)));
    float li=max(dot(rn,normalize(vec3(-.4,-.6,.7))),0.);
    float ra=smoothstep(1.+py*40.,1.-py*40.,r)*step(.5,c)*step(c,n-.5);
    col=mix(col,gold(li*.85+pow(li,12.)*.5+.1+.12*cos(r*13.)),ra);al=mix(al,1.,ra);
  }
  float sh=.5*pow(clamp(1.-dy/.095,0.,1.),2.)*step(0.,dy);
  return vec4(col,al+sh*(1.-al));
}
void main(){
  vec2 uv=gl_FragCoord.xy/R;float sx=uv.x,y=1.-uv.y,N=clamp(R.x/R.y*4.6,3.2,9.);
  vec4 c=drape(sx,sx,y,0.,N);
  if(c.a<.999){vec4 b=drape(1.-sx,sx,y,2.7,N);c+=b*(1.-c.a);}
  vec4 v=valance(sx,y);c=v+c*(1.-v.a);
  /* dust drifting through the spotlight */
  vec2 gp=vec2(sx*R.x/R.y,y+T*.025)*13.,ci=floor(gp);
  vec2 off=vec2(hash(ci),hash(ci+7.))*.7+.15+.1*vec2(sin(T+ci.y),cos(T*.8+ci.x));
  float mote=smoothstep(.055,0.,length(fract(gp)-off))*step(.72,hash(ci+3.))*(.5+.5*sin(T*2.+ci.x*5.));
  c.rgb+=vec3(1.,.72,.48)*mote*.5*c.a*max(0.,spot(sx,y)-.5);
  c.rgb+=(hash(gl_FragCoord.xy)-.5)/150.*c.a;
  gl_FragColor=c;
}`;
function init(){
  gl=cv.getContext("webgl",{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,powerPreference:"high-performance"});
  if(!gl)return false;
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o},pr=gl.createProgram();
  gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);
  if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return false;
  gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const a=gl.getAttribLocation(pr,"p");gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
  for(const n of["R","T","P","D"])U[n]=gl.getUniformLocation(pr,n);
  return true;
}
function size(){
  const w=innerWidth||1,h=innerHeight||1,d=Math.min(devicePixelRatio||1,1.5,Math.sqrt(2.2e6/(w*h)))*q;
  cv.width=Math.round(w*d);cv.height=Math.round(h*d);gl.viewport(0,0,cv.width,cv.height);
  gl.uniform2f(U.R,cv.width,cv.height);gl.uniform1f(U.D,d);
}
function frame(now){
  if(done)return;
  const t=Math.max(0,now-t0),p=openAt&&now>openAt?Math.min(1,(now-openAt)/DUR):0;
  if(openAt&&now>=openAt)reveal();
  /* on slow machines trade a little resolution for smooth motion (only while closed) */
  if(!p&&last&&fr<30){if(++fr>4)slow+=now-last;if(fr==16&&slow/12>26){q=slow/12>45?.55:.75;size()}}
  last=now;
  gl.uniform1f(U.T,t/1000);gl.uniform1f(U.P,p);gl.drawArrays(gl.TRIANGLES,0,3);
  if(p>=1)return finish();
  raf=requestAnimationFrame(frame);
}
function reveal(){if(el.classList.contains("open"))return;el.classList.add("open");document.body.classList.add("opening")}
function finish(){
  if(done)return;done=true;cancelAnimationFrame(raf);removeEventListener("resize",onsize);
  gl?.getExtension("WEBGL_lose_context")?.loseContext();el.remove();document.body.classList.remove("intro","opening");
}
const onsize=()=>{if(gl&&!done){size();gl.drawArrays(gl.TRIANGLES,0,3)}};
window.vaultOpen=()=>{
  if(asked||done)return;asked=true;
  const wait=still?0:Math.max(0,t0+HOLD-performance.now());
  if(still){el.classList.add("fade");setTimeout(finish,450)}
  else if(gl){openAt=performance.now()+wait;setTimeout(finish,wait+DUR+1500)}
  else setTimeout(()=>{reveal();setTimeout(finish,2500)},wait);
};
let ok=false;try{ok=init()}catch{}
if(ok){
  size();gl.uniform1f(U.T,0);gl.uniform1f(U.P,0);gl.drawArrays(gl.TRIANGLES,0,3);el.classList.add("wg");
  addEventListener("resize",onsize);if(!still)raf=requestAnimationFrame(frame);
  cv.addEventListener("webglcontextlost",e=>{e.preventDefault();if(!done)finish()});
}else{
  gl=null;cv.remove();el.classList.add("css");
  for(const s of[-1,1])for(let i=0;i<9;i++){const d=document.createElement("div");d.className="pl";
    d.style.cssText=`${s<0?"left":"right"}:calc(${i}*50%/9 - 1px);--s:${s};--k:${8-i}`;el.prepend(d)}
}
setTimeout(window.vaultOpen,8000);
})();
