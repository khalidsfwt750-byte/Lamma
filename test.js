const L=require('./logic'),a=require('assert');
let R=L.create();L.add(R,'s');L.add(R,'h');L.start(R,'s');
a(!L.tag(R,'s'));L.tick(R,21);a.equal(R.phase,'seek');
R.players.h.x=4;a(!L.tag(R,'s'));a(!L.tag(R,'s'));L.tick(R,2);R.players.h.x=R.players.s.x;a(L.tag(R,'s'));L.tick(R,.1);a.equal(R.winner,'seeker');
L.start(R,'s');L.tick(R,21);L.tick(R,91);a.equal(R.winner,'hiders');
console.log('OK');
