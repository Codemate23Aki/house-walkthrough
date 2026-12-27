import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const $=s=>document.querySelector(s), dialog=$('dialog'), section=$('section')
const spots=[
 ['Front garden',2.5,6,2.46,1,2],['Living room',.14,.86,1.06,-3,4],['Dining',4,.17,5.47,-2.6,6],['Kitchen',3.16,-2,4.5,-4.4,21],['Balcony',2.32,-5.31,-.5,-5.2,13],['Hallway',6.95,.73,10.8,.71,14],['Shared bath',7.8,-.22,7.5,-1.7,9],['Twin bedroom',9.22,-1.07,8.8,-4,8],['Main bedroom',11.44,-1.82,13.8,-.57,10],['En-suite',12.43,-3.92,11.45,-3.14,12],['Rear garden',3,-8.6,4,-4,23]]
const titles='House front|Covered entrance|Floor plan|Living and entry|TV wall|Dining and kitchen|Dining and hallway|Twin bedroom|Shared bath|Main bedroom|Wardrobe|En-suite|Balcony|Hall from dining|Hall toward entry|Twin bedroom storage|Study nook|Main bedroom from window|Living room|Dining toward lounge|Kitchen and laundry|Bedroom side|Rear garden|Glass entrance'.split('|')
const photo=i=>'./views/'+String(i).padStart(2,'0')+'.jpg'
const walls=[],furniture=[[11,11.49,-4.37,-3.5],[11.86,12.51,-3.25,-2.81],[11,11.72,-3.43,-3.37],[6.85,7.53,-.73,-.12],[8.11,8.52,-.8,-.05],[4.63,6.4,1.61,2.33],[11.13,14.41,1.6,2.25],[-.86,-.4,-3,-.22],[-.23,1.63,-4.17,-3.17],[1.71,2.59,-2.18,-.72],[.24,1.35,-1.8,-.92],[4.13,4.64,.48,1.36],[4.85,6.05,-3.36,-1.55],[6.1,6.7,-.87,-.26],[2.94,6.7,-4.53,-3.82],[6.92,8,-4.42,-2.21],[9.54,10.62,-4.42,-2.21],[10.26,10.8,-1.96,-.98],[8.16,9.51,-4.5,-3.86],[12.06,14.27,-1.62,.2],[11.9,14.24,.83,1.38],[9.95,10.03,-.73,.1],[-.88,-.04,-5.86,-4.99],[2.82,2.9,-6.07,-4.65],[-1,2.9,-6.09,-6.01],[-1,-.92,-6.08,-4.65],[6.84,7.64,-1.05,-.94]]
const scene=new T.Scene(),finished=new T.Group(),shell=new T.Group(),camera=new T.PerspectiveCamera(70,1,.035,90)
scene.add(finished,shell)
let renderer,stage=false,x,y,yaw,pitch,room=0,joy=[0,0],dirty=true,timer,look,move,keys={},last=0
const pi=Math.PI,clamp=T.MathUtils.clamp
let seed=25
const rand=()=>((seed=seed*16807%2147483647)/2147483647)
function texture(base,mode){
 const el=document.createElement('canvas');el.width=el.height=512
 const g=el.getContext('2d');g.fillStyle=base;g.fillRect(0,0,512,512)
 if(mode==='floor')for(let j=0;j<10;j++)for(let i=-1;i<3;i++){
 const a=i*256+j%3*85,b=j*51.2;g.fillStyle='hsl(31 40% '+(65+rand()*12)+'%)';g.fillRect(a,b,255,50)
 for(let k=0;k<140;k++){g.fillStyle='rgba(92,40,17,.05)';g.fillRect(a+rand()*220,b+rand()*51,rand()*95,rand()*1.6)}}
 const px=g.getImageData(0,0,512,512);for(let j=0;j<px.data.length;j+=4){let n=(rand()-.5)*(mode==='floor'?13:44);for(let i=0;i<3;i++)px.data[j+i]+=n}
 g.putImageData(px,0,0)
 const map=new T.CanvasTexture(el);map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map
}
function cube(group,a,b,d,e,h,H,color,map){
 const obj=new T.Mesh(new T.BoxGeometry(b-a,H-h,e-d),new T.MeshStandardMaterial({color,map:map||null}))
 obj.position.set((a+b)/2,(h+H)/2,-(d+e)/2);obj.receiveShadow=true;obj.castShadow=true;group.add(obj);return obj
}
function site(){
 scene.background=new T.Color(0xbdd9ed);scene.fog=new T.FogExp2(0xe9e9dc,.036)
 const sky=new T.Mesh(new T.SphereGeometry(62,32,16),new T.ShaderMaterial({side:T.BackSide, fog:false,vertexShader:'varying float h;void main(){h=position.y/62.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying float h;void main(){gl_FragColor=vec4(mix(vec3(.98,.94,.83),vec3(.22,.56,.87),smoothstep(-.12,.65,h)),1.);
 #include <colorspace_fragment>
 }`}))
 scene.add(sky,new T.HemisphereLight(0xfff7ec,0xffddbf,1.87))
 const sun=new T.DirectionalLight(0xffedcc,2.05);sun.position.set(-2,12,-7);sun.target.position.set(6,0,1);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-13,right:13,top:12,bottom:-12,near:.2,far:32});sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00025;sun.shadow.normalBias=.018;scene.add(sun,sun.target)
 for(const [a,b] of [[1,-1.7],[5,-2],[9,-2],[12.7,-1],[8,.65]]){
 let light=new T.PointLight(0xffebcc,4,5,1.55);light.position.set(a,2.54,-b);finished.add(light)}
 for(const [x,y,z,w,h,rot] of [[.77,-4.453,1.74,1.32,.62,0],[14.353,-.695,1.98,1.25,.60,-pi/2]]){
 const paper=texture('#ecdfc5'),ctx=paper.image.getContext('2d')
 ctx.fillStyle='#be683d';ctx.beginPath();ctx.ellipse(316,160,57,112,0,0,pi*2);ctx.fill()
 ;['#bc9967','#917055','#4c6251','#283d37'].forEach((c,i)=>{ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(0,512);for(let a=0;a<=512;a+=2)ctx.lineTo(a,222+i*74+Math.sin(a*.009+i*1.9)*73+rand()*5);ctx.lineTo(512,512);ctx.fill()})
 const art=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:paper}));art.position.set(x,z,-y);art.rotation.y=rot;finished.add(art)
 }
 const ground=texture('#839650');ground.repeat.set(45,45);cube(scene,-50,50,-50,50,-.15,-.06,0xffffff,ground).castShadow=false
 const soil=texture('#b07652');soil.repeat.set(9,6);cube(shell,-4,17,-8,5,-.06,-.05,0xffffff,soil).castShadow=false
 const floor=texture('#927657','floor');floor.repeat.set(5,2)
 cube(finished,-1,14.56,-4.65,1.5,-.055,.166,0xffffff,floor)
 cube(finished,-1,14.56,-4.65,1.5,2.855,3.035,0xf5eee0)
 cube(finished,-1.07,14.63,-4.72,1.57,3.035,3.095,0x383e39)
 const cement=texture('#aeaaa1');cement.repeat.set(9,4)
 cube(shell,-1,14.56,-4.65,1.5,-.055,.16,0xffffff,cement)
 const trees=[],trunks=[]
 function tree(a,b,s){
 let tr=new T.CylinderGeometry(.13*s,.22*s,3*s,9);tr.translate(a,1.45*s,-b);trunks.push(tr)
 for(let i=0;i<30;i++){let geo=new T.DodecahedronGeometry((.52+rand()*.65)*s,0),ang=rand()*pi*2,r=rand()*1.68*s
 geo.translate(a+Math.cos(ang)*r,3.5*s+rand()*1.25*s-r*.53,-b+Math.sin(ang)*r);trees.push(geo)}}
 tree(-2.49,2.05,1.16)
 for(let i=0;i<100;i++){let ang=rand()*pi*2,r=17+rand()*14;tree(6+r*Math.sin(ang),-1+r*.78*Math.cos(ang),.6+rand()*.97)}
 function batch(arr,color){let mesh=new T.Mesh(mergeGeometries(arr),new T.MeshStandardMaterial({color,flatShading:true}));mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh)}
 batch(trees,0x476236);batch(trunks,0x624832)
}
function masonry(){
 const blocks=[],gray=new T.Color()
 function wall(a,b,d,e,lo=.16,hi=2.66){
 if(lo<1.8&&hi>.35)walls.push([a,b,d,e])
 const hor=b-a>e-d,start=hor?a:d,end=hor?b:e
 cube(shell,a+.007,b-.007,d+.007,e-.007,lo,hi-.009,0x8c877b)
 for(let row=0,h=lo;h<hi-.01;row++,h+=.21){
 for(let u=start;u<end-.01;){
 let v=Math.min(end,u+(row%2&&u===start?.205:.41)),H=Math.min(h+.20,hi)
 const g=new T.BoxGeometry(hor?v-u-.006:b-a,H-h,hor?e-d:v-u-.006);g.translate(hor?(u+v)/2:(a+b)/2,(H+h)/2,hor?-(d+e)/2:-(u+v)/2)
 const shade=.31+rand()*.15;gray.setRGB(shade,shade*.96,shade*.89)
 g.setAttribute('color',new T.Float32BufferAttribute(Array.from({length:24},()=>gray.toArray()).flat(),3));blocks.push(g);u=v
 }}}
 wall(-1,-.88,-4.65,1.5);wall(14.44,14.56,-4.65,1.5)
 function facade(d,list){let p=-.88;for(let [a,b,s,h] of list){wall(p,a,d,d+.12);if(s)wall(a,b,d,d+.12,.16,s);if(h<2.65)wall(a,b,d,d+.12,h);p=b}wall(p,14.44,d,d+.12)}
 facade(1.38,[[.88,4.026,0,2.62],[7.036,8.181,1.204,2.534],[9.141,10.292,1.204,2.534]])
 facade(-4.65,[[1.802,2.88,0,2.46],[7.996,9.762,1.034,2.444],[11.124,11.971,1.476,2.5],[13.494,14.341,.426,2.50]])
 for(let q of [[4.029,4.137,.464,1.38],[6.71,6.81,-4.53,.01],[6.76,7.253,.1,.21],[8.105,9.09,.1,.21],[9.99,10.86,.1,.21],[8.52,8.66,-1.86,.1],[6.81,8.64,-1.934,-1.778],[10.8,10.92,-4.53,.243],[10.8,10.92,1.21,1.38],[10.92,12.86,-2.484,-2.372],[12.8,12.9,-3.494,-2.39],[12.8,12.9,-4.53,-4.398],[7.253,8.105,.1,.21,2.345],[9.09,9.99,.1,.21,2.345],[10.8,10.92,.243,1.21,2.345],[12.8,12.9,-4.398,-3.494,2.286]])wall(...q)
 const mesh=new T.Mesh(mergeGeometries(blocks),new T.MeshStandardMaterial({vertexColors:true,map:texture('#f5f5f5')}));mesh.castShadow=mesh.receiveShadow=true;shell.add(mesh)
 furniture.push([.88,1.71,1.36,1.54],[3.2,4.03,1.36,1.54])
}
async function load(){
 const res=await fetch('./house.bin');if(!res.ok)throw Error('Missing house')
 const buf=await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),view=new DataView(buf)
 let p=0
 for(let type of ['plain','wood','lit','glass']){
 const len=view.getUint32(p,true);p+=4
 const pos=new Float32Array(len/10*3),colors=new Float32Array(pos.length),c=new T.Color()
 for(let i=0;i<pos.length;i+=3,p+=10){
 pos[i]=view.getInt16(p,true)*.001;pos[i+1]=view.getInt16(p+4,true)*.001;pos[i+2]=-view.getInt16(p+2,true)*.001
 c.setRGB(view.getUint8(p+6)/255,view.getUint8(p+7)/255,view.getUint8(p+8)/255,T.SRGBColorSpace);c.toArray(colors,i)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('color',new T.BufferAttribute(colors,3));g.computeVertexNormals()
 const glass=type==='glass',m=type==='lit'?new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}):new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,transparent:glass,depthWrite:!glass,opacity:glass?.18:1,roughness:glass?.12:.8})
 if(type==='wood')m.onBeforeCompile=s=>{s.vertexShader='varying vec3 vGrain;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvGrain=position;');s.fragmentShader='varying vec3 vGrain;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=.93+.07*sin((vGrain.x+vGrain.z)*390.+sin(vGrain.y*5.)*2.);')}
 const obj=new T.Mesh(g,m);obj.castShadow=obj.receiveShadow=!glass;finished.add(obj)
 }}
function resize(){
 renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.6,Math.sqrt(2200000/(innerWidth*innerHeight))))
 camera.aspect=innerWidth/innerHeight;camera.fov=camera.aspect<1?83:68;camera.updateProjectionMatrix();dirty=true
}
function go(i){
 room=(i+spots.length)%spots.length;const [n,a,b,u,v]=spots[room];x=a;y=b;yaw=Math.atan2(u-a,v-b);pitch=-.13;dirty=true;dialog.close()
}
function locate(){
 if(y>1.5||x< -1||x>14.56)return 0
 if(y< -4.65)return x<2.9&&y>-6.08?4:10
 if(x<6.76)return x<3?1:y< -3.5||x<4.4&&y< -1.7?3:2
 if(x<10.86)return y>.155?5:x<8.59&&y>-1.856?6:7
 return x<12.85&&y< -2.43?9:8
}
function hint(msg){clearTimeout(timer);$('#hint').textContent=msg;$('#hint').style.opacity=1;timer=setTimeout(()=>$('#hint').style.opacity=0,4900)}
function mode(b){
 stage=b;finished.visible=!b;shell.visible=b;$('#finish').setAttribute('aria-pressed',!b);$('#build').setAttribute('aria-pressed',b)
 if(!b&&blocked(x,y)){
 let found=false;for(let r=.05;r<3&&!found;r+=.05)for(let i=0;i<40;i++){let a=x+r*Math.sin(i*.157),z=y+r*Math.cos(i*.157);if(!blocked(a,z)){x=a;y=z;found=true;break}}}
 renderer.shadowMap.needsUpdate=true;dirty=true
 hint(b?'Milestone 1   ·   Ground slab and walls, before the ring beam':'Finished   ·   Furnished concept')
}
function blocked(a,b){
 const hit=([l,r,d,u])=>a>l-.165&&a<r+.165&&b>d-.165&&b<u+.165
 return a< -5||a>19||b>11||b< -11||Math.hypot(a+2.49,b-2.05)<.43||walls.some(hit)||!stage&&furniture.some(hit)
}
function walk(dx,dy){
 let steps=Math.ceil(Math.hypot(dx,dy)/.04)
 for(let i=0;i<steps;i++){if(!blocked(x+dx/steps,y))x+=dx/steps;if(!blocked(x,y+dy/steps))y+=dy/steps}
 dirty=true
}
function tick(t){
 const dt=Math.min((t-last)/1000,.05);last=t
 if(!dialog.open){
 const key=k=>keys[k]?1:0
 let f=key('KeyW')+key('ArrowUp')-key('KeyS')-key('ArrowDown')-joy[1],r=key('KeyD')-key('KeyA')+joy[0]
 let turn=key('ArrowRight')-key('ArrowLeft'),up=key('KeyR')-key('KeyF')
 if(turn||up){yaw+=turn*dt*1.8;pitch=clamp(pitch+up*dt,-1.4,1.4);dirty=true}
 if(f||r){const v=dt*(key('ShiftLeft')?3.7:1.85)/Math.max(1,Math.hypot(f,r));walk((Math.sin(yaw)*f+Math.cos(yaw)*r)*v,(Math.cos(yaw)*f-Math.sin(yaw)*r)*v)}
 }
 if(dirty){
 room=locate();updateMap();$('#where').textContent=spots[room][0]
 const inside=x>=-1&&x<=14.56&&y>=-4.66&&y<=1.5||!stage&&(x<2.91&&x>=-1&&y>=-6.1&&y< -4.65||x>.15&&x<4.71&&y>1.5&&y<2.65)
 camera.position.set(x,inside?1.72:1.55,-y);camera.rotation.set(pitch,-yaw,0,'YXZ')
 renderer.render(scene,camera);dirty=false}
 requestAnimationFrame(tick)
}
function updateMap(){
 const map=$('#map'),g=map.getContext('2d')
 g.clearRect(0,0,420,220)
 g.fillStyle='#ffffff21';g.fillRect(24,32,373,147)
 g.fillStyle='#ffffffbc'
 for(let [a,b,d,e] of walls)g.fillRect(48+a*24,68-e*24,Math.max(3,(b-a)*24),Math.max(3,(e-d)*24))
 g.save();g.translate(clamp(48+x*24,12,406),clamp(68-y*24,13,207));g.rotate(yaw)
 g.fillStyle='#ffcf7b';g.strokeStyle='#29352f';g.lineWidth=2;g.beginPath();g.moveTo(0,-13);g.lineTo(9,10);g.lineTo(0,6);g.lineTo(-9,10);g.closePath();g.fill();g.stroke();g.restore()
}
function reset(){keys={};look=move=null;joy=[0,0];$('i').style.transform=''}
function bind(){
 $('#map').onclick=()=>$('#rooms').click(); const pad=$('#stick'),canvas=renderer.domElement
 function steer(e){let b=pad.getBoundingClientRect(),a=e.clientX-b.left-b.width/2,v=e.clientY-b.top-b.height/2,d=Math.max(b.width*.32,Math.hypot(a,v));joy=[a/d,v/d];$('i').style.transform='translate('+joy[0]*b.width*.29+'px,'+joy[1]*b.width*.29+'px)'}
 pad.onpointerdown=e=>{move=e.pointerId;pad.setPointerCapture(move);steer(e)}
 pad.onpointermove=e=>{if(e.pointerId===move)steer(e)}
 pad.onlostpointercapture=()=>{joy=[0,0];move=null;$('i').style.transform=''}
 canvas.onpointerdown=e=>{look=e.pointerId;canvas.setPointerCapture(look);lookX=e.clientX;lookY=e.clientY;$('#hint').style.opacity=0}
 let lookX,lookY
 canvas.onpointermove=e=>{if(e.pointerId!==look)return
 yaw+=(e.clientX-lookX)*.005;pitch=clamp(pitch-(e.clientY-lookY)*.005,-1.41,1.41);lookX=e.clientX;lookY=e.clientY;dirty=true}
 canvas.onlostpointercapture=()=>look=null
 window.onblur=reset;window.onresize=resize
 window.onkeydown=e=>{if(dialog.open){if(section.className==='photo'&&e.key.startsWith('Arrow'))gallery(idx+(e.key==='ArrowLeft'?-1:1));return}
 if(e.metaKey||e.ctrlKey||e.altKey)return;keys[e.code]=true;if(e.code==='KeyM'&&!e.repeat)mode(!stage)}
 window.onkeyup=e=>keys[e.code]=false
 $('#next').onclick=()=>go(room+1);$('#prev').onclick=()=>go(room-1);$('#finish').onclick=()=>mode(false);$('#build').onclick=()=>mode(true)
 $('#close').onclick=()=>dialog.close()
 $('#rooms').onclick=()=>{show('Explore rooms','grid');spots.forEach(([name,,,,,id],i)=>{let btn=document.createElement('button');btn.innerHTML='<img alt="" src="'+photo(id)+'"><span>'+name+'</span>';btn.onclick=()=>go(i);section.append(btn)})}
 $('#help').onclick=()=>{show('How to explore','');section.innerHTML='<p>Use the left joystick to walk. Drag across the view to look around. You can do both at once.</p><p>On desktop, use WASD to walk and drag to look. Arrow keys move and turn. R and F look up and down. M changes stage.</p><p>Tap the room name to jump anywhere. The photo button opens 24 Blender renders, including the floor plan.</p><p>Milestone 1 shows the ground slab and blockwork before the ring beam. The finished view uses a temporary flat roof while the final roof is undecided. This is a design concept.</p>'}
 $('#gallery').onclick=()=>gallery(spots[room][5]-1)
 if(!document.fullscreenEnabled)$('#full').style.display='none'
 $('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
}
function show(title,kind){reset();$('h2').textContent=title;section.className=kind;section.innerHTML='';if(!dialog.open)dialog.showModal()}
let idx
function gallery(i){
 idx=(i+24)%24;show(titles[idx],'photo')
 section.innerHTML='<img src="'+photo(idx+1)+'" alt="'+titles[idx]+'"><footer><button aria-label="Previous image">‹</button><span>Blender render   ·   '+(idx+1)+' / 24</span><button aria-label="Next image">›</button></footer>'
 $('footer button').onclick=()=>gallery(idx-1);$('footer button:last-child').onclick=()=>gallery(idx+1)
}
async function init(){
 try{
 renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false
 $('#scene').append(renderer.domElement);resize();site();masonry();await load();go(0);bind();mode(false)
 hint(matchMedia('(pointer:coarse)').matches?'Left stick to walk   ·   Drag to look':'WASD to walk   ·   Drag to look   ·   M to switch stage')
 tick(performance.now());$('#loading').remove()
 }catch(err){console.error(err);$('#loading span').innerHTML='3D needs a current browser with WebGL 2.<br><button>View house renders</button>';$('#loading button').onclick=()=>gallery(0);$('#close').onclick=()=>dialog.close()}
}
init()
