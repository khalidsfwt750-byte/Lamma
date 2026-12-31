// اللعب الفردي والغرف الخاصة (PeerJS). المضيف هو من يدير الجولة.
const Net={R:Logic.create(),me:'host',host:true,online:false,code:'',conns:[],conn:null,peer:null,timer:0,bot:null,
 solo(){Logic.add(this.R,'host');Logic.add(this.R,'bot');this.bot={goal:0,stuck:0,look:0}},
 create(say){
  this.online=true;this.code=String(Math.floor(1000+Math.random()*9000));Logic.add(this.R,'host');
  this.peer=new Peer('lamma-game-'+this.code);
  this.peer.on('open',()=>say('رمز الغرفة: '+this.code));
  this.peer.on('error',e=>say('تعذّر إنشاء الغرفة ('+e.type+')'));
  this.peer.on('connection',c=>{
   c.on('open',()=>{if(this.conns.length>=5)return c.close();this.conns.push(c);Logic.add(this.R,c.peer)});
   c.on('data',m=>{const p=this.R.players[c.peer];if(!p)return;if(m.t==='tag')Logic.tag(this.R,c.peer);else Object.assign(p,{x:+m.x,z:+m.z,ry:+m.ry,d:m.d,m:m.m})});
   c.on('close',()=>{this.conns=this.conns.filter(x=>x!==c);delete this.R.players[c.peer]});
  });
 },
 join(code,say){
  this.online=true;this.host=false;this.code=code;this.peer=new Peer();
  this.peer.on('error',e=>say('تعذّر الانضمام ('+e.type+')'));
  this.peer.on('open',id=>{this.me=id;this.conn=this.peer.connect('lamma-game-'+code);
   this.conn.on('data',m=>this.R=m);this.conn.on('close',()=>say('انقطع الاتصال بالغرفة'))});
 },
 start(){const ids=Object.keys(this.R.players);if(ids.length<2)return false;Logic.start(this.R,this.bot?'bot':ids[this.R.round%ids.length]);return true},
 tag(){if(this.host)Logic.tag(this.R,this.me);else this.conn.send({t:'tag'})},
 sync(dt,state){
  const p=this.R.players[this.me];if(p)Object.assign(p,state);
  if(this.host)Logic.tick(this.R,dt);
  this.timer+=dt;if(this.timer<.066)return;this.timer=0;
  if(this.host)this.conns.forEach(c=>c.send(this.R));else if(this.conn&&this.conn.open)this.conn.send(state);
 }
};
