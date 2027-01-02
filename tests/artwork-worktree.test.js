const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {join, dirname} = require('node:path');
const {execFileSync} = require('node:child_process');

test('beelden keeps the playtest checkout intact during conversion, push and failure', t => {
  const temp = fs.mkdtempSync(join(require('node:os').tmpdir(), 'beelden test '));
  t.after(() => fs.rmSync(temp, {recursive:true, force:true}));
  const cwd = join(temp, 'player');
  const remote = join(temp, 'origin.git');
  const file = (name, data) => {
    const path = join(cwd,name);
    fs.mkdirSync(dirname(path), {recursive:true});
    fs.writeFileSync(path,data);
  };
  file('artwork/beelden-naar-pr.mjs',fs.readFileSync(join(__dirname,'../artwork/beelden-naar-pr.mjs')));
  const env = {...process.env,PLAYER:cwd,PATH:join(cwd,'bin')+require('node:path').delimiter+process.env.PATH};
  for(const key of ['GIT_DIR','GIT_WORK_TREE','GIT_INDEX_FILE','GIT_PREFIX']) delete env[key];
  const run = (cmd,...args)=>execFileSync(cmd,args,{cwd,env,encoding:'utf8',stdio:'pipe'}).trim();
  const git = (...args)=>run('git',...args);
  git('init','-b','develop');
  git('config','user.name','Test');
  git('config','user.email','test@example.invalid');
  git('config','commit.gpgsign','false');
  git('init','--bare',remote);
  git('remote','add','origin',remote);
  file('data/images.js','window.IMAGES = {\n};\n');
  file('js/game.js','// develop');
  file('artwork/promptboek.html','book');
  file('artwork/sources.mjs',`
    import {writeFileSync} from 'node:fs';
    export const isEvent=()=>false, isFull=()=>false;
    export const loadSources=()=>({rows:[{f:'test.png',ratio:'1:1',kind:'Test',nr:1,rev:[]}],
      save(){writeFileSync(new URL('./list',import.meta.url),'updated');return ['artwork/list']}});
  `);
  file('artwork/sync.mjs',`
    import {execFileSync} from 'node:child_process';
    if(execFileSync('git',['branch','--show-current'],{cwd:process.env.PLAYER,encoding:'utf8'}).trim()!=='playtest')throw Error('branch switched');
    if(process.env.FAIL_SYNC)throw Error('sync failure');
  `);
  git('add','.');
  git('commit','-m','base');
  git('push','origin','develop');
  git('switch','-c','playtest');
  file('js/game.js','// playtest');
  file('artwork/sources.mjs','throw Error("wrong checkout")');
  git('add','js/game.js');
  const head=git('rev-parse','HEAD'),index=git('write-tree');
  file('node_modules/sharp/index.js',`module.exports=()=>({
    metadata:()=>({width:1,height:1}),webp(){return this},png(){return this},toBuffer:()=>Buffer.from('test')
  })`);
  file('bin/gh','#!/bin/sh\nexit 1\n');
  fs.chmodSync(join(cwd,'bin/gh'),0o755);
  const png='artwork/inbox/test.png';
  file(png,'original');
  const convert=()=>run(process.execPath,'artwork/beelden-naar-pr.mjs');
  env.FAIL_SYNC='1';
  assert.throws(convert,/sync failure/);
  assert.ok(fs.existsSync(join(cwd,png)));
  assert.equal(git('branch','--list','art/*'),'');
  delete env.FAIL_SYNC;
  convert();
  const ref=git('for-each-ref','--format=%(refname)','refs/remotes/origin/art/');
  assert.equal(git('show',ref+':artwork/list'),'updated');
  assert.match(git('show',ref+':data/images.js'),/images\/test.webp/);
  assert.ok(fs.existsSync(join(cwd,'artwork/inbox/verwerkt/test.png')));
  assert.equal(git('branch','--show-current'),'playtest');
  assert.equal(git('rev-parse','HEAD'),head);
  assert.equal(git('write-tree'),index);
  assert.equal(git('diff','--name-only'),'artwork/sources.mjs');
  assert.equal(git('worktree','list','--porcelain').match(/^worktree /gm).length,1);
});
