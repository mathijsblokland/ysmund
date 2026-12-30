// Poster coordinates are in export pixels. The planner scales the same drawing.
window.drawPoster = function(c,img,asset,title,choices,h,zoom=100) {
  const story=h===1920, center=h/2
  const ivory='#fff4d8', gold='#f5cb80', night='#091d25'
  const palettes={
    race_drakkin:['#ed9452','#87361e'],race_rimeborn:['#b8e3ff','#536d9e'],
    race_felari:['#ffd68e','#9e5633'],race_frogfolk:['#cdda95','#466643'],
    race_human:['#d4e4e6','#527984']
  }
  const [light,shadow]=palettes[asset.id] || [gold,'#2c5359']
  function rect(x,y,w,b,color) { c.fillStyle=color;c.fillRect(x,y,w,b) }
  function gradient(y,end,...colors) {
    const g=c.createLinearGradient(0,y,0,end)
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
    return g
  }
  function label(value,y,size,color=ivory,font='Fell',width=950,x=540) {
    c.textAlign='center'
    c.fillStyle=color
    c.font=size+'px '+font
    c.fillText(value,x,y,width)
  }
  function diamond(x,y,r,color=gold) {
    c.save(); c.translate(x,y); c.rotate(Math.PI/4)
    rect(-r,-r,r*2,r*2,color)
    c.restore()
  }
  function rule(y) {
    rect(298,y,210,2,gold);rect(572,y,210,2,gold)
    diamond(540,y,11);diamond(540,y,6,night)
  }
  function halo(y) {
    c.save()
    c.translate(540,y)
    for(const r of [424,434,484]) {
      c.beginPath();c.arc(0,0,r,0,Math.PI*2)
      c.lineWidth=r===434?4:1.6;c.strokeStyle=gold;c.stroke()
    }
    for(let i=0;i<120;i++) {
      c.rotate(Math.PI/60)
      rect(-1,-479,2,i%5===0?36:12,gold)
      if(i%15===0) diamond(0,-484,11)
    }
    c.restore()
  }
  function badge(y,value) {
    label(value,y,32,gold,'Book')
    diamond(241,y-11,6);diamond(839,y-11,6)
  }
  // A fixed pattern keeps thumbnails, reviews and exports consistent.
  let seed=147
  function random() {seed=seed*16807%2147483647;return seed/2147483647}
  function flecks(n) {
    c.save()
    for(let i=0;i<n;i++) {
      c.globalAlpha=.16+random()*.72
      const x=random()*1080, y=random()*h
      if(x>210 && x<870 && y>center-450 && y<center+320) continue
      diamond(x,y,i%14===0?5:random()*2.2,i%2?light:ivory)
    }
    c.restore()
  }
  const focus=center-(story?120:95)
  const glow=c.createRadialGradient(540,focus,40,540,focus,740)
  ;[light,shadow,night].forEach((v,i)=>glow.addColorStop(i*.5,v))
  rect(0,0,1080,h,glow)
  if(asset.event) {
    const {intro,number}=asset.event
    const list=choices?asset.event.choices:[]
    const bottom=story?1650:1294
    const offset=story?200:28
    const row=story?112:91
    const optionsY=bottom-row*list.length
    c.font='44px Book'
    const lines=[]
    for(const word of intro.split(' ')) {
      if(!lines.length || c.measureText(lines.at(-1)+' '+word).width>877) lines.push(word)
      else lines[lines.length-1]+=' '+word
    }
    const split=optionsY-lines.length*52-85
    const top=offset+36
    rect(35,offset,1010,bottom-offset+28,'#4e3924')
    rect(44,offset+9,992,bottom-offset+10,gold)
    rect(48,offset+13,984,bottom-offset+2,night)
    const scale=Math.max(956/img.width,(split-top)/img.height)*zoom/100
    c.save()
    c.beginPath();c.rect(62,top,956,split-top);c.clip()
    c.drawImage(img,540-img.width*scale/2,(top+split-img.height*scale)/2,img.width*scale,img.height*scale)
    rect(62,top,956,split-top,gradient(top,split,'#071922ad','#07192200','#07192200','#05151afc'))
    c.restore()
    rect(62,split,956,bottom-split,gradient(split,bottom,'#fff2d6','#e2c89b'))
    rect(62,split-5,956,5,gold)
    for(let i=0;i<4500;i++) rect(62+random()*954,split+random()*(bottom-split),2,2,'#633c1912')
    rect(91,top+22,358,67,night)
    label('ROAD EVENT   /   '+String(number).padStart(2,'0'),top+69,35,gold,'Book',330,270)
    c.save();c.shadowColor='#030f15';c.shadowBlur=15
    label(title,split-58,103,ivory,'Fell',886)
    c.restore()
    lines.forEach((line,i)=>label(line,split+62+i*52,44,'#2b2118','Book',887))
    if(list.length) list.forEach((choice,i)=>{
      const y=optionsY+i*row+row/2-5
      rect(94,y-row/2+6,892,row-12,'#163139')
      diamond(154,y,24,gold)
      label('ABC'[i],y+12,32,night,'Fell',42,154)
      label(choice,y+15,44,ivory,'Book',754,583)
    })
    for(const x of [46,1034]) for(const y of [offset+12,bottom+15]) diamond(x,y,11)
    rect(700,top+22,288,67,night)
    label('Y S M U N D',top+70,38,ivory,'Fell',252,844)
    return
  }
  halo(focus)
  if(asset.face) {
    const {x,y,size}=asset.face
    const scale=1000/(img.width*size/100)*zoom/100
    c.save()
    c.shadowColor='#0009';c.shadowBlur=40
    c.drawImage(img,540-img.width*x/100*scale,focus-420-(y+2)*img.width*scale/100,img.width*scale,img.height*scale)
    c.restore()
  } else {
    const ratio=img.width/img.height
    const w=(ratio>1.45?1470:Math.min(926,ratio*820))*zoom/100
    c.drawImage(img,540-w/2,focus-w/ratio/2+(ratio>1.45?0:55),w,w/ratio)
  }
  const baseline=h-(story?352:185)
  rect(0,baseline-420,1080,h,gradient(baseline-420,baseline+30,'#091d2500','#091d25da',night))
  rect(0,0,1080,focus-220,gradient(0,focus-220,night,'#091d2500'))
  flecks(320)
  const top=story?252:78
  c.save();c.shadowColor='#06181c';c.shadowBlur=12
  label('Y S M U N D',top,54,gold)
  label('THE DARK BEACON',top+42,29,ivory,'Book')
  const series={card_back:'T H E   F A T E   D E C K',cart_handcart:'T H E   C A R A V A N',class_alchemist:'H E R O   C L A S S E S'}
  badge(baseline-155,asset.face?'P E O P L E S   O F   T H E   N O R T H':series[asset.id] || 'T H E   R I M E W I L D')
  label(title,baseline,154,gradient(baseline-136,baseline,ivory,ivory,gold),'Fell',956)
  c.restore()
  rule(baseline+47)
  label(asset.face?'Who will you become?':'ysmund.app',baseline+119,48,ivory,'Book')
}
