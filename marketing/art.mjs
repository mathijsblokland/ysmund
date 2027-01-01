import { parse } from 'acorn'

export const roadFile = 'data/story/chapter-1/events/ysmund-road-events.js'
export const roadDays = {event_tracks:2,event_snared_hunter:9,event_cold_snap:16,event_shadowing_wolves:24}

// Read literals only. Never execute story code or expose choice outcomes.
const field = (node,key) => node?.properties?.find(p=>p.key?.name===key)?.value
const literal = node => node?.type==='TemplateLiteral' && !node.expressions.length
  ? node.quasis[0].value.cooked : node?.value

export function artwork(registry,story) {
  const tree = source => parse(source,{ecmaVersion:'latest'}).body.map(n=>n.expression)
  const faces = tree(registry).find(n=>n?.left?.property?.name==='FACES')?.right
  const result = {}
  for(const entry of faces?.properties || []) {
    const id = entry.key.name
    if(!id.startsWith('race_')) continue
    const [x,y,size] = ['x','y','size'].map(key=>{
      const n = field(entry.value,key)
      return n?.operator==='-' ? -literal(n.argument) : literal(n)
    })
    if([x,y,size].every(Number.isFinite) && size>0) result[id]={face:{x,y,size}}
  }
  const scenes = field(tree(story).find(n=>n?.callee?.name==='STORY')?.arguments[0],'scenes')
  for(const [index,id] of Object.keys(roadDays).concat(scenes.properties.map(p=>p.key.name.replace(/^ev_/,'event_'))
    .filter(id=>!(id in roadDays))).entries()) {
    const scene = field(scenes,id.replace(/^event_/,'ev_'))
    if(literal(field(scene,'deck'))!=='road') continue
    const title = literal(field(scene,'title'))?.replace(/^Road Event: /,'')
    const intro = literal(field(scene,'text')?.elements?.[0])?.replace(/\s+/g,' ').trim()
    const choices = field(scene,'choices')?.elements?.filter(c=>!field(c,'instead')).map(c=>literal(field(c,'title')))
    if(title && intro && choices?.length && choices.length<=3 && choices.every(Boolean))
      result[id]={event:{title,intro,choices,number:index+1}}
  }
  return result
}
