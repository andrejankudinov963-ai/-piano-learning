const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
const ctx=vm.createContext({});
ctx.window=ctx;
for(const file of ['repertoire.js','album.js',...process.argv.slice(2),'studio.js']){
  vm.runInContext(fs.readFileSync(file,'utf8'),ctx,{filename:file});
}
assert(ctx.studies.length>=19);
for(const piece of ctx.studies){
  const whole=piece.study.at(-1);
  for(const s of piece.study)assert(s[3].every(t=>Number.isInteger(4*t)),piece.title);
  assert.match(whole[0],/^Целиком/);
  const measures=new Set(whole[4]);
  for(const stage of piece.study){
    assert(stage[4].every(n=>measures.has(n)));
    for(const hand of ['both','left','right']){
      const events=ctx.coachEvents(stage,hand,true);
      if(hand==='both')assert.equal(stage[2].length,events.length);
      events.forEach(({beat,notes},i)=>{
        assert(beat>=0 && beat<stage[6] && (!i||beat>events[i-1].beat));
        for(const n of notes){
          assert(Number.isInteger(n.m)&&n.m>=21&&n.m<=108&&n.length>0);
          if(hand!=='both')assert.equal(n.left,hand==='left');
        }
      });
    }
  }
  console.log(piece.title,measures.size,'measures',whole[6],'beats');
}
assert.equal(new Set(ctx.studies.map(a=>a.id)).size,ctx.studies.length);
for(const piece of ctx.studies){
  const stage=piece.study.at(-1),ns=new Set(stage[4]);
  assert.equal(ns.size,Math.max(...ns),piece.title);
  assert(stage[3].at(-1)<stage[6]);
  for(const hand of ['left','right'])assert(ctx.coachEvents(stage,hand,true).length,piece.title);
}
