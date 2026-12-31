const $=id=>document.getElementById(id);
if(!window.pc){$('msg').textContent='تعذّر تحميل المحرك. تأكد من الإنترنت ثم أعد فتح الصفحة.';throw new Error('engine')}
const app=new pc.Application($('c'),{graphicsDeviceOptions:{antialias:true}});
app.graphicsDevice.maxPixelRatio=Math.min(devicePixelRatio,2);
app.setCanvasFillMode(pc.FILLMODE_FILL_WINDOW);app.setCanvasResolution(pc.RESOLUTION_AUTO);
addEventListener('resize',()=>app.resizeCanvas());
app.scene.gammaCorrection=pc.GAMMA_SRGB;app.scene.toneMapping=pc.TONEMAP_ACES;
app.scene.ambientLight=new pc.Color(.42,.4,.45);

// مواد وخامات
function tex(draw,tile){const c=document.createElement('canvas');c.width=c.height=512;draw(c.getContext('2d'));
 const t=new pc.Texture(app.graphicsDevice,{width:512,height:512,mipmaps:true});t.setSource(c);t.addressU=t.addressV=pc.ADDRESS_REPEAT;t.anisotropy=8;return{t,tile}}
function mat(hex,gloss=.3,map,glow){const m=new pc.StandardMaterial(),col=new pc.Color().fromString(hex);
 m.diffuse=col;m.useMetalness=true;m.metalness=0;m.gloss=gloss;
 if(map){m.diffuseMap=map.t;m.diffuseMapTiling=new pc.Vec2(map.tile,map.tile)}
 if(glow){m.emissive=col;m.emissiveIntensity=glow}
 m.update();return m}
const grain=(g,base,line,n)=>{g.fillStyle=base;g.fillRect(0,0,512,512);g.strokeStyle=line;for(let i=0;i<n;i++){g.globalAlpha=Math.random()*.3;g.beginPath();const y=Math.random()*512;g.moveTo(0,y);g.bezierCurveTo(170,y+9,340,y-9,512,y);g.stroke()}g.globalAlpha=1};
const floorT=tex(g=>{grain(g,'#a87b52','#4a2d18',500);g.fillStyle='#4a2d18';for(let i=0;i<8;i++){g.fillRect(0,i*64,512,2);g.fillRect((i*197)%512,i*64,2,64)}},3);
const woodT=tex(g=>grain(g,'#8a5a36','#2e190b',260),1);
const cloth=tex(g=>{g.fillStyle='#fff';g.fillRect(0,0,512,512);for(let i=0;i<9000;i++){g.fillStyle=Math.random()<.5?'#ddd':'#eee';g.fillRect(Math.random()*512,Math.random()*512,3,3)}},2);
const M={floor:mat('#ffffff',.55,floorT),wood:mat('#ffffff',.45,woodT),wall:mat('#cfd8d4',.15,cloth),accent:mat('#3f6470',.15,cloth),sheet:mat('#f2eee6',.2,cloth),blanket:mat('#7d3f55',.15,cloth),rug:mat('#c9a878',.05,cloth),metal:mat('#c8a15a',.8),shade:mat('#ffdca0',.2,null,.9),sky:mat('#9fc8ff',.1,null,.8),skin:mat('#c78f6b',.3),hair:mat('#2a1a12',.35),shirt:mat('#2f6f8f',.15,cloth),pants:mat('#2b3044',.15,cloth),shoe:mat('#eeeeee',.5),eye:mat('#1a1410',.8)};

function part(parent,type,m,s,p,r){const e=new pc.Entity();e.addComponent('render',{type});e.render.material=m;e.setLocalScale(...s);e.setLocalPosition(...p);if(r)e.setLocalEulerAngles(...r);parent.addChild(e);return e}
const node=(parent,p=[0,0,0])=>{const e=new pc.Entity();e.setLocalPosition(...p);parent.addChild(e);return e};

// الغرفة 10×8
const root=app.root;
part(root,'box',M.floor,[10,.2,8],[0,-.1,0]);
[[M.accent,[10,3,.2],[0,1.5,-4.1]],[M.wall,[10,3,.2],[0,1.5,4.1]],[M.wall,[.2,3,8],[-5.1,1.5,0]],[M.wall,[.2,3,8],[5.1,1.5,0]]].forEach(([m,s,p])=>part(root,'box',m,s,p).render.castShadows=false);
part(root,'box',M.sky,[.04,1.4,2],[-4.98,1.7,.3]);
[-.75,.3,1.35].forEach(z=>part(root,'box',M.sheet,[.08,1.5,.07],[-4.95,1.7,z]));
[1,2.4].forEach(y=>part(root,'box',M.sheet,[.14,.08,2.2],[-4.95,y,.3]));
part(root,'box',M.rug,[3.6,.02,2.6],[.3,.01,.5]);
part(root,'box',M.wood,[1.3,.9,.05],[3,1.8,-3.97]);part(root,'box',M.shirt,[1.1,.7,.06],[3,1.8,-3.96]);

// الأثاث (يُستخدم أيضاً للتنكّر)
const build={
 chair(g){part(g,'box',M.wood,[.6,.08,.6],[0,.5,0]);part(g,'box',M.blanket,[.52,.08,.52],[0,.57,0]);part(g,'box',M.wood,[.6,.6,.07],[0,.93,-.27]);[-1,1].forEach(x=>[-1,1].forEach(z=>part(g,'cylinder',M.wood,[.07,.5,.07],[x*.25,.25,z*.25])))},
 table(g){part(g,'cylinder',M.wood,[1.1,.07,1.1],[0,.7,0]);part(g,'cylinder',M.metal,[.1,.66,.1],[0,.35,0]);part(g,'cylinder',M.metal,[.6,.04,.6],[0,.02,0])},
 wardrobe(g){part(g,'box',M.wood,[1.4,2.2,.6],[0,1.15,0]);[-.34,.34].forEach(x=>part(g,'box',M.wood,[.64,2.02,.04],[x,1.15,.31]));[-.07,.07].forEach(x=>part(g,'box',M.metal,[.04,.3,.05],[x,1.15,.35]))},
 lamp(g){part(g,'cylinder',M.metal,[.4,.05,.4],[0,.025,0]);part(g,'cylinder',M.metal,[.05,1.4,.05],[0,.72,0]);part(g,'cone',M.shade,[.6,.4,.6],[0,1.55,0])}
};
const names={chair:'كرسي',table:'طاولة',wardrobe:'خزانة',lamp:'لمبة'};
const solids=[],items=[];
const solid=(x,z,w,d)=>solids.push({x,z,w:w/2,d:d/2});
function place(type,x,z,ry,w,d){const g=node(root,[x,0,z]);g.setLocalEulerAngles(0,ry,0);build[type](g);solid(x,z,w,d);items.push({type,x,z})}
place('chair',1.4,.4,-90,.6,.6);place('chair',-2.6,2.6,150,.6,.6);place('table',.3,.5,0,1.1,1.1);
place('wardrobe',4.6,-1.5,-90,.6,1.4);place('lamp',-4.3,-3.3,0,.4,.4);place('lamp',4.3,2.9,0,.4,.4);
// السرير والطاولة الجانبية
part(root,'box',M.wood,[2.2,.35,2.6],[-1.6,.2,-2.6]);part(root,'box',M.sheet,[2.1,.28,2.5],[-1.6,.5,-2.6]);
part(root,'box',M.blanket,[2.16,.1,1.6],[-1.6,.66,-2.14]);part(root,'box',M.wood,[2.3,1.2,.14],[-1.6,.7,-3.93]);
[-2.1,-1.1].forEach(x=>part(root,'sphere',M.sheet,[.85,.25,.5],[x,.72,-3.45]));
solid(-1.6,-2.6,2.2,2.6);
part(root,'box',M.wood,[.6,.55,.5],[0,.28,-3.7]);part(root,'cone',M.shade,[.3,.25,.3],[0,.8,-3.7]);solid(0,-3.7,.6,.5);

// الإضاءة
const sun=new pc.Entity();sun.addComponent('light',{type:'directional',color:new pc.Color(1,.93,.82),intensity:1,castShadows:true,shadowResolution:2048,shadowDistance:18,shadowBias:.2,normalOffsetBias:.05,shadowType:pc.SHADOW_PCF3});sun.setEulerAngles(48,-55,0);root.addChild(sun);
[[0,.95,-3.7],[-4.3,1.4,-3.3],[4.3,1.4,2.9]].forEach(p=>{const l=new pc.Entity();l.addComponent('light',{type:'omni',color:new pc.Color(1,.68,.36),intensity:.55,range:4.5});l.setPosition(...p);root.addChild(l)});

// الشخصية
function makeHuman(player){const human=node(player),limbs=[];
part(human,'capsule',M.shirt,[.42,.36,.28],[0,1.08,0]);part(human,'box',M.pants,[.34,.18,.23],[0,.79,0]);
part(human,'cylinder',M.skin,[.11,.1,.11],[0,1.45,0]);part(human,'sphere',M.skin,[.3,.34,.3],[0,1.62,0]);
part(human,'sphere',M.hair,[.33,.24,.33],[0,1.72,-.025]);part(human,'sphere',M.skin,[.05,.06,.06],[0,1.61,.15]);
[-.06,.06].forEach(x=>part(human,'sphere',M.eye,[.035,.04,.02],[x,1.65,.14]));
[-1,1].forEach(s=>{
 const leg=node(human,[s*.1,.8,0]);part(leg,'capsule',M.pants,[.17,.39,.17],[0,-.37,0]);part(leg,'box',M.shoe,[.17,.1,.29],[0,-.75,.05]);limbs.push([leg,s]);
 const arm=node(human,[s*.27,1.32,0]);part(arm,'capsule',M.shirt,[.12,.17,.12],[0,-.13,0]);part(arm,'capsule',M.skin,[.09,.17,.09],[0,-.4,0]);part(arm,'sphere',M.skin,[.1,.12,.08],[0,-.6,0]);limbs.push([arm,-s]);
});
return{human,limbs}}
const player=node(root,[1.5,0,2.2]),{human,limbs}=makeHuman(player);

const camera=new pc.Entity();camera.addComponent('camera',{clearColor:new pc.Color(.09,.11,.18),fov:65,nearClip:.1});root.addChild(camera);

// الصوت
let ac;
function tone(f,end,dur,vol,type='sine'){if(!ac)return;const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g).connect(ac.destination);o.start();o.stop(t+dur)}
addEventListener('pointerdown',()=>{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume()});

// التحكم
let heading=0,jx=0,jy=0,joyId=null,lookId=null,lx=0,ly=0,yaw=0,pitch=.42,walk=0,step=0,disguise=null,dtype=null,round=0,phase='wait',wasOut=false,moving=0;
const joy=$('joy'),knob=$('knob'),canvas=$('c');
function moveJoy(e){const r=joy.getBoundingClientRect();let x=(e.clientX-r.left-r.width/2)/45,y=(e.clientY-r.top-r.height/2)/45;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}jx=x;jy=y;knob.style.transform=`translate(${x*40}px,${y*40}px)`}
const endJoy=e=>{if(e.pointerId===joyId){joyId=null;jx=jy=0;knob.style.transform=''}};
joy.onpointerdown=e=>{joyId=e.pointerId;joy.setPointerCapture(joyId);moveJoy(e)};
joy.onpointermove=e=>{if(e.pointerId===joyId)moveJoy(e)};
joy.onpointerup=joy.onpointercancel=joy.onlostpointercapture=endJoy;
canvas.onpointerdown=e=>{if(lookId===null){lookId=e.pointerId;lx=e.clientX;ly=e.clientY;canvas.setPointerCapture(lookId)}};
canvas.onpointermove=e=>{if(e.pointerId!==lookId)return;yaw-=(e.clientX-lx)*.007;pitch=pc.math.clamp(pitch+(e.clientY-ly)*.004,.1,1.1);lx=e.clientX;ly=e.clientY};
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(e.pointerId===lookId)lookId=null};
const say=t=>$('msg').textContent=t;
function reveal(){if(disguise)disguise.destroy();disguise=dtype=null;human.enabled=true}
$('btn').onpointerdown=()=>{
 const p=player.getPosition(),R=Net.R,mine=R.players[Net.me];
 if(mine&&mine.out)return;
 if(R.seeker===Net.me&&R.phase==='seek'){Net.tag();tone(300,120,.15,.2,'square');return}
 if(R.seeker===Net.me&&R.phase==='hide')return;
 if(disguise){reveal();say('عدت إلى شخصيتك');tone(700,250,.25,.2);return}
 const near=items.map(i=>({...i,d:Math.hypot(i.x-p.x,i.z-p.z)})).sort((a,b)=>a.d-b.d)[0];
 if(near.d>2){say('اقترب من قطعة أثاث ثم اضغط تحوّل');return}
 disguise=node(player);build[near.type](disguise);dtype=near.type;human.enabled=false;say('أنت الآن '+names[near.type]);tone(250,900,.3,.2,'triangle');
};

// اللاعبون الآخرون
const others={};
function drawOthers(dt){
 const R=Net.R;
 for(const id in R.players){if(id===Net.me)continue;const s=R.players[id];
  let o=others[id];if(!o){const n=node(root,[s.x,0,s.z]);o=others[id]={n,...makeHuman(n),d:null,g:null,w:0}}
  if(o.d!==s.d){if(o.g)o.g.destroy();o.g=null;o.d=s.d;if(build[s.d]){o.g=node(o.n);build[s.d](o.g)}}
  o.n.enabled=!s.out;o.human.enabled=!o.g;
  const q=o.n.getPosition(),k=Math.min(1,dt*12);o.n.setPosition(pc.math.lerp(q.x,s.x,k),0,pc.math.lerp(q.z,s.z,k));o.n.setEulerAngles(0,s.ry,0);
  o.w+=dt*9;const a=s.m?Math.sin(o.w)*32:0;o.limbs.forEach(([e,j])=>e.setLocalEulerAngles(a*j,0,0));
 }
 for(const id in others)if(!R.players[id]){others[id].n.destroy();delete others[id]}
}

// الباحث الآلي
function runBot(dt){
 const R=Net.R,b=R.players.bot,me=R.players.host,B=Net.bot;if(!B||!b)return;b.m=0;
 if(R.phase!=='seek'){b.x=3;b.z=2.6;return}
 const dist=Math.hypot(me.x-b.x,me.z-b.z),seen=!me.out&&(!me.d||me.m)&&dist<3.5;
 const it=items[B.goal%items.length],gx=seen?me.x:it.x*.75,gz=seen?me.z:it.z*.75;
 const dx=gx-b.x,dz=gz-b.z,l=Math.hypot(dx,dz)||1,v=1.8*dt,ox=b.x,oz=b.z;
 if(free(b.x+dx/l*v,b.z))b.x+=dx/l*v;if(free(b.x,b.z+dz/l*v))b.z+=dz/l*v;
 b.ry=Math.atan2(dx,dz)*180/Math.PI;b.m=1;
 B.stuck=Math.hypot(b.x-ox,b.z-oz)<v*.4?B.stuck+dt:0;
 if(l<.9||B.stuck>.7){B.goal+=1+Math.floor(Math.random()*3);B.stuck=0}
 B.look-=dt;
 if(dist<1.2&&(seen||B.look<=0)){B.look=4;if(seen||Math.random()<.2)Logic.tag(R,'bot')}
}

// حالة الجولة على الشاشة
function hud(){
 const R=Net.R,mine=R.players[Net.me]||{},seeker=R.seeker===Net.me;
 if(R.round!==round){round=R.round;reveal();player.setPosition(seeker?3:1.5,0,seeker?2.6:2.2);say(seeker?'أنت الباحث':'اختبئ!')}
 if(R.phase!==phase){phase=R.phase;tone(440,880,.4,.2);if(phase==='end')say((R.winner==='seeker')===seeker?'فزت بالجولة':'خسرت الجولة')}
 if(mine.out&&!wasOut){reveal();say('انكشفت! انتظر الجولة القادمة');tone(400,80,.5,.3,'sawtooth')}
 wasOut=!!mine.out;human.enabled=!disguise&&!mine.out;
 const label={wait:'تجوّل وتدرّب',hide:'وقت الاختباء',seek:'وقت البحث',end:'انتهت الجولة'}[R.phase];
 $('timer').textContent=(Net.code?'غرفة '+Net.code+' · ':'')+label+(R.t>0?' '+Math.ceil(R.t):'')+(Net.online?' · اللاعبون '+Object.keys(R.players).length:'');
 $('btn').textContent=seeker&&R.phase==='seek'?'أمسك':disguise?'رجوع':'تحوّل';
 $('blind').hidden=!(seeker&&R.phase==='hide');
 $('start').hidden=!(Net.host&&(R.phase==='wait'||R.phase==='end'));
}
let playing=false;
function enter(){playing=true;$('menu').hidden=true}
$('solo').onclick=()=>{Net.solo();enter();Net.start()};
$('create').onclick=()=>{Net.create(say);enter()};
$('join').onclick=()=>{const c=$('code').value.trim();if(!/^\d{4}$/.test(c))return say('اكتب رمزاً من 4 أرقام');Net.join(c,say);enter()};
$('start').onclick=()=>{if(!Net.start())say('انتظر انضمام صديق واحد على الأقل')};

const free=(x,z)=>Math.abs(x)<4.7&&Math.abs(z)<3.7&&!solids.some(s=>Math.abs(x-s.x)<s.w+.25&&Math.abs(z-s.z)<s.d+.25);

app.on('update',dt=>{
 dt=Math.min(dt,.05);
 const s=Math.sin(yaw),c=Math.cos(yaw),mx=c*jx+s*jy,mz=-s*jx+c*jy,len=Math.hypot(mx,mz);
 const p=player.getPosition().clone(),mine=Net.R.players[Net.me]||{},locked=!playing||mine.out||(Net.R.phase==='hide'&&Net.R.seeker===Net.me);
 moving=0;
 if(len>.08&&!locked){
  moving=1;
  const v=(disguise?1.4:2.8)*dt;
  if(free(p.x+mx*v,p.z))p.x+=mx*v;
  if(free(p.x,p.z+mz*v))p.z+=mz*v;
  player.setPosition(p);
  heading=Math.atan2(mx,mz)*180/Math.PI;player.setEulerAngles(0,heading,0);
  walk+=dt*9*len;step+=dt*len;
  if(step>.36&&!disguise){step=0;tone(110,55,.09,.12)}
 }
 const swing=moving?Math.sin(walk)*32*Math.min(len,1):0;
 limbs.forEach(([e,k])=>e.setLocalEulerAngles(swing*k,0,0));
 const d=3.4,h=Math.cos(pitch)*d;
 camera.setPosition(pc.math.clamp(p.x+s*h,-4.85,4.85),1.2+Math.sin(pitch)*d,pc.math.clamp(p.z+c*h,-3.85,3.85));
 camera.lookAt(p.x,1.1,p.z);
});
app.on('update',dt=>{
 if(!playing)return;const q=player.getPosition();
 runBot(Math.min(dt,.05));Net.sync(dt,{x:q.x,z:q.z,ry:heading,d:dtype,m:moving});
 drawOthers(dt);hud();
});
app.start();
say('حرّك بالعصا، واسحب الشاشة لتدوير الكاميرا');
