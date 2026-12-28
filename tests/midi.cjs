const assert=require('node:assert/strict'),fs=require('fs')
eval(fs.readFileSync('midi.js','utf8')+`
const bytes=Uint8Array.from([77,84,104,100,0,0,0,6,0,0,0,1,0,96,77,84,114,107,0,0,0,21,0,255,81,3,7,161,32,0,144,60,90,0,64,92,96,67,90,0,255,47,0]);
const m=readStudyMidi(bytes.buffer);
assert.equal(m.tempo,120);
assert.match(m.stages.at(-1)[0],/^Целиком/);assert.deepEqual(m.stages.at(-1)[3],[0,1]);
assert.deepEqual(m.stages[0][2],[[60,64],[67]]);
assert.deepEqual(m.stages[0][3],[0,1]);
assert.throws(()=>readStudyMidi(bytes.slice(0,-1).buffer));
console.log('MIDI chord, running status, timing, truncation OK')
`)
