import { parse } from 'acorn'
import { createHash } from 'node:crypto'

const arrival='data/story/chapter-1/ysmund-arrival.js'
const places='data/story/chapter-1/ysmund-places.js'
const caravan='data/caravan.js'
const intro='data/intro-en.js'
const rules='data/rules.js'
// Reviewed public-premise facts only. Select an exact literal, not a whole scene or any outcome.
// A changed literal fails closed until the entry is reviewed again.
const rows=[
  ['frostsea-cliffs',intro,[0,'text',0], 'grey water, black cliffs and ice that never quite melts',
    'The Frostsea has grey water, black cliffs and ice that never quite melts.', ['intro_frostsea'], ['frostsea','features','black-cliffs']],
  ['late-gull-crossing',intro,[3,'text',0], 'Through the pack ice comes the Late Gull, the last ship of the year.',
    'The Late Gull is the last ship of the year.', ['intro_late_gull','scene_arrival'], ['late-gull','crosses','frostsea']],
  ['rimeborn-hvitmark',intro,[0,'text',1], 'the Rimeborn clans in the white hills of Hvitmark',
    'The Rimeborn clans live in the white hills of Hvitmark.', ['race_rimeborn'], ['rimeborn','live in','hvitmark']],
  ['northfolk-harbour',intro,[0,'text',1], 'the Northfolk in their harbour towns',
    'The Northfolk live in harbour towns along the coast.', ['race_human'], ['northfolk','live along','frostsea']],
  ['fighter-sword',rules,['classes','fighter','gear','main'],'sword',
    'The Fighter starts with a sword.', ['class_fighter'], ['fighter','starts with','sword']],
  ['mage-staff',rules,['classes','mage','gear','main'],'staff',
    'The Mage starts with a staff.', ['class_mage'], ['mage','starts with','staff']],
  ['ranger-bow',rules,['classes','ranger','gear','main'],'bow',
    'The Ranger starts with a bow.', ['class_ranger'], ['ranger','starts with','bow']],
  ['rogue-dagger',rules,['classes','rogue','gear','main'],'dagger',
    'The Rogue starts with a dagger.', ['class_rogue'], ['rogue','starts with','dagger']],
  ['alchemist-firepot',rules,['classes','alchemist','items','firepot'],1,
    'The Alchemist starts with a firepot.', ['class_alchemist'], ['alchemist','starts with','firepot']],
  ['harbour-north',arrival,['intro','text',0], 'Ahead lies **Ysmund**, the last harbour on the Frostsea.',
    'Ysmund is the last harbour on the Frostsea.', ['intro_frostsea','intro_late_gull','scene_arrival','scene_harbour'], ['ysmund','on','frostsea']],
  ['beacon-protection',arrival,['intro','text',1], 'High on the cliff stands the **Beacon**, the light that keeps the *Pale Silence* at sea.',
    'The Beacon stands on the cliff and keeps the Pale Silence at sea.', ['intro_beacon','intro_silence','scene_arrival'], ['beacon','holds back','pale-silence']],
  ['beacon-flickers',arrival,['intro','text',1], 'Tonight it flickers, weak as a candle in a draught.',
    'The Beacon is flickering.', ['intro_beacon','scene_arrival','scene_lantern_night'], ['beacon','stands above','ysmund']],
  ['lantern-tradition',arrival,['lantern1','text',0], 'The whole town climbs the cliff path with paper lanterns: red, gold, blue.',
    'On Lantern Night the town climbs the cliff path with coloured paper lanterns.', ['scene_lantern_night'], ['lantern-night','uses','paper-lantern']],
  ['greta-lantern',arrival,['lantern1','text',0], 'Greta sells mulled wine from a barrel.',
    'Greta sells mulled wine on Lantern Night.', ['scene_lantern_night'], ['greta','takes part in','lantern-night']],
  ['hedda-lantern',arrival,['lantern1','text',0], 'Hedda stands by the Beacon door, arms crossed, scanning the crowd.',
    'Hedda stands by the Beacon door on Lantern Night.', ['scene_lantern_night'], ['hedda','takes part in','lantern-night']],
  ['greta-inn',places,['kettle','text'], '**Greta**, the innkeeper, polishes a mug',
    'Greta is the innkeeper of the Frozen Kettle.', ['scene_lantern_night','scene_harbour'], ['greta','runs','frozen-kettle']],
  ['rurik-net',places,['harbour','text'], '**Rurik** sits on an upturned barrel, mending a net',
    'Rurik mends a net at the harbour.', ['scene_harbour'], ['rurik','seen at','harbour']],
  ['frozen-boats',places,['harbour','text'], 'Fishing boats lie frozen into the harbour like flies in amber.',
    'Fishing boats lie frozen into the harbour.', ['scene_harbour','scene_arrival'], ['harbour','part of','ysmund']],
  ['quay-den',places,['quay','text','text'], 'Beneath the old pier, half swallowed by ice, lies the **Sunken Quay**: the smugglers\' den.',
    'The Sunken Quay is a smugglers’ den beneath the old pier.', ['scene_sunken_quay'], ['sunken-quay','part of','ysmund']],
  ['quay-lanterns',places,['quay','text','text'], 'Green lanterns sway. A doorman the size of a wardrobe blocks the way.',
    'Green lanterns sway at the Sunken Quay and a doorman blocks the way.', ['scene_sunken_quay'], ['doorman','guards','sunken-quay']],
  ['handcart-capacity',caravan,['carts','handcart','cap'],6,
    'The handcart carries six crates of cargo.', ['cart_handcart'], ['handcart','carries','cargo-crate']],
  ['northfolk-crew',caravan,['hire','folks','ysmund','human'],3,
    'Northfolk can be hired in Ysmund.', ['race_human'], ['northfolk','can be hired in','ysmund']],
  ['rimeborn-crew',caravan,['hire','folks','ysmund','rimeborn'],1,
    'Rimeborn can be hired in Ysmund.', ['race_rimeborn'], ['rimeborn','can be hired in','ysmund']],
  ['felari-crew',caravan,['hire','folks','ysmund','felari'],1,
    'Felari can be hired in Ysmund.', ['race_felari'], ['felari','can be hired in','ysmund']],
  ['frogfolk-crew',caravan,['hire','folks','ysmund','frogfolk'],1,
    'Frogfolk can be hired in Ysmund.', ['race_frogfolk'], ['frogfolk','can be hired in','ysmund']],
  ['drakkin-crew',caravan,['hire','folks','greyhold','drakkin'],3,
    'Drakkin can be hired in Greyhold.', ['race_drakkin'], ['drakkin','can be hired in','greyhold']],
  ['handcart-seat',caravan,['carts','handcart','seats'],1,
    'The handcart has one crew seat.', ['cart_handcart'], ['handcart','carries','crew']]
]
const reviewedDigests={
  "frostsea-cliffs": "19fcf559f9415703c24ee34cdea5b2cd35bcdd732dbe853ae8aa5ff369f87c70",
  "late-gull-crossing": "9ab3ab2138b290f4e70de1bf243ce2004b311c6a32d36d487af82647fa0c407a",
  "rimeborn-hvitmark": "cd8355dbc1af26c832cdeb2b4fd8ef08ce3ce230dbce88c17191b2ec7f43b367",
  "northfolk-harbour": "cd8355dbc1af26c832cdeb2b4fd8ef08ce3ce230dbce88c17191b2ec7f43b367",
  "fighter-sword": "ab0622962944d3b2e7d6641ee44b48f55430cd7a6d4c9059692542bb4d8dd578",
  "mage-staff": "c2ee97c8d4a5e69f5db958cf75f732feedf6bb6deec29b8fcf73adec62cdd1ae",
  "ranger-bow": "7120501ee4aebe4f3c820350d7bc0deef32fc14b21f0f87df4444437595b4060",
  "rogue-dagger": "fbda8909495561bee76dd06292f289998a1e1295ee824b141b0146ba3f5d7a4d",
  "alchemist-firepot": "6b86b273ff34fce19d6b804eff5a3f5747ada4eaa22f1d49c01e52ddb7875b4b",
  "harbour-north": "41be4ca4208d6c86921ecd0d1568a578e94e0ff69d8b92659c711fcefc12c674",
  "beacon-protection": "399e8af1dc6eb6aa7ba3ccc4c162c6c8db6f646435d7c30e24e1a715d333563c",
  "beacon-flickers": "399e8af1dc6eb6aa7ba3ccc4c162c6c8db6f646435d7c30e24e1a715d333563c",
  "lantern-tradition": "7627dfe615b9fe335b940df693a6fbb460c23a208007f4e4e88c5008f7c8b93e",
  "greta-lantern": "7627dfe615b9fe335b940df693a6fbb460c23a208007f4e4e88c5008f7c8b93e",
  "hedda-lantern": "7627dfe615b9fe335b940df693a6fbb460c23a208007f4e4e88c5008f7c8b93e",
  "greta-inn": "d352bbf42c1c814d002b12836a9d1c04bd02e62823627795717b9dc4551724ae",
  "rurik-net": "04a15fab57e35af05b75d7b6a6b2ffaec3900fa7e4d2e287545943ef65706de0",
  "frozen-boats": "04a15fab57e35af05b75d7b6a6b2ffaec3900fa7e4d2e287545943ef65706de0",
  "quay-den": "70b6d7b5af8f16212705375d3957ec70f009ca25085f97bc77885bb1c2d63211",
  "quay-lanterns": "70b6d7b5af8f16212705375d3957ec70f009ca25085f97bc77885bb1c2d63211",
  "handcart-capacity": "e7f6c011776e8db7cd330b54174fd76f7d0216b612387a5ffcfb81e6f0919683",
  "northfolk-crew": "4e07408562bedb8b60ce05c1decfe3ad16b72230967de01f640b7e4729b49fce",
  "rimeborn-crew": "6b86b273ff34fce19d6b804eff5a3f5747ada4eaa22f1d49c01e52ddb7875b4b",
  "felari-crew": "6b86b273ff34fce19d6b804eff5a3f5747ada4eaa22f1d49c01e52ddb7875b4b",
  "frogfolk-crew": "6b86b273ff34fce19d6b804eff5a3f5747ada4eaa22f1d49c01e52ddb7875b4b",
  "drakkin-crew": "4e07408562bedb8b60ce05c1decfe3ad16b72230967de01f640b7e4729b49fce",
  "handcart-seat": "6b86b273ff34fce19d6b804eff5a3f5747ada4eaa22f1d49c01e52ddb7875b4b"
}
const kinds={'black-cliffs':'location','late-gull':'item',hvitmark:'location',fighter:'class',mage:'class',ranger:'class',rogue:'class',alchemist:'class',sword:'item',staff:'item',bow:'item',dagger:'item',firepot:'item',ysmund:'location',frostsea:'location',beacon:'landmark','pale-silence':'mystery',
  'lantern-night':'event','paper-lantern':'item',greta:'character',hedda:'character',rurik:'character',
  'frozen-kettle':'location',harbour:'location','sunken-quay':'location',doorman:'character',
  handcart:'item','cargo-crate':'item',crew:'gameplay',greyhold:'location',northfolk:'people',rimeborn:'people',felari:'people',frogfolk:'people',drakkin:'people'}
const labels={'black-cliffs':'Black cliffs','late-gull':'Late Gull',hvitmark:'Hvitmark',fighter:'Fighter',mage:'Mage',ranger:'Ranger',rogue:'Rogue',alchemist:'Alchemist',sword:'Sword',staff:'Staff',bow:'Bow',dagger:'Dagger',firepot:'Firepot',ysmund:'Ysmund',frostsea:'Frostsea',beacon:'Beacon','pale-silence':'Pale Silence',
  'lantern-night':'Lantern Night','paper-lantern':'Paper lantern',greta:'Greta',hedda:'Hedda',rurik:'Rurik',
  'frozen-kettle':'Frozen Kettle',harbour:'Harbour','sunken-quay':'Sunken Quay',doorman:'Doorman',
  handcart:'Handcart','cargo-crate':'Cargo crate',crew:'Crew',greyhold:'Greyhold',northfolk:'Northfolk',rimeborn:'Rimeborn',felari:'Felari',frogfolk:'Frogfolk',drakkin:'Drakkin'}
const prop=(node,key)=>typeof key==='number'?node?.elements?.[key]:node?.properties?.find(p=>!p.computed&&(p.key?.name??p.key?.value)===key)?.value
const literal=node=>node?.type==='Literal'?node.value:node?.type==='TemplateLiteral'&&!node.expressions.length?node.quasis[0].value.cooked:undefined
const normalize=s=>s.replace(/\s+/g,' ').trim()
function rootFor(path,source){
  const tree=parse(source,{ecmaVersion:'latest'})
  if(path===intro||path===rules){
    const key=path===intro?'intro':'RULES'
    return tree.body.find(n=>n.expression?.type==='AssignmentExpression'&&n.expression.left?.property?.name===key)?.expression.right
  }
  if(path===caravan){
    // Only the literal assignment in the top-level IIFE; never evaluate the file.
    const body=tree.body.find(n=>n.expression?.callee?.type==='FunctionExpression')?.expression.callee.body.body
    return body?.find(n=>n.expression?.left?.object?.name==='window'&&n.expression.left.property?.name==='CARAVAN')?.expression.right
  }
  return prop(tree.body.find(n=>n.expression?.callee?.name==='STORY')?.expression.arguments[0],'scenes')
}
export function knowledgeBank(seeds,read){
  const allowed=new Set(seeds.filter(p=>p.version&&!p.reason).map(p=>p.id))
  const trees=new Map(), facts=[], skipped=[]
  for(const [id,path,selector,evidence,statement,assets,relation] of rows){
    const assetIds=assets.filter(a=>allowed.has(a))
    if(!assetIds.length) {skipped.push({id,reason:'Geen vrijgegeven bronbeeld'});continue}
    if(!trees.has(path)){
      try{trees.set(path,rootFor(path,read(path)))}catch{trees.set(path,null)}
    }
    const value=literal(selector.reduce(prop,trees.get(path)))
    // A string anchor is checked inside the exact reviewed literal, not elsewhere in the source.
    if(typeof evidence==='string' ? typeof value!=='string'||!normalize(value).includes(normalize(evidence)) : value!==evidence){
      skipped.push({id,reason:'Bron gewijzigd of ontbreekt'});continue
    }
    const digest=createHash('sha256').update(JSON.stringify(typeof value==='string'?normalize(value):value)).digest('hex')
    if(digest!==reviewedDigests[id]) {skipped.push({id,reason:'Bron gewijzigd of ontbreekt'});continue}
    facts.push({id,statement,assetIds,relation,source:{path,selector:selector.join('.'),digest}})
  }
  const ids=new Set(facts.flatMap(f=>[f.relation[0],f.relation[2]]))
  return {facts,entities:[...ids].map(id=>({id,label:labels[id],kind:kinds[id]})),skipped}
}
export function factsFor(bank,id){return bank.facts.filter(f=>f.assetIds.includes(id))}
export function knowledgeVersion(facts){return createHash('sha256').update(JSON.stringify(facts)).digest('hex')}
