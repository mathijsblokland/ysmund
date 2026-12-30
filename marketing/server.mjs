import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
import { campaign } from './campaign.mjs'

const root = new URL('../', import.meta.url)
const plan = campaign(root)
const ready = plan.posts.filter(p => !p.reason)
console.log(plan.total, 'beelden in register •', ready.length, 'van', plan.posts.length, 'bruikbaar')
if (process.argv.includes('--simulate')) {
  for (const p of plan.posts) console.log(p.day, p.title, p.reason || 'Concept')
  console.log('Proefcontrole zonder publicatie. Simuleer je goedkeuringen in het dashboard.')
} else {
  const routes = new Map([
    ['/', ['text/html; charset=utf-8', readFileSync(new URL('index.html',import.meta.url))]],
    ['/plan',['application/json',JSON.stringify(plan)]],
    ...ready.map(p => ['/'+p.file,['image/webp',readFileSync(new URL(p.file,root))]])
  ])
  createServer((req,res) => {
    const route = routes.get(req.url)
    if (!route || req.headers.host !== '127.0.0.1:4178' || req.method !== 'GET') {
      res.writeHead(404).end()
      return
    }
    res.writeHead(200, {'Content-Type':route[0], 'Cache-Control':'no-store',
      'Cross-Origin-Resource-Policy':'same-origin','X-Frame-Options':'DENY'})
    res.end(route[1])
  }).listen(4178,'127.0.0.1',()=>console.log('http://127.0.0.1:4178 • Alleen simulatie'))
}
