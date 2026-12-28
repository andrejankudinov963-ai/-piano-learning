const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
const ctx=vm.createContext({});
ctx.window=ctx;
for(const file of ['repertoire.js',...process.argv.slice(2),'studio.js']){
  vm.runInContext(fs.readFileSync(file,'utf8'),ctx,{filename:file});
}
assert(ctx.studies.length>=4);
for(const piece of ctx.studies){
  const whole=piece.study.at(-1);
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
