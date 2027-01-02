import { knowledgeBank, factsFor, knowledgeVersion } from './knowledge.mjs'
import { artwork, roadFile, roadDays } from './art.mjs'
import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { createHash } from 'node:crypto'

const arrival = 'data/story/chapter-1/ysmund-arrival.js'
const places = 'data/story/chapter-1/ysmund-places.js'

// Explicit public selections only. Never copy arbitrary story text into captions.
const schedule = [
  [1,'intro_beacon','The Beacon','For three hundred years one fire has kept the mist away. Tonight it flickers. Would you stay in Ysmund?'],
  [3,'intro_frostsea','The Frostsea','Black cliffs. Drifting ice. A winter sun that barely clears the horizon. What would you pack for the crossing?'],
  [5,'intro_late_gull','Last crossing','The Late Gull is the last ship of the year. You have a one-way passage. Who did you leave behind?'],
  [7,'scene_arrival','Landfall','The ship groans through the pack ice. Ahead lies Ysmund. What’s the first thing you look for in a strange harbour?',arrival],
  [8,'race_human','Northfolk','Five peoples can step off the ship. Meet the Northfolk. What past would you give your hero?'],
  [10,'race_rimeborn','Rimeborn','The Rimeborn read the ice like a letter. What would you ask them about the winter ahead?'],
  [12,'race_felari','Felari','Imagine a Felari arriving on the last ship. A silver tongue or a steady bow? Pick their path.'],
  [14,'race_frogfolk','Frogfolk','Your Frogfolk hero needs a calling. Fighter, mage, ranger, rogue or alchemist?'],
  [15,'race_drakkin','Drakkin','A Drakkin joins the story. Give this traveller a name and a reason to head north.'],
  [17,'class_alchemist','The Alchemist','Brews, bombs and clever hands. What would you want an alchemist to make before a winter journey?'],
  [19,'cart_handcart','The first cart','After chapter one, the road opens up. Imagine you have one cart. What would you trade first?'],
  [21,'scene_harbour','At the harbour','The harbour is freezing over. Where would you look for news before taking to the road?',places],
  [23,'intro_silence','The Pale Silence','The tables are still laid. The fires have gone cold. Where did everyone go?'],
  [25,'scene_lantern_night','Lantern Night','On Lantern Night every lamp in Ysmund is lit in thanks. Who would you light yours for?',arrival],
  [27,'scene_sunken_quay','The Sunken Quay','A doorman blocks the smugglers’ den. Charm him, intimidate him or sneak around the back? Try your choice at ysmund.app.',places],
  [30,'card_back','Draw your fate','Your skill plus one card from your Fate Deck. Will it be enough? Play the Sunken Quay scene at ysmund.app.']
]

export function campaign(root, read = path => readFileSync(new URL(path, root), path.endsWith('.webp') ? null : 'utf8'),
                         exists = path => existsSync(new URL(path, root))) {
  const registry = read('data/images.js')
  const styles = artwork(registry,read(roadFile))
  const images = new Map(Array.from(registry.matchAll(/^\s*(\w+):\s*['"](images\/[\w.-]+\.webp)['"]/gm),
    ([,id,file]) => [id,file]))
  const rows = path => read(path).split('\n').map(line => line.split('|').map(s => s.trim().replaceAll('`','')))
  const sources = ['beeldproductie.md', ...readdirSync(new URL('artwork/',root))
    .filter(name => /^nieuwe-beelden-[\w.-]+\.md$/.test(name)).sort()]
  const assets = new Map()
  for (const source of sources) {
    for (const [,number,priority,name,kind,ratio,state] of rows('artwork/'+source)) {
      if (!/^P\d+$/.test(priority) || !/^\w+\.png$/.test(name)) continue
      const id = name.slice(0,-4)
      if (assets.has(id)) throw new Error('Dubbele beeld-ID: '+id)
      assets.set(id,{number,kind,ratio,state,source})
    }
  }
  const rights = JSON.parse(read('marketing/rights.json'))
  const pending = new Set(rows('artwork/herzieningen.md')
    .filter(r => r[1]?.match(/^\d{4}-/) && !/^\d{4}-\d{2}-\d{2}$/.test(r[5])).map(r => r[2]))
  const catalog = Array.from(new Set([...assets.keys(),...images.keys()]), id => {
    const asset = assets.get(id)
    const file = images.get(id)
    const {use='unknown',spoiler=null} = rights[id] ?? {}
    const preview = file && exists(file) ? file : undefined
    const reason = pending.has(id) ? 'Openstaande herziening'
      : !asset ? 'Geen productieregel'
      : asset.state !== 'In de game' ? 'Controleer productiestatus'
      : !preview ? 'Beeld ontbreekt'
      : !['pilot','public'].includes(use) ? 'Geen toestemming'
      : id.startsWith('event_') && !styles[id]?.event ? 'Geen gecontroleerde eventkaart'
      : id.startsWith('race_') && !styles[id]?.face ? 'Portretpositie ontbreekt'
      : spoiler !== 0 ? 'Spoilercontrole vereist' : ''
    const digest = !reason ? createHash('sha256').update(read(preview)).digest('hex') : undefined
    return {id,...asset,...styles[id],use,spoiler,preview,reason,digest}
  }).sort((a,b)=>Number(a.number ?? Infinity)-Number(b.number ?? Infinity))
  const byId = new Map(catalog.map(asset=>[asset.id,asset]))
  const extra = [
    ['class_fighter','The Fighter','A shield or a blade? Which would you trust on the road from Ysmund?'],
    ['class_mage','The Mage','Fire or frost? Choose the first rune you would learn as a mage.'],
    ['class_ranger','The Ranger','A steady bow, a bond with beasts or a knack for finding the way. Which would you choose?'],
    ['class_rogue','The Rogue','Talk your way past the guard or slip through the shadows? How would you play a rogue?']
  ].map(([id,title,caption])=>[0,id,title,caption])
  const events = [...new Set([...Object.keys(roadDays),...catalog.filter(a=>a.event && a.use!=='unknown').map(a=>a.id)])].map(id=>{
    const day=roadDays[id] || 0
    const event=styles[id]?.event
    return [day,id,event?.title || id,event ? event.intro+'\n\nWhat would you do?\n'+
      event.choices.map((choice,i)=>'ABC'[i]+' · '+choice).join('\n') : '',roadFile]
  })
  // Other registered artwork enters automatic selection only with reviewed copy.
  const curated = new Set([...schedule,...events,...extra].map(row=>row[1]))
  const additions = catalog.filter(a=>!a.reason && !curated.has(a.id)).flatMap(({id})=>{
    const {title,caption}=rights[id]
    if(typeof title!=='string' || typeof caption!=='string' || !title.trim() || !caption.trim()
       || title.length>52 || caption.length>1900) return []
    return [[0,id,title.trim(),caption.trim()]]
  })
  const all = [...schedule,...events,...extra,...additions].sort((a,b)=>a[0]-b[0]).map(([day,id,title,caption,story]) => {
    const asset = byId.get(id)
    const file = asset?.preview
    const reason = (asset?.reason ?? 'Onbekend beeld') ||
      (story && story!==roadFile && !new RegExp("art:\\s*['\"]"+id+"['\"]").test(read(story)) ? 'Scène gewijzigd' : '')
    const post = {day,id,title,caption,story,reason,kind:asset?.kind,number:asset?.number}
    if(asset?.face || asset?.event) post.layout = {face:asset.face,event:asset.event}
    if (!reason) {
      post.file = file
      post.version = createHash('sha256').update(JSON.stringify(post))
        .update(read(file)).digest('hex')
    }
    return post
  })
  const knowledge=knowledgeBank(all,read)
  for(const post of all.filter(p=>p.version)){
    const facts=factsFor(knowledge,post.id)
    post.facts=facts
    post.knowledgeVersion=knowledgeVersion(facts)
    if(facts.length) post.version=createHash('sha256').update(post.version).update(post.knowledgeVersion).digest('hex')
  }
  return {total:images.size,posts:all.filter(p=>p.day),reserve:all.filter(p=>!p.day),catalog,knowledge}
}
