const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

// Exercise the actual scheduler and IPC, replacing the game only in a private directory.
function fixture(t) {
  const root = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'apf-retry-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const dir = path.join(root, 'apf');
  fs.mkdirSync(dir);
  const write = (file, source) => fs.writeFileSync(path.join(dir, file), source);
  for (const name of ['performance.js', 'nightly.js'])
    fs.copyFileSync(path.join(__dirname, 'apf', name), path.join(dir, name));
  write('../aiplay.js', 'exports.base = __dirname');
  write('metrics.js', 'module.exports = {build:"b", policy:"p"}');
  write('player.js', 'exports.profiles = {merchant:{}}');
  write('understanding.js', 'exports.preflight = () => ({ checks:{}, warnings:[] })');
  write('finish.js', 'exports.finish = async () => {}');
  write('reproduce.js', 'exports.reproduce = async () => [{verified:true, farms:1, matched:1}]');
  write('../game.js', 'exports.game = () => ({w:{CHAPTERS:{}, CRAFT:{recipes:{}}, RULES:{}, WORLD:{places:{}}, close(){}}})');
  write('night-worker.js', `
    const fs = require('node:fs');
    process.on('message', ({task, previous, stage, root}) => {
      const file = root + '/attempts';
      if (process.env.FAULT === 'eval' && task.id === 'merchant-0-9') process.exit(1);
      const fail = task.id === 'merchant-1-0';
      if (fail) {
        const first = !fs.existsSync(file);
        fs.appendFileSync(file, JSON.stringify([task.seed,previous,process.pid])+'\\n');
        if (process.env.FAULT === 'throw')
          return process.send({task:task.id,error:'bad profile',stack:'at readProfile'});
        if (process.env.FAULT === 'always' || (first && process.env.FAULT === 'once')) {
          fs.writeFileSync(stage+'/partial','incomplete');
          fs.writeSync(2,'synthetic crash');
          process.exit(1);
        }
      }
      const result = {steps:3, stop:'limiet', cpuMs:1, peakMB:1, trained:['train','evolve'].includes(task.mode)};
      fs.writeFileSync(stage+'/summary.json',JSON.stringify(result));
      process.send({task:task.id,result,rss:1});
    });
  `);
  return (fault, resume) => {
    const args = resume ? ['--resume', resume] :
      ['--rounds','2','--workers','1','--train','1','--generations','1','--pairs','1','--audit','--seed','63000'];
    const r = spawnSync(process.execPath, ['-e', "require('./apf/nightly').main(process.argv.slice(1)).catch(e=>{console.error(e);process.exitCode=1})", '--', ...args],
      {cwd:root,env:{...process.env,FAULT:fault},encoding:'utf8',timeout:30000});
    assert.equal(r.error,undefined,r.stderr);
    const id = fs.readdirSync(path.join(root,'nights'))[0];
    const night = path.join(root,'nights',id);
    const read = name => fs.readFileSync(path.join(night,name),'utf8');
    assert.ok(!fs.readdirSync(night).some(name=>name.startsWith('.partial-')));
    return {code:r.status,id,night,s:JSON.parse(read('status.json')),
      attempts:read('attempts').trim().split('\n').map(line=>JSON.parse(line))};
  };
}

test('round two retries on a new PID, preserving seed, profile and exactly one result', t => {
  const {code,night,s,attempts} = fixture(t)('once');
  assert.equal(code,0);
  assert.equal(s.completed,26);
  assert.equal(s.recovered,1);
  assert.equal(s.retries,1);
  assert.equal(s.incidents[0].stderr,'synthetic crash');
  assert.equal(s.incidents[0].code,1);
  assert.deepEqual(attempts.map(a=>a.slice(0,2)),Array(2).fill([73000,'merchant-0-8']));
  assert.notEqual(attempts[0][2], attempts[1][2]);
  assert.ok(!fs.existsSync(path.join(night,'merchant-1-0','partial')));
});
test('bounded retries, verification after failure, then resume without duplicate training', t => {
  const run = fixture(t);
  const {code,id,s,attempts} = run('always');
  assert.equal(code,1);
  assert.equal(attempts.length,3);
  assert.equal(s.completed,13);
  assert.equal(s.verification[0].verified,true);
  const resumed = run('none',id);
  assert.equal(resumed.code,0);
  assert.equal(resumed.s.completed,26);
  assert.equal(resumed.s.sessionCompleted,13);
  assert.equal(resumed.s.incidents.length,3);
});
test('worker exceptions retain stack and do not retry an invalid profile', t => {
  const {s,code} = fixture(t)('throw');
  assert.equal(code,1);
  assert.equal(s.retries,0);
  assert.equal(s.incidents[0].stack,'at readProfile');
});
test('failed evaluation stays absent while other evaluations and the next round proceed', t => {
  const {s,night,code} = fixture(t)('eval');
  assert.equal(code,1);
  assert.equal(s.completed,25);
  assert.equal(s.retries,2);
  assert.ok(!fs.existsSync(path.join(night,'merchant-0-9')));
  assert.ok(fs.existsSync(path.join(night,'merchant-1-12','summary.json')));
});
