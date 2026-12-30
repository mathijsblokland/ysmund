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
