// قواعد الجولة (بدون رسوم، لتسهيل الاختبار)
const Logic={
 HIDE:20,SEEK:90,
 create:()=>({phase:'wait',t:0,round:0,seeker:null,winner:null,cool:0,players:{}}),
 add(R,id){R.players[id]={x:1.5,z:2.2,ry:0,d:null,m:0,out:R.phase==='hide'||R.phase==='seek'}},
 start(R,seeker){Object.values(R.players).forEach(p=>{p.out=false;p.d=null;p.m=0});R.round++;R.seeker=seeker;R.phase='hide';R.t=this.HIDE;R.winner=null;R.cool=0},
 end(R,w){R.phase='end';R.winner=w;R.t=0},
 tick(R,dt){
  if(R.phase!=='hide'&&R.phase!=='seek')return;
  R.t-=dt;R.cool=Math.max(0,R.cool-dt);
  const left=Object.entries(R.players).filter(([id,p])=>id!==R.seeker&&!p.out).length;
  if(!R.players[R.seeker])return this.end(R,'hiders');
  if(!left)return this.end(R,'seeker');
  if(R.t<=0){if(R.phase==='hide'){R.phase='seek';R.t=this.SEEK}else this.end(R,'hiders')}
 },
 tag(R,id){
  if(R.phase!=='seek'||id!==R.seeker||R.cool>0)return false;
  R.cool=1.5;const s=R.players[id];
  const hit=Object.entries(R.players).find(([k,p])=>k!==id&&!p.out&&Math.hypot(p.x-s.x,p.z-s.z)<1.3);
  if(hit)hit[1].out=true;return!!hit;
 }
};
if(typeof module!=='undefined')module.exports=Logic;
