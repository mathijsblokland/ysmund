const test=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {pathToFileURL}=require('node:url')
const root=new URL('../',pathToFileURL(__filename))
const read=path=>readFileSync(new URL(path,root),'utf8')
const seedList=()=>Object.keys(JSON.parse(read('marketing/rights.json'))).map(id=>({id,version:'approved'}))
const planner=require('../marketing/planner.js')
const settings={weekly:4,stories:true,gap:30,carousel:true,topics:Object.keys(planner.topics)}

test('knowledge: public facts are traceable to reviewed game literals and valid relationships',async()=>{
  const {knowledgeBank,factsFor}=await import('../marketing/knowledge.mjs')
  const bank=knowledgeBank(seedList(),read)
  assert.ok(bank.facts.length>=27)
  assert.equal(bank.skipped.length,0)
  assert.equal(new Set(bank.facts.map(f=>f.id)).size,bank.facts.length)
  const entities=new Set(bank.entities.map(e=>e.id))
  assert.ok(bank.facts.every(f=>entities.has(f.relation[0])&&entities.has(f.relation[2])&&f.source.path.startsWith('data/')&&f.source.digest.length===64))
  assert.ok(factsFor(bank,'scene_harbour').some(f=>f.relation[0]==='rurik'))
  assert.ok(factsFor(bank,'cart_handcart').some(f=>f.statement.includes('six crates')))
  assert.ok(factsFor(bank,'race_rimeborn').some(f=>f.relation[2]==='hvitmark'))
  assert.doesNotMatch(JSON.stringify(bank),/Sparkstone|flag\.quay_entry|black shell|scene_beacon_dark|success:|failure:/i)
})

test('knowledge: changed/missing literals, changed rights and hidden outcomes fail closed',async()=>{
  const {knowledgeBank}=await import('../marketing/knowledge.mjs')
  const seeds=seedList().map(p=>p.id==='cart_handcart'?{...p,reason:'Spoiler'}:p)
  const bank=knowledgeBank(seeds,path=>{
    const source=read(path)
    if(path.endsWith('ysmund-arrival.js'))return source.replace('Tonight it flickers, weak as a candle in a draught.','Tonight it flickers, weak as a candle in a draught. It has failed.')
    if(path.endsWith('rules.js'))throw Error('missing')
    return source+'\nthrow Error("Must never execute");'
  })
  assert.ok(bank.skipped.some(f=>f.id==='beacon-protection'))
  assert.ok(bank.skipped.some(f=>f.id==='handcart-capacity'))
  assert.ok(bank.skipped.some(f=>f.id==='fighter-sword'))
  assert.ok(!bank.facts.some(f=>f.id==='beacon-flickers'||f.id==='handcart-capacity'||f.id==='fighter-sword'))
  assert.ok(bank.facts.some(f=>f.id==='rurik-net'))
})

test('campaign: only eligible seed assets receive relevant facts and source versions',async()=>{
  const {campaign}=await import('../marketing/campaign.mjs')
  const plan=campaign(root)
  const seeds=[...plan.posts,...plan.reserve]
  assert.ok(seeds.filter(p=>p.facts?.length).length>=19)
  assert.ok(seeds.filter(p=>p.version).every(p=>p.knowledgeVersion?.length===64&&p.facts.every(f=>f.assetIds.includes(p.id))))
  const altered=campaign(root,path=>path==='data/caravan.js'?read(path).replace('handcart: { cap: 6','handcart: { cap: 7'):readFileSync(new URL(path,root),path.endsWith('.webp')?null:'utf8'))
  const old=seeds.find(p=>p.id==='cart_handcart'),next=altered.posts.find(p=>p.id==='cart_handcart')
  assert.notEqual(old.knowledgeVersion,next.knowledgeVersion)
  assert.notEqual(old.version,next.version)
  assert.ok(!next.facts.some(f=>f.id==='handcart-capacity'))
})

test('narrative: three deterministic arcs, ordered phases, cooldowns and approved assets',async()=>{
  const {campaign}=await import('../marketing/campaign.mjs')
  const {posts,reserve}=campaign(root)
  const seeds=[...posts,...reserve]
  for(const arc of ['journey','peoples','road']){
    const config={...settings,arc}
    const plans=planner.generate(seeds,config,'2027-01-02',[],3)
    assert.deepEqual(plans,planner.generate(seeds,config,'2027-01-02',[],3))
    assert.equal(plans[0].posts.length,17)
    assert.equal(new Set(plans[0].posts.map(p=>p.arc.beat)).size,4)
    assert.equal(new Set(plans[0].posts.map(p=>planner.captionKey(p.caption))).size,plans[0].posts.length)
    assert.ok(plans[0].posts[0].arc.matched)
    const last=new Map()
    for(const [month,plan] of plans.entries()){
      assert.equal(plan.posts.length+plan.gaps.length,plan.target)
      for(const post of plan.posts){
        const source=seeds.find(s=>s.id===post.id)
        assert.ok(source.version&&!source.reason)
        if(post.agent?.mode==='local-facts')assert.ok(source.facts.some(f=>post.caption.startsWith(f.statement)))
        if(source.layout?.event)assert.ok(post.caption.includes(source.caption))
        for(const id of [post.id,...post.slides]){
          const day=month*30+post.day
          assert.ok(Math.abs(day-(last.get(id)??-Infinity))>=30)
          last.set(id,day)
        }
      }
    }
  }
  const blocked=seeds.map(s=>({...s,reason:'Blocked'}))
  const [none]=planner.generate(blocked,{...settings,arc:'journey'},'2027-01-02')
  assert.equal(none.posts.length,0)
  assert.equal(none.gaps.length,17)
})

test('narrative: transparent fallback when only a different category is available',async()=>{
  const seed={id:'event_demo',title:'Demo',caption:'Choose.',version:'1',layout:{event:{}}}
  const [plan]=planner.generate([seed],{...settings,arc:'journey',topics:['event']},'2027-01-02')
  assert.equal(plan.posts.length,1)
  assert.equal(plan.posts[0].arc.matched,false)
  assert.match(plan.posts[0].why[0],/uitwijkpost/)
  assert.ok(planner.review({...plan.posts[0],evidenceChanged:true},[],[],0,30).some(w=>w.includes('Kennisbron gewijzigd')))
})

const sample={id:'scene_harbour',title:'Harbour',caption:'The harbour is cold.',version:'v',facts:[{id:'one',statement:'Fishing boats lie frozen into the harbour.',private:'DO NOT SEND'},{id:'two',statement:'Rurik mends a net.'}]}
test('content agent: local model selects approved facts, gives exact text and reports tokens',async()=>{
  const {compose}=await import('../marketing/suggest.mjs')
  const result=await compose('test',sample,async(url,options)=>{
    assert.equal(url,'http://127.0.0.1:11434/api/generate')
    assert.equal(options.redirect,'error')
    const body=JSON.parse(options.body)
    assert.equal(body.format,'json')
    assert.doesNotMatch(body.prompt,/DO NOT SEND/)
    assert.match(body.prompt,/Fishing boats/)
    return Response.json({response:JSON.stringify({facts:['two','one'],question:0}),prompt_eval_count:140,eval_count:24})
  })
  assert.equal(result.caption,'Rurik mends a net. Fishing boats lie frozen into the harbour.\n\nWhat would draw you here?')
  assert.equal(result.agent.mode,'grounded')
  assert.deepEqual(result.agent.factIds,['two','one'])
  assert.deepEqual(result.agent.usage,{input:140,output:24})
})

test('content agent: rejects invented IDs, prose, invalid questions and injected extra fields',async()=>{
  const {compose}=await import('../marketing/suggest.mjs')
  for(const response of ['Out now!',JSON.stringify({facts:['invented'],question:0}),JSON.stringify({facts:['one','one'],question:1}),JSON.stringify({facts:['one'],question:9}),JSON.stringify({facts:['one'],question:1,caption:'Available now!'})]){
    const result=await compose('test',sample,async()=>Response.json({response}))
    assert.equal(result.caption,sample.caption)
    assert.equal(result.agent.mode,'source')
    assert.equal(result.agent.attempted,true)
  }
})

test('content agent: never calls model for blocked assets, events or missing facts; offline falls back',async()=>{
  const {compose}=await import('../marketing/suggest.mjs')
  for(const seed of [{...sample,reason:'Spoiler'},{...sample,layout:{event:{}}},{...sample,facts:[]},{...sample,version:undefined}]){
    const result=await compose('test',seed,()=>assert.fail('unexpected request'))
    assert.equal(result.agent.attempted,false)
    assert.equal(result.caption,seed.caption)
  }
  const offline=await compose('test',sample,async()=>{throw Error('offline')})
  assert.equal(offline.caption,sample.caption)
  assert.equal(offline.agent.attempted,true)
  assert.equal(offline.agent.usage,null)
})

test('dashboard: search, narrative settings, cost telemetry, forecast and stale evidence review',async()=>{
  const {campaign}=await import('../marketing/campaign.mjs')
  const {compose}=await import('../marketing/suggest.mjs')
  const {JSDOM}=require('jsdom')
  const plan=campaign(root)
  plan.localAI=true
  const all=[...plan.posts,...plan.reserve]
  const {window}=new JSDOM(read('marketing/index.html'),{url:'http://127.0.0.1:4178',runScripts:'outside-only'})
  window.ysmundPlanner=planner
  let calls=0
  const selectedFacts=new Set()
  window.fetch=async(path,options)=>{
    if(path==='/plan')return {json:async()=>plan}
    assert.equal(path,'/suggest')
    const seed=all.find(p=>p.id===options.headers['X-Asset'])
    calls++
    const fact=seed.facts.find(f=>!selectedFacts.has(f.id))||seed.facts[0]
    selectedFacts.add(fact.id)
    const result=await compose('test',seed,async()=>Response.json({response:JSON.stringify({facts:[fact.id],question:0}),prompt_eval_count:100,eval_count:20}))
    return {ok:true,json:async()=>result}
  }
  const q=s=>window.document.querySelector(s)
  q('dialog').showModal=q('dialog').close=()=>{}
  const load=()=>window.eval('(async()=>{'+q('script').textContent+'})()')
  try{
    await load()
    q('#knowledgeQuery').value='Rurik';q('#knowledgeQuery').oninput()
    assert.match(q('#knowledgeList').textContent,/Rurik/)
    assert.equal(window.document.querySelectorAll('.knowledgeFact').length,1)
    q('#arc').value='journey';q('#arc').dispatchEvent(new window.Event('change',{bubbles:true}))
    q('#limit').value='3';q('#limit').dispatchEvent(new window.Event('change',{bubbles:true}))
    await q('#forecast').onclick()
    assert.equal(calls,0)
    assert.match(q('#feedback').textContent,/The Crossing/)
    await q('#generate').onclick()
    assert.equal(calls,3)
    assert.match(q('#agentLog').textContent,/3 aanvragen in dit plan · 3 composities/)
    assert.match(q('#agentLog').textContent,/300 in \/ 60 uit/)
    const batch=JSON.parse(window.localStorage.getItem(q('#projects').value))
    const generated=batch.find(p=>p.ai)
    const card='#post-'+generated.id
    q(card+' footer button').click()
    assert.equal(q('#bundle').disabled,false)
    const changed=all.find(p=>p.id===generated.id)
    changed.knowledgeVersion='changed';changed.version='changed'
    await load()
    assert.equal(q('#arc').value,'journey')
    assert.equal(q('#bundle').disabled,true)
    assert.equal(q(card+' footer button').disabled,true)
    assert.match(q(card+' details').textContent,/Kennisbron gewijzigd/)
    q(card+' section button').click()
    q('#draft').requestSubmit()
    assert.equal(q(card+' footer button').disabled,false)
    assert.equal(q('#bundle').disabled,true)
  }finally{window.close()}
})
