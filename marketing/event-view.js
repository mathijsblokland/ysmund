const eventFonts = ['im-fell-english','alegreya','alegreya-sans-sc']
const eventResources = Promise.all([fetch('/game-card').then(r=>r.json()),...eventFonts.map(async name=>{
  const blob=await (await fetch('/'+name+'.woff2')).blob()
  return new Promise((resolve,reject)=>{
    const reader=new FileReader()
    reader.onload=()=>resolve(reader.result)
    reader.onerror=reject
    reader.readAsDataURL(blob)
  })
})])

// Measure the actual card at phone width, then render the same markup at export resolution.
async function prepareEvent(img,asset,title,show) {
  if(!asset?.event) return
  const [game,...fonts]=await eventResources
  const escape=value=>value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  const {choices,intro,number}=asset.event
  const picture=document.createElement('canvas')
  picture.width=img.width
  picture.height=img.height
  picture.getContext('2d').drawImage(img,0,0)
  const slots={
    grain:grain(.42),icon:ico('map',18,'#5A6B2E'),number:String(number).padStart(2,'0'),
    image:'<img style="display:block;width:100%;height:170px;object-fit:cover" src="'+picture.toDataURL()+'">',
    title:escape(title),divider:divider(130,'#B08A4E'),intro:'<p>'+escape(intro)+'</p>',
    choices:show?choices.map((label,i)=>game.choice.replace('@letter','ABC'[i]).replace('@label',()=>escape(label))).join(''):''
  }
  const host=document.createElement('div')
  host.style.cssText='position:fixed;left:-5000px;top:0;width:358px'
  const root=host.attachShadow({mode:'open'})
  const wrap=document.createElement('div')
  wrap.style.cssText='width:358px;--fell:Fell;--body:Book;--sc:EventSC;font-family:Book;overflow-wrap:anywhere'
  const css=document.createElement('style')
  css.textContent='*{box-sizing:border-box}button{appearance:none;margin:0}'+game.css
  wrap.innerHTML=game.template.replace(/@(\w+)/g,(_,name)=>slots[name])
  // Center the visible capitals, excluding the font’s extra descent below the baseline.
  css.textContent+='.evopt{align-items:center}.evl>span{text-box:trim-both cap alphabetic}'
  for(const badge of wrap.querySelectorAll('.evl')) {
    const letter=document.createElement('span')
    letter.textContent=badge.textContent
    badge.replaceChildren(letter)
  }
  wrap.prepend(css)
  root.append(wrap)
  document.body.append(host)
  const height=Math.ceil(wrap.getBoundingClientRect().height)
  host.remove()
  css.textContent+=fonts.map((url,i)=>'@font-face{font-family:'+['Fell','Book','EventSC'][i]+';font-weight:'+(i===2?800:400)+';src:url('+url+')}').join('')
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="1074" height="'+height*3+'" viewBox="0 0 358 '+height+'"><foreignObject width="358" height="'+height+'">'+new XMLSerializer().serializeToString(wrap)+'</foreignObject></svg>'
  img.card=new Image()
  img.card.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
  await img.card.decode()
}
function drawEvent(ctx,img,h) {
  const bg=ctx.createRadialGradient(540,h*.3,0,540,h*.3,910)
  bg.addColorStop(0,'#2E3424')
  bg.addColorStop(1,'#141A22')
  ctx.fillStyle=bg
  ctx.fillRect(0,0,1080,h)
  const scale=Math.min(1020/img.card.width,(h===1920?1470:1300)/img.card.height)
  const w=img.card.width*scale,b=img.card.height*scale
  ctx.drawImage(img.card,(1080-w)/2,(h-b)/2,w,b)
}
