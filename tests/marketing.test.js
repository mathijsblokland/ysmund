const test = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { pathToFileURL } = require('node:url')
const root = new URL('../',pathToFileURL(__filename))

test('marketing: trial calendar has unique dates and never includes the finale', async () => {
  const {campaign} = await import('../marketing/campaign.mjs')
  const {posts} = campaign(root)
  assert.equal(new Set(posts.map(p=>p.day)).size,20)
  assert.equal(posts.at(-1).day,30)
  assert.ok(posts.every(p=>p.id!=='scene_beacon_dark'))
  for (const p of posts) assert.equal(Boolean(p.file),!p.reason)
})

test('marketing: pending revisions, absent files and changed scenes are blocked', async () => {
  const {campaign} = await import('../marketing/campaign.mjs')
  const read = path => {
    if (path.endsWith('ysmund-arrival.js')) return ''
    if (path.endsWith('herzieningen.md')) return '| 2026-12-30 | `intro_beacon` | Opnieuw | Test | — |'
    return readFileSync(new URL(path,root),path.endsWith('.webp') ? null : 'utf8')
  }
  const {posts} = campaign(root,read,path=>!path.includes('intro_frostsea'))
  for (const id of ['intro_beacon','intro_frostsea','scene_arrival']) {
    const post = posts.find(p=>p.id===id)
    assert.ok(post.reason)
    assert.equal(post.version,undefined)
    assert.equal(post.file,undefined)
  }
})

test('marketing: simulation respects review decisions and campaign dates', async () => {
  const {JSDOM} = require('jsdom')
  const {campaign} = await import('../marketing/campaign.mjs')
  const plan = campaign(root)
  const html = readFileSync(new URL('marketing/index.html',root),'utf8')
  const {window} = new JSDOM(html,{url:'http://127.0.0.1:4178',runScripts:'outside-only'})
  window.ysmundPlanner=require('../marketing/planner.js')
  window.fetch = async path => {
    assert.equal(path,'/plan')
    return {json:async()=>plan}
  }
  const doc = window.document
  const load = () => window.eval('(async()=>{'+doc.querySelector('script').textContent+'})()')
  await load()
  assert.equal(doc.querySelectorAll('article').length,20)
  doc.querySelector('footer button').click()
  doc.querySelectorAll('footer button')[4].click()
  await load()
  doc.querySelector('#run').click()
  assert.match(doc.querySelector('output').textContent,/1 ingepland · 0 verstuurd/)
  const start = doc.querySelector('#start')
  start.value = start.value==='2028-01-01' ? '2029-01-01' : '2028-01-01'
  start.onchange()
  doc.querySelector('#run').click()
  assert.match(doc.querySelector('output').textContent,/0 ingepland/)
  doc.querySelector('#browse').click()
  assert.equal(doc.querySelectorAll('#library article').length,plan.catalog.length)
  const query = doc.querySelector('#query')
  query.value = 'portrait_edda'
  query.dispatchEvent(new window.Event('input'))
  assert.equal(doc.querySelector('#library h2').textContent,'portrait_edda')
  doc.querySelector('#calendar').click()
  assert.equal(doc.querySelector('#planner').hidden,false)
  window.close()
})

test('marketing: additional lists, missing rights and spoilers', async () => {
  const {campaign} = await import('../marketing/campaign.mjs')
  const read = path => path==='marketing/rights.json'
    ? JSON.stringify({intro_beacon:{use:'public',spoiler:1}})
    : readFileSync(new URL(path,root),path.endsWith('.webp') ? null : 'utf8')
  const {catalog,posts} = campaign(root,read,()=>true)
  const edda = catalog.find(a=>a.id==='portrait_edda')
  assert.equal(edda.source,'nieuwe-beelden-b1.md')
  assert.equal(edda.reason,'Geen toestemming')
  assert.equal(posts[0].reason,'Spoilercontrole vereist')
  assert.ok(posts.every(p=>p.reason && !p.version))
})

test('marketing: saved revisions reset approval and retain the previous text', async () => {
  const {JSDOM} = require('jsdom')
  const {campaign} = await import('../marketing/campaign.mjs')
  const plan = campaign(root)
  const html = readFileSync(new URL('marketing/index.html',root),'utf8')
  const {window} = new JSDOM(html,{url:'http://127.0.0.1:4178',runScripts:'outside-only'})
  window.ysmundPlanner=require('../marketing/planner.js')
  window.fetch = async () => ({json:async()=>plan})
  const q = s=>window.document.querySelector(s)
  q('dialog').showModal = q('dialog').close = ()=>{}
  await window.eval('(async()=>{'+q('script').textContent+'})()')
  q('#new').click()
  q('#headline').value='Test voyage'
  q('#copy').value='First caption'
  q('#draft').requestSubmit()
  assert.equal(window.document.querySelectorAll('main article').length,21)
  const card = '#'+q('.changed').id
  q(card+' footer button').click()
  q('#run').click()
  assert.match(q('output').textContent,/1 ingepland/)
  q(card+' section button').click()
  q('#copy').value='New caption'
  q('#draft').requestSubmit()
  q('#run').click()
  assert.match(q('output').textContent,/0 ingepland/)
  q(card+' section button').click()
  q('#versions button:last-child').click()
  assert.equal(q('#copy').value,'First caption')
  window.close()
})

test('marketing: optional local model uses only the curated caption and rejects empty output', async () => {
  const {suggest} = await import('../marketing/suggest.mjs')
  const seed = {caption:'The Beacon flickers.',private:'DRAFT'}
  const result = await suggest('test',seed,async (url,options)=>{
    assert.equal(url,'http://127.0.0.1:11434/api/generate')
    assert.doesNotMatch(options.body,/DRAFT/)
    assert.match(options.body,/Beacon/)
    return Response.json({response:'Will you stay?'})
  })
  assert.equal(result,'Will you stay?')
  await assert.rejects(suggest('test',seed,async()=>Response.json({response:' '})))
})

test('marketing: game portrait crops and road cards only expose the prompt and choices', async () => {
  const {campaign} = await import('../marketing/campaign.mjs')
  const {posts,catalog} = campaign(root)
  assert.equal(catalog.filter(a=>a.face).length,5)
  assert.equal(catalog.find(a=>a.id==='race_drakkin').face.y,-2)
  const events = posts.filter(p=>p.layout?.event)
  assert.deepEqual(events.map(p=>p.day),[2,9,16,24])
  const wolves=events.at(-1).layout.event
  assert.deepEqual(wolves.choices,['Throw them food from your pack','Calm them','Turn and fight'])
  assert.deepEqual(Object.keys(wolves).sort(),['choices','intro','number','title'])
  assert.doesNotMatch(JSON.stringify(events),/Cheap at the price|pale crystal/)
})

test('marketing: grid, poster crop and design changes survive reopening and reset approval', async () => {
  const {campaign}=await import('../marketing/campaign.mjs')
  const {JSDOM}=require('jsdom')
  const plan=campaign(root)
  const html=readFileSync(new URL('marketing/index.html',root),'utf8')
  const {window}=new JSDOM(html,{url:'http://127.0.0.1:4178',runScripts:'outside-only'})
  window.ysmundPlanner=require('../marketing/planner.js')
  window.fetch=async()=>({json:async()=>plan})
  const q=s=>window.document.querySelector(s)
  q('dialog').showModal=q('dialog').close=()=>{}
  await window.eval('(async()=>{'+q('script').textContent+'})()')
  q('#grid').click()
  assert.equal(q('main article').id,'post-card_back')
  q('main article').click()
  q('#zoom').value=120
  q('#draft').requestSubmit()
  q('#post-card_back footer button').click()
  assert.equal(q('#bundle').disabled,false)
  q('#post-card_back section button').click()
  assert.equal(q('#zoom').value,'120')
  q('#classic').click()
  q('#draft').requestSubmit()
  assert.equal(q('#bundle').disabled,true)
  q('#post-card_back section button').click()
  assert.equal(q('#classic').getAttribute('aria-pressed'),'true')
  window.close()
})

test('road cards reuse the game frame, isolated styles and choice markup', async () => {
  const {gameCard}=await import('../marketing/event-template.mjs')
  const {template,choice,css}=gameCard(root)
  assert.match(template,/Road Event/)
  assert.match(template,/@image/)
  assert.match(template,/@choices/)
  assert.match(choice,/evopt plain/)
  assert.match(css,/\.prose\.ev\{/)
  assert.doesNotMatch(css,/!important/)
  assert.doesNotMatch(template+choice,/\$\{/)
})

test('campaign planner distributes usable assets, respects gaps and reports shortages',async()=>{
  const {campaign}=await import('../marketing/campaign.mjs')
  const {generate,dayNumber,topics}=require('../marketing/planner.js')
  const seeds=campaign(root).posts
  const settings={weekly:4,stories:true,gap:30,topics:Object.keys(topics)}
  const start='2027-01-01'
  const plans=generate(seeds,settings,start,[],3)
  assert.equal(plans[0].target,17)
  assert.equal(plans[0].posts.length,17)
  assert.equal(plans[0].posts.filter(p=>p.format==='story').length,5)
  const last=new Map()
  for(const [month,plan] of plans.entries()){
    for(const post of plan.posts){
      const day=month*30+post.day
      assert.ok(day-(last.get(post.id)??-Infinity)>=30)
      assert.ok(post.caption.includes('#Ysmund'))
      last.set(post.id,day)
    }
  }
  const blocked=[{id:'event_tracks',date:dayNumber(start)}]
  const [limited]=generate(seeds,{...settings,topics:['event']},start,blocked)
  assert.equal(limited.posts.length,3)
  assert.ok(limited.posts.every(p=>p.id.startsWith('event_') && p.id!=='event_tracks'))
  assert.equal(generate(seeds.map(p=>({...p,reason:'Blocked'})),settings,start)[0].posts.length,0)
})

test('generated plans are independent, keep approvals separate and survive reload',async()=>{
  const {campaign}=await import('../marketing/campaign.mjs')
  const {JSDOM}=require('jsdom')
  const plan=campaign(root)
  const html=readFileSync(new URL('marketing/index.html',root),'utf8')
  const {window}=new JSDOM(html,{url:'http://127.0.0.1:4178',runScripts:'outside-only'})
  window.ysmundPlanner=require('../marketing/planner.js')
  window.fetch=async()=>({json:async()=>plan})
  const q=s=>window.document.querySelector(s)
  const load=()=>window.eval('(async()=>{'+q('script').textContent+'})()')
  await load()
  q('main footer button').click()
  q('#generate').click()
  assert.equal(q('#bundle').disabled,true)
  assert.equal(q('main').children.length,17)
  const ids=()=>Array.from(q('main').children,x=>x.id)
  const first=ids()
  q('#forecast').click()
  assert.equal(q('#projects').length,2)
  q('#generate').click()
  assert.notDeepEqual(ids(),first)
  const last=ids()
  await load()
  assert.deepEqual(ids(),last)
  q('#projects').selectedIndex=0
  q('#projects').onchange()
  assert.equal(q('#bundle').disabled,false)
  window.close()
})

test('agent uses source events without inventory alternatives or outcome text',async()=>{
  const {campaign}=await import('../marketing/campaign.mjs')
  const {posts,reserve}=campaign(root)
  assert.equal(reserve.filter(p=>p.layout?.event).length,6)
  assert.equal(reserve.filter(p=>p.id.startsWith('class_')).length,4)
  assert.match(reserve.find(p=>p.id==='event_raven').caption,/Give it a coin/)
  assert.doesNotMatch(JSON.stringify([...posts,...reserve]),/Throw them meat or fish|Lucky, surely/)
})

test('carousel reserves each slide, honors cooldowns and cannot consume the last planned slot',async()=>{
  const {generate,dayNumber,topics,review}=require('../marketing/planner.js')
  const {campaign}=await import('../marketing/campaign.mjs')
  const {posts,reserve}=campaign(root)
  const seeds=[...posts,...reserve]
  const date='2027-01-01'
  const cfg={weekly:4,stories:true,gap:30,carousel:true,topics:Object.keys(topics)}
  const [plan]=generate(seeds,cfg,date)
  const group=plan.posts.find(p=>p.slides.length)
  assert.equal(group.format,'feed')
  assert.equal(group.slides.length,2)
  assert.equal(new Set(plan.posts.flatMap(p=>[p.id,...p.slides])).size,19)
  const history=group.slides.map(id=>({id,date:dayNumber(date)}))
  const [next]=generate(seeds,cfg,date,history)
  assert.ok(next.posts.flatMap(p=>[p.id,...p.slides]).every(id=>!group.slides.includes(id)))
  const [few]=generate(seeds,{...cfg,topics:['people']},date)
  assert.equal(few.posts.length,5)
  assert.equal(few.gaps.length,12)
  assert.ok(review({...group,caption:'Available now'},[],history,dayNumber(date),30).length>=2)
})
