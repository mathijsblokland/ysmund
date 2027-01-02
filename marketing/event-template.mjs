import {readFileSync} from 'node:fs'

// Reuse renderEvent's HTML with inert, explicitly mapped slots. No game state is evaluated.
export function gameCard(root) {
  const read = path => readFileSync(new URL(path,root),'utf8')
  const engine=read('js/engine.js').split('function renderEvent(')[1].split('function ')[0]
  const html=engine.slice(engine.indexOf('<div style="position:relative;border-radius:18px'),engine.indexOf('</main>')).split('<p style="margin:0;')[0].trim()
  const option=engine.match(/<button class="evopt .*?<\/button>/s)?.[0]
  const css=read('index.html').replaceAll('}.prose p:last-child','}\n.prose p:last-child').match(/^\.(?:h1|lab|prose(?:\.ev| p(?::last-child)?)?|evopt|evl)\{[^}]*\}/gm).join('\n')
  const frame=engine.match(/frame: '([^']+)'/)[1]
  const template=html.replaceAll('${P.frame}',frame).replaceAll('${P.c}','#5A6B2E')
    .replace(/\$\{grain\(0\.42\)\}/,'@grain').replace(/\$\{ico\(P.icon[^}]+\}/,'@icon')
    .replace(/\$\{ui\(kind[^}]+\}/,'Road Event').replace(/\$\{String\(S.seenEvents[^}]+\}/,'@number')
    .replace(/\$\{slot\(artOf[^}]+\}/,'@image').replace('${esc(title)}','@title')
    .replace(/\$\{divider\([^}]+\}/,'@divider').replace('${val(sc.text, S)}','@intro').replace('${opts}','@choices')
  const choice=option.replace(/^<button.*?><span class="evl">/,'<button class="evopt plain"><span class="evl">')
    .replace('${letters[i]}','@letter').replace('${esc(val(c.t, S))}','@label').replace(/\$\{chips \?[\s\S]*? : ''\}/,'')
  if((template+choice).includes('${') || !template.includes('@choices') || !choice.includes('@label'))
    throw Error('Controleer de gewijzigde renderEvent-template voor marketing')
  return {template,choice,css}
}
