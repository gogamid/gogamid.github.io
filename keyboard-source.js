const thumbs='Del Bksp Enter Tab Space Esc',alpha="Q W F P B J L U Y ' A R S T G M N E I O Z X C D V K H , . / "+thumbs
const mods='GUI Alt Ctrl Shift',rev='Shift Ctrl Alt GUI',edit='Undo Cut Copy Paste Redo',mirror=edit+' Redo Paste Copy Cut Undo'
const left=(a,b,c,t,x,y)=>a+' - Base Extra Tap Boot '+b+' - '+rev+' '+c+' - '+x+' '+y+' AltGr - '+t+' - - -'
const right=(a,b,c,t,x,y)=>'Boot Tap Extra Base - '+a+' '+mods+' - '+b+' - AltGr '+x+' '+y+' - '+c+' - - - '+t
const data={
Base:['Colemak-DH','Select a key to inspect it. Hold a thumb key to preview a layer.',alpha,34],
Nav:['Navigation','Hold Space with your right thumb. Use A R S T for ← ↓ ↑ →.',left('Home PgDn PgUp End Ins','← ↓ ↑ → CapsW',edit,'Del Bksp Enter','Nav','Num'),10],
Mouse:['Mouse','Hold Tab with your right thumb. Move with A R S T and scroll with Q W F P.',left('Wh← Wh↓ Wh↑ Wh→ -','← ↓ ↑ → -',edit,'Btn3 Btn1 Btn2','Mouse','Sym'),31],
Media:['Media','Hold Esc with your right thumb. Use the left hand for playback, lighting and Bluetooth.',left('Effect Hue Sat Bright RGB','Prev Vol− Vol+ Next Power','BT0 BT1 BT2 BT3 Out','Mute Play Stop','Media','Fun'),31],
Num:['Numbers','Hold Backspace with your left thumb. Use the right keypad. If locked, press P for Base.',right('[ 7 8 9 ]','= 4 5 6 ;','\\ 1 2 3 `','− 0 .','Nav','Num'),17],
Sym:['Symbols','Hold Enter with your left thumb. Use the right hand for symbols. If locked, press P for Base.',right('{ & * ( }','+ $ % ^ :','| ! @ # ~','_ ( )','Mouse','Sym'),27],
Fun:['Function keys','Hold Delete with your left thumb. Use the right hand for F1 through F12 and system keys.',right('PrtSc F7 F8 F9 F12','ScrLk F4 F5 F6 F11','Pause F1 F2 F3 F10','Tab Space Menu','Media','Fun'),26],
Button:['Mouse buttons','Hold Z or / and click with the opposite thumb. Release to return.',mirror+' '+mods+' - - '+rev+' '+mirror+' Btn3 Btn1 Btn2 Btn2 Btn1 Btn3',31],
Extra:['Extra · QWERTY','Hold Space and tap U to switch. Hold Space and tap L to return to Base.',"Q W E R T Y U I O P A S D F G H J K L ' Z X C V B N M , . / "+thumbs,34],
Tap:['Tap only','Hold Space and tap Y to switch. Dual functions are off. Check your return combo before entering.',alpha,34]}
import * as T from 'three'
const titles={Base:'Base',Fun:'Function',Num:'Numbers',Sym:'Symbols',Media:'Media',Nav:'Navigation',Mouse:'Mouse',Extra:'Extra',Button:'Buttons',Tap:'Tap only'}
class ChocofiKeyboard extends HTMLElement {
  connectedCallback(){
    const scope=this.shadowRoot||this.attachShadow({mode:'open'})
    scope.innerHTML=`<style>
:host{display:block;position:relative;min-width:0;container-type:inline-size}
main{position:relative;isolation:isolate;user-select:none;touch-action:manipulation;font:14px/1.35 system-ui,sans-serif;direction:ltr}
#stage{position:relative;width:100%;aspect-ratio:2.44}
canvas,#keys{position:absolute;inset:0;width:100%;height:100%}
canvas{pointer-events:none;filter:drop-shadow(0 0.6cqw .38cqw #11170935) drop-shadow(0 1.1cqw 1cqw #1a200b21)}
button{cursor:pointer;font:inherit;border:0}
.cap{position:absolute;top:0;left:0;padding:0;border-radius:16%;background:transparent;touch-action:none;transform-origin:0 0;-webkit-tap-highlight-color:transparent;-webkit-touch-callout:none}
button:focus-visible{outline:2px solid #cae28c;outline-offset:1px}
#held{display:flex;justify-content:center;align-items:center;gap:5px;flex-wrap:wrap;position:absolute;bottom:0;left:0;width:100%;z-index:3;pointer-events:none}
#held button,.pop{border-radius:20px;box-shadow:0 2px 6px #0002;color:#fff;background:#343e23;border:1px solid #9fa883;font-size:clamp(12px,1.3cqw,15px);padding:4px 11px;pointer-events:auto}
.pop{background:#161817;color:#fff;position:absolute;font-size:clamp(15px,2.1cqw,24px);font-weight:550;padding:6px 15px;z-index:4;pointer-events:none;transform:translate(-50%,-100%);white-space:nowrap;box-shadow:0 5px 12px #0003}
#feedback{position:absolute;clip-path:inset(100%);width:1px;height:1px;overflow:hidden}
@container(max-width:580px){#stage{aspect-ratio:1/1.52}canvas{filter:drop-shadow(0 5px 6px #19231040)}}
</style><main><div id="stage"><canvas id="scene" aria-hidden="true"></canvas><div id="keys" role="group" aria-label="Chocofi, Colemak-DH. Click to tap, double-click to hold. Double-click empty space to release."></div></div><div id="held"></div><span id="feedback" aria-live="polite"></span></main>`
    this.stop=mount(scope)
  }
  disconnectedCallback(){this.stop?.()}
}
if(!customElements.get('chocofi-keyboard'))customElements.define('chocofi-keyboard',ChocofiKeyboard)
function mount(scope){
const $=q=>scope.querySelector(q), main=$('main'),canvas=$('#scene'),ctx=canvas.getContext('2d'),stage=$('#stage')
const base=alpha.split(' '),trig={Fun:30,Num:31,Sym:32,Mouse:33,Nav:34,Media:35,Button:20},mod={10:'GUI',11:'Alt',12:'Ctrl',13:'Shift',16:'Shift',17:'Ctrl',18:'Alt',19:'GUI',21:'AltGr',28:'AltGr'}
let layer='Base',hover=-1,live=!matchMedia('(prefers-reduced-motion: reduce)').matches,w,h,mobile,unit,values,angle=.48,spread=.16,tx=0,ty=0,mx=0,my=0,bounce=0
const root=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,1000),halves=[],caps=[],v=new T.Vector3()
camera.position.z=500;camera.updateMatrixWorld()
const outline=[[76,61],[94,61],[94,49],[112,49],[112,43],[132,43],[132,49.5],[150,49.5],[150,52],[189.5,52],[189.5,112.5],[175.4,135.5],[159.5,127],[143,122.5],[124,122.5],[112,102],[96,102],[96,114],[76,114]]
function obj(parent,x,y,z,r=0){let a=new T.Group();a.position.set(x,y,z);a.rotation.z=r;parent.add(a);return a}
for(let s of [1,-1]){
let group=obj(root,-s*72,0,0);halves.push(group)
let frame=obj(group,0,0,0);frame.scale.x=s;group.frame=frame
for(let r=0;r<3;r++)for(let c=0;c<5;c++){
let id=10*r+(s===1?c:9-c)
caps[id]=obj(group,s*(85.91+18*c-133),89-[70.4,58.4,52.4,59.02,61.4][c]-17*r,0)}
;[[134.01,112.99,0],[154.06,115.58,15],[174.66,118.79,30]].forEach(([x,y,a],i)=>{let id=s===1?30+i:35-i
caps[id]=obj(group,s*(x-133),89-y,0,-s*a*Math.PI/180);caps[id].tall=i===2})
group.panel=obj(group,s*45.4,12,0)
}
function project(o,x,y,z){v.set(x,y,z).applyMatrix4(o.matrixWorld).project(camera);return [(1+v.x)*w/2,(1-v.y)*h/2]}
function plane(o,z){let [a,b]=project(o,0,0,z),[c,d]=project(o,1,0,z),[e,f]=project(o,0,-1,z);ctx.setTransform((c-a)*dpi,(d-b)*dpi,(e-a)*dpi,(f-b)*dpi,a*dpi,b*dpi)}
function gradient(y1,y2,...colors){let g=ctx.createLinearGradient(0,y1,0,y2);colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g}
function box(x,y,a,b,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x-a/2,y-b/2,a,b,r);ctx.fill()}
function body(g){
for(let i=0;i<=12;i++){plane(g.frame,i*.47);ctx.beginPath()
let points=outline.map(([x,y])=>[x-133,y-89]);ctx.moveTo(-57,-6)
for(let j=0;j<points.length;j++)ctx.arcTo(...points[j],...points[(j+1)%points.length],2.1)
ctx.closePath();ctx.fillStyle=i===12?gradient(-45,46,'#61693f','#47512d','#394323'):i===11?'#798254':i===4?'#49512d':i<2?'#1a2012':'#2c351b';ctx.fill()}
let p=g.panel
plane(p,6);box(0,0,19.5,43,2,'#121518');box(0,0,18.7,42.4,1.9,'#57595b')
plane(p,6.6);box(0,0,18.2,42,1.9,gradient(-21,21,'#373939','#202325','#2b2e2f'))
for(let y of [-18.5,18.5])for(let x of [-7,7]){box(x,y,1.95,1.95,1,'#111');box(x,y,1.5,1.5,.75,gradient(y-.8,y+.8,'#bbb','#666'));box(x,y,.76,.76,.3,'#151616')}
box(0,-6,14,19,1,'#111516')
for(let i=0;i<5;i++)box((i-2)*1.95,-8,1.13,[3.5,6.5,8,5,3][i],.45,'#c2d38c')
text(0,-.7,g===halves[0]?'ZMK':layer.toUpperCase(),2.55,'#fff')
for(let i=0;i<5;i++)box(0,7+i*1.35,8.5,.54,.27,'#111518')
box(0,16,2,.75,.35,'#d3ec9a')
}
function text(x,y,t,size,color,weight=600){ctx.fillStyle=color;ctx.font=weight+' '+size+'px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(t,x,y)}
function key(i){
let o=caps[i],a=16.6,b=o.tall?23.6:15.55,t=values[i],dual=['Base','Extra'].includes(layer),dest=Object.keys(trig).find(n=>trig[n]===i)||(i===29?'Button':'')
let trigger=held.has(i),off=t==='-'&&!trigger,action=!!data[t],active=hover===i,pressed=down.has(i)||trigger
let sub=dual?(dest||mod[i]):action?base[i]:''
if(trigger){t=held.get(i).label;sub='Held'}
const row=Math.floor(i/10),tilt=[.255,0,-.255,0][row]
const top=o.face||(o.face=obj(o,0,0,0))
let rise=pressed?-1.35:active?.65:0
let z=(tilt?12.4:10.1)+rise+Math.sin(bounce*Math.PI)*.82
top.position.z=z
top.rotation.x=tilt
top.updateMatrixWorld(true)
positionKey(top,i,a,b)
plane(o,5.75);box(0,0,a+.75,b+.75,2.4,'#161b0f')
let wide=a-2.05,deep=b-2.1
// A tapered skirt joins the switch footprint to the sloped face.
for(let j=0;j<=9;j++){
  const f=j/9
  top.position.z=6.1+(z-6.1)*f
  top.rotation.x=tilt*f;top.updateMatrixWorld(true);plane(top,0)
  let paint=j===9?'#585a57':j===8?'#333533':j===0?'#070807':'#111211'
  box(0,0,a-f*1.65,b-f*1.7,2.4,paint)
}
plane(top,.12)
box(0,0,wide,deep,2.15,gradient(-deep/2,deep/2,'#50524f','#323432','#242523','#353634','#151614'))
// Shallow dish, with the rim raised around the center.
for(let j=0;j<7;j++){
 let f=j/7
 plane(top,.18-.68*(2*f-f*f))
 let dark=['#222422','#1f201f','#1c1e1d','#191b1a','#191a19','#191a19','#191a19'][j]
 let height=deep*(1-f*.56)-.7
 box(0,0,wide*(1-f*.6)-.6,height,2,gradient(-height/2,height/2,j===0?'#121312':dark,dark,j===0?'#343634':'#222422'))
}
plane(top,.2)
if(active||pressed){
 box(0,0,wide,deep,2.1,pressed?'#b4d47938':'#ddddcc12')
 ctx.strokeStyle=pressed?'#d2ed8a':'#abb58e';ctx.lineWidth=pressed?.58:.31;ctx.stroke()
}
if(off)return
plane(top,-.28)
let color=pressed?'#e1ff9f':'#fafbf7'
text(0,sub?-1.58:.15,t,t.length===1?6:t.length>4?3.48:t.length>3?4:4.55,color,550)
if(sub)text(0,3.55,sub,sub.length>5?2.87:3.17,trigger?'#deff95':'#c6cfae',500)
if(i===13||i===16)box(0,5.62,3.7,.3,.14,'#848780')
}
let dpi
function draw(){
ctx.resetTransform();ctx.clearRect(0,0,canvas.width,canvas.height)
root.rotation.x=-angle+ty;root.rotation.y=tx
halves.forEach((g,j)=>g.rotation.z=(j===0?-1:1)*spread)
root.updateMatrixWorld(true)
halves.forEach(body)
caps.map((o,i)=>[i,project(o,0,0,0)[1]]).sort((a,b)=>a[1]-b[1]).forEach(([i])=>key(i))
}
main.onkeydown=e=>{if(e.key==='Escape'){capsword=false;switchTo('Base')}}
stage.onpointermove=e=>{mx=((e.clientX-stage.getBoundingClientRect().left)/w-.5)*.15;my=((e.clientY-stage.getBoundingClientRect().top)/h-.5)*.1}
stage.onpointerleave=()=>{mx=my=0}
let last=0,frame=0
function animate(now){frame=requestAnimationFrame(animate)
if(!live||now-last<32)return
last=now
let targets=[.48,.16,mx,my]
let change= Math.abs(angle-targets[0])+Math.abs(spread-targets[1])+Math.abs(tx-targets[2])+Math.abs(ty-targets[3])
if(change<.0005&&!bounce)return
angle+=(targets[0]-angle)*.2;spread+=(targets[1]-spread)*.2;tx+=(targets[2]-tx)*.18;ty+=(targets[3]-ty)*.18;bounce=Math.max(0,bounce-.115);draw()}
const held=new Map(),down=new Map(),buttons=[],modifierSet=new Set(Object.values(mod)),direct=new Map(Object.entries(trig).map(([k,i])=>[i,k]))
direct.set(29,'Button')
let persistent='Base',pending=null,capsword=false,suppress=null
function positionKey(o,i,a,b){
let [x,y]=project(o,0,0,0),[u,v]=project(o,1,0,0),[l,m]=project(o,0,-1,0)
let btn=buttons[i],d=unit
btn.style.width=a*d+'px';btn.style.height=b*d+'px'
btn.style.transform='matrix('+[(u-x)/d,(v-y)/d,(l-x)/d,(m-y)/d,x-(u-x)*a/2-(l-x)*b/2,y-(v-y)*a/2-(m-y)*b/2].join(',')+')'
}
function place(){
w=stage.clientWidth;h=stage.clientHeight;mobile=w<=580
dpi=Math.min(3,Math.max(1.7,devicePixelRatio));canvas.width=Math.round(w*dpi);canvas.height=Math.round(h*dpi)
unit=mobile?Math.min(w/144,h/218):Math.min(w/281,h/114)
halves.forEach((g,i)=>g.position.set(mobile?0:i?72:-72,mobile?(i?-53:53):0,0))
Object.assign(camera,{left:-w/2/unit,right:w/2/unit,top:h/2/unit,bottom:-h/2/unit});camera.updateProjectionMatrix()
draw()
}
function holdFor(i){
if(layer==='Base'||layer==='Extra')return direct.get(i)||mod[i]
return modifierSet.has(values[i])?values[i]:null
}
function tell(message,i,badge=message){
$('#feedback').textContent=message
if(i==null)return
let r=buttons[i].getBoundingClientRect(),p=document.createElement('span'),container=stage.getBoundingClientRect()
p.className='pop';p.textContent=badge;main.append(p)
let margin=p.offsetWidth/2+6
p.style.left=Math.max(margin,Math.min(w-margin,r.left-container.left+r.width/2))+'px'
p.style.top=Math.max(p.offsetHeight+12,r.top-container.top)+'px'
if(!live){setTimeout(()=>p.remove(),680);return}
p.animate([{transform:'translate(-50%,10%) scale(.45)',opacity:0},{offset:.2,transform:'translate(-50%,-108%) scale(1.15)',opacity:1},{offset:.52,transform:'translate(-50%,-125%) scale(1)',opacity:1},{transform:'translate(-50%,-190%) scale(.95)',opacity:0}],{duration:760,easing:'ease-out'}).onfinish=()=>p.remove()
}
function refresh(){
let previous=layer
layer=[...held.values()].filter(o=>data[o.name]).at(-1)?.name||persistent
values=data[layer][2].split(' ')
$('#keys').setAttribute('aria-description',titles[layer]+' layer')
if(previous!==layer&&live)bounce=1
let tray=$('#held');tray.replaceChildren()
for(let [i,{name,label}] of held){
let b=document.createElement('button');b.textContent=(label===name?name:label+' · '+(titles[name]||name))+' ×';b.setAttribute('aria-label','Release held '+name);b.onclick=()=>release(i);tray.append(b)}
if(persistent!=='Base'){let b=document.createElement('button');b.textContent=titles[persistent]+' · Back to Base ×';b.onclick=()=>switchTo('Base');tray.append(b)}
if(capsword){let b=document.createElement('button');b.textContent='Caps Word ×';b.onclick=()=>{capsword=false;refresh()};tray.append(b)}
buttons.forEach((b,i)=>{
let alt=holdFor(i),t=values[i],label=held.has(i)?'Release '+held.get(i).name:t==='-'?'Unused':data[t]?'Switch to '+titles[t]:t+(alt?' · Hold '+alt:'')
b.setAttribute('aria-label',label);b.setAttribute('aria-pressed',held.has(i))})
draw()
}
function cancelTap(){if(pending)clearTimeout(pending.timer);pending=null}
function flush(){if(pending){let i=pending.i;cancelTap();tap(i)}}
function switchTo(n,i){
cancelTap();held.clear();persistent=n;refresh();tell(titles[n]+' layer',i)
}
function release(i,quiet=false){
flush();let name=held.get(i)?.name;if(!name)return
held.delete(i);refresh();if(!quiet)tell((titles[name]||name)+' released',i,'Released')
}
function releaseAll(){
flush();held.clear();refresh();tell('Holds released')
}
function hold(i){
let name=holdFor(i)
if(!name||held.has(i))return
if(data[name])for(let [j,a] of held)if(data[a.name])held.delete(j)
held.set(i,{name,label:values[i]});refresh();tell('Holding '+(titles[name]||name),i)
}
const shifted=Object.fromEntries(Array.from("1234567890-=[]\\;',./`").map((k,i)=>[k,"!@#$%^&*()_+{}|:\"<>?~"[i]]))
const aliases={Enter:'\n',Space:' ',Tab:'\t','−':'-'}
const commands={Btn1:'Left click',Btn2:'Right click',Btn3:'Middle click',Out:'Toggle output',Power:'Toggle power',PrtSc:'Print Screen',ScrLk:'Scroll Lock',Play:'Play / pause',Boot:'Bootloader',Ins:'Insert'}
function tap(i){
let t=values[i],heldMods=[...new Set([...held.values()].map(o=>o.name).filter(m=>modifierSet.has(m)))],shift=heldMods.includes('Shift')
if(held.has(i))return release(i)
if(data[t])return switchTo(t,i)
if(t==='-')return tell('Unassigned',i)
if(t==='CapsW'){capsword=!capsword;refresh();return tell(capsword?'Caps Word on':'Caps Word off',i)}
if(heldMods.some(x=>x!=='Shift')||modifierSet.has(t))return tell([...heldMods,t].join(' + '),i)
let text=aliases[t]??(t.length===1?t:null),msg=commands[t]||t
if(layer==='Mouse'&&'←↓↑→'.includes(t))return tell('Pointer '+t,i)
if('←↓↑→'.includes(t))return tell('Cursor '+t,i)
if(t==='Bksp')return tell('Backspace',i)
if(t==='Del')return tell('Delete',i)
if(text!=null){
if(/^[A-Z]$/.test(text))text=shift||capsword?text:text.toLowerCase()
else if(shift)text=shifted[text]||text
if(capsword&&!/[A-Z0-9_-]/.test(text)){capsword=false;refresh()}
return tell(text.trim()?'Typed '+text:t,i,text.trim()||t)
}
tell(msg,i)
}
function clickKey(i){
if(held.has(i)){release(i);suppress={i,until:performance.now()+320};return}
if(pending?.i===i){
cancelTap()
if(holdFor(i))hold(i)
else releaseAll()
return}
flush()
if([...down.values()].some(d=>d.long))tap(i)
else if(holdFor(i)||held.size)pending={i,timer:setTimeout(flush,290)}
else tap(i)
}
function start(e,i){
if(e.button!==0)return
e.preventDefault()
const b=buttons[i];b.setPointerCapture(e.pointerId)
if(suppress?.i===i&&performance.now()<suppress.until){suppress=null;return}
suppress=null
if(pending&&pending.i!==i)flush()
let d={id:e.pointerId,second:pending?.i===i}
if(d.second)cancelTap()
down.set(i,d);draw()
if(holdFor(i)&&!held.has(i)&&!d.second)d.timer=setTimeout(()=>{d.long=true;hold(i)},300)
}
function end(e,i,cancel=false){
let d=down.get(i);if(!d||d.id!==e.pointerId)return
clearTimeout(d.timer);down.delete(i)
let target=scope.elementFromPoint(e.clientX,e.clientY)?.closest('.cap')
if(d.long){
flush()
let j=target?Number(target.dataset.i):-1
if(!cancel&&j>=0&&j!==i)tap(j)
release(i,!cancel&&j>=0&&j!==i)
}else if(!cancel&&target===buttons[i]){
if(d.second){if(holdFor(i))hold(i);else releaseAll()}
else clickKey(i)
}
draw()
}
for(let i=0;i<36;i++){
let b=document.createElement('button');buttons.push(b);b.className='cap';b.dataset.i=i
b.onpointerdown=e=>start(e,i);b.onpointerup=e=>end(e,i);b.onpointercancel=b.onlostpointercapture=e=>end(e,i,true)
b.onpointerenter=e=>{if(e.pointerType==='mouse'){hover=i;draw()}}
b.onpointerleave=()=>{if(hover===i){hover=-1;draw()}}
b.oncontextmenu=e=>e.preventDefault()
b.onclick=e=>{if(e.detail===0)clickKey(i)}
$('#keys').append(b)
}
const blur=()=>{for(let [i,d] of down){clearTimeout(d.timer);if(d.long)release(i,true)}down.clear();draw()}
let blank=0
main.addEventListener('pointerup',e=>{
if(e.target.closest('button')){blank=0;return}
let now=performance.now();if(blank&&now-blank<370){releaseAll();blank=0}else blank=now
})
window.addEventListener('blur',blur)
values=base;place();refresh()
const observer=new ResizeObserver(place);observer.observe(stage)
if(live)frame=requestAnimationFrame(animate)
return ()=>{cancelAnimationFrame(frame);observer.disconnect();window.removeEventListener('blur',blur);cancelTap();for(let d of down.values())clearTimeout(d.timer)}
}
