// Only the curated seed caption leaves the editor, via a loopback request.
export async function suggest(model,seed,send=fetch) {
  const response = await send('http://127.0.0.1:11434/api/generate',{
    method:'POST',redirect:'error',signal:AbortSignal.timeout(60000),
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({model,stream:false,options:{num_predict:180},
      prompt:'Rewrite this caption for Ysmund: The Dark Beacon in English. Use only facts from the caption. No spoilers, release dates, hashtags or invented facts. End with one question. Return only the caption, under 65 words.\n'+seed.caption})
  })
  if (!response.ok) throw Error('Model unavailable')
  const result = await response.json()
  if (typeof result.response!=='string' || !result.response.trim() || result.response.length>2200) throw Error('Invalid caption')
  return result.response.trim()
}

// The agent selects reviewed sentences, never publishes free-form model output.
const questions={
  world:['What would draw you here?','Would you make the journey north?','What would you like to discover?'],
  people:['Who would you bring on your journey?','Which traveller would you choose?','What would your story be?'],
  play:['What would you choose for the journey?','How would you prepare for the road?','What would you do first?']
}
const questionSet=id=>questions[id.startsWith('race_')?'people':/^(card|cart|class)_/.test(id)?'play':'world']
const tokens=n=>Number.isSafeInteger(n)&&n>=0?n:null
export const canCompose=seed=>Boolean(seed?.version&&!seed.reason&&!seed.layout?.event&&seed.facts?.length)
export async function compose(model,seed,send=fetch){
  const fallback=(reason,attempted=false,usage=null)=>({caption:seed.caption,agent:{mode:'source',reason,attempted,usage,factIds:[]}})
  if(!canCompose(seed)) return fallback('Vaste brontekst of geen extra gecontroleerde feiten')
  const facts=seed.facts.map(({id,statement})=>({id,statement}))
  const choices=questionSet(seed.id)
  let usage=null
  try{
    const response=await send('http://127.0.0.1:11434/api/generate',{
      method:'POST',redirect:'error',signal:AbortSignal.timeout(60000),headers:{'Content-Type':'application/json'},
      body:JSON.stringify({model,stream:false,format:'json',options:{num_predict:120,temperature:0.2},
        prompt:'You are the editorial agent for Ysmund: The Dark Beacon. Select one or two of the supplied fact IDs to make a short English Instagram caption, in order, and one question index (0, 1 or 2). Return JSON only: {"facts":["id"],"question":0}. Do not add any text, facts, outcomes or names. Context: '+JSON.stringify({title:seed.title,sourceCaption:seed.caption,facts,questions:choices})})
    })
    if(!response.ok) return fallback('Model niet beschikbaar',true)
    const result=await response.json()
    usage={input:tokens(result.prompt_eval_count),output:tokens(result.eval_count)}
    const selection=JSON.parse(result.response)
    if(!selection||Object.keys(selection).sort().join(',')!=='facts,question'||!Array.isArray(selection.facts)||
       selection.facts.length<1||selection.facts.length>2||new Set(selection.facts).size!==selection.facts.length||
       !selection.facts.every(id=>facts.some(f=>f.id===id))||!Number.isInteger(selection.question)||!choices[selection.question])
      return fallback('Modelantwoord buiten gecontroleerde selectie',true,usage)
    const caption=selection.facts.map(id=>facts.find(f=>f.id===id).statement).join(' ')+'\n\n'+choices[selection.question]
    return {caption,agent:{mode:'grounded',reason:'AI koos uitsluitend gecontroleerde feiten',attempted:true,usage,factIds:selection.facts}}
  }catch{return fallback('Modelantwoord ongeldig of model niet bereikbaar',true,usage)}
}
