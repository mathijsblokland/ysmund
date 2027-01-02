import { gameCard } from './event-template.mjs'
import { compose } from './suggest.mjs'
import { createServer } from 'node:http'
import { createReadStream, readFileSync } from 'node:fs'
import { campaign } from './campaign.mjs'

const root = new URL('../', import.meta.url)
const plan = campaign(root)
const ready = [...plan.posts,...plan.reserve].filter(p => !p.reason)
console.log(plan.total, 'beelden in register •', ready.length, 'van', plan.posts.length+plan.reserve.length, 'bruikbaar')
if (process.argv.includes('--simulate')) {
  for (const p of plan.posts) console.log(p.day, p.title, p.reason || 'Concept')
  console.log('Proefcontrole zonder publicatie. Simuleer je goedkeuringen in het dashboard.')
} else {
  const previews = new Map(plan.catalog.filter(a=>a.preview).map(a=>['/'+a.preview,a.preview]))
  const model = process.env.MARKETING_MODEL
  plan.localAI = Boolean(model)
  let busy = false
  const routes = new Map([
    ['/game-card',['application/json',JSON.stringify(gameCard(root))]],
    ['/planner.js',['text/javascript',readFileSync(new URL('planner.js',import.meta.url))]],
    ['/event-view.js',['text/javascript',readFileSync(new URL('event-view.js',import.meta.url))]],
    ['/icons.js',['text/javascript',readFileSync(new URL('js/icons.js',root))]],
    ['/alegreya-sans-sc.woff2',['font/woff2',readFileSync(new URL('fonts/alegreya-sans-sc-latin-800-normal.woff2',root))]],
    ['/design.js',['text/javascript',readFileSync(new URL('design.js',import.meta.url))]],
    ['/poster.js',['text/javascript',readFileSync(new URL('poster.js',import.meta.url))]],
    ['/bundle.js',['text/javascript',readFileSync(new URL('bundle.js',import.meta.url))]],
    ...['im-fell-english','alegreya'].map(name=>['/'+name+'.woff2',['font/woff2',readFileSync(new URL('fonts/'+name+'-latin-400-normal.woff2',root))]]),
    ['/', ['text/html; charset=utf-8', readFileSync(new URL('index.html',import.meta.url))]],
    ['/plan',['application/json',JSON.stringify(plan)]],
    ...ready.map(p => ['/'+p.file,['image/webp',readFileSync(new URL(p.file,root))]])

  ])
  let port = Number(process.env.MARKETING_PORT ?? 4178)
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('Gebruik voor MARKETING_PORT een poort van 1 tot 65535.')
  }
  const last = Math.min(port + 20, 65535)
  const server = createServer(async (req,res) => {
    const host = '127.0.0.1:'+port
    if (req.headers.host !== host) return res.writeHead(404).end()
    if (req.url==='/suggest' && req.method==='POST' && model) {
      const seed = ready.find(p=>p.id===req.headers['x-asset'])
      if (!seed || req.headers.origin!=='http://'+host) return res.writeHead(403).end()
      if (busy) return res.writeHead(429).end()
      busy = true
      try {
        const proposal = await compose(model,seed)
        res.writeHead(200,{'Content-Type':'application/json'}).end(JSON.stringify(proposal))
      } catch {
        res.writeHead(503).end()
      } finally { busy = false }
      return
    }
    const preview = previews.get(req.url)
    const route = routes.get(req.url) ?? (preview && ['image/webp'])
    if (!route || req.method !== 'GET') {
      res.writeHead(404).end()
      return
    }
    res.writeHead(200, {'Content-Type':route[0], 'Cache-Control':'no-store',
      'Cross-Origin-Resource-Policy':'same-origin','X-Frame-Options':'DENY'})
    if (preview && !route[1]) {
      createReadStream(new URL(preview,root)).on('error',()=>res.destroy()).pipe(res)
    } else res.end(route[1])
  })
  server.on('error', error => {
    if (error.code !== 'EADDRINUSE' || port >= last) throw error
    console.log('Poort', port, 'bezet, probeer', port + 1)
    server.listen(++port, '127.0.0.1')
  })
  server.on('listening', () => console.log('http://127.0.0.1:'+port+' • Alleen simulatie'))
  server.listen(port, '127.0.0.1')
}
