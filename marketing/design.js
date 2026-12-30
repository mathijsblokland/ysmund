// The same artwork crop, card colours and typefaces as the game.
window.paintYsmund = function(ctx,img,asset,title,showChoices, heightPx=ctx.canvas.height) {
  const h=heightPx, mid=h/2
  const ink='#2B2118', olive='#5A6B2E', gold='#C99A4A', paper='#EFE6D2'
  function box(x,y,w,b,r,fill,stroke,width=2) {
    ctx.beginPath()
    ctx.roundRect(x,y,w,b,r)
    ctx.fillStyle=fill
    ctx.fill()
    if(stroke) {ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke()}
  }
  function text(value,x,y,size,color,face='Fell',width=930,align='center') {
    ctx.font=size+'px '+face
    ctx.fillStyle=color
    ctx.textAlign=align
    ctx.fillText(value,x,y,width)
  }
  function divider(y) {
    box(360,y,360,3,1,gold)
    ctx.save()
    ctx.translate(540,y+1)
    ctx.rotate(Math.PI/4)
    box(-10,-10,20,20,1,gold)
    ctx.restore()
  }
  const bg=ctx.createRadialGradient(540,mid-180,0,540,mid,1100)
  bg.addColorStop(0,asset.face?'#39535A':'#2E3424')
  bg.addColorStop(1,'#0E131A')
  box(0,0,1080,h,0,bg)
  if(asset.face) {
    const {x,y,size}=asset.face
    const radius=385, cy=mid-52
    box(30,30,1020,h-60,22,'transparent','#A8844D',3)
    box(43,43,994,h-86,16,'transparent','#776749')
    text('Y S M U N D',540,mid-537,66,'#F2C46E')
    text('THE DARK BEACON',540,mid-488,31,paper,'Book')
    for(const [r,color] of [[404,gold],[398,ink],[389,'#E6C58C'],[radius,paper]])
      box(540-r,cy-r,2*r,2*r,r,color)
    ctx.save()
    ctx.clip()
    const scale=radius*2/(size/100*img.width)
    ctx.drawImage(img,540-x/100*img.width*scale,cy-radius-y/100*img.width*scale,img.width*scale,img.height*scale)
    ctx.restore()
    text(title,540,mid+477,107,paper,'Fell',900)
    divider(mid+517)
    text('ysmund.app',540,mid+587,40,'#E6C58C','Book')
    return
  }
  const {intro,choices,number}=asset.event
  const list=showChoices?choices:[]
  const lines=[]
  ctx.font='42px Book'
  for(const word of intro.split(' ')) {
    const last=lines.at(-1)
    if(!last || ctx.measureText(last+' '+word).width>866) lines.push(word)
    else lines[lines.length-1]+=' '+word
  }
  const height=786+lines.length*49+list.length*94
  ctx.save()
  ctx.translate(540,mid)
  const scale=Math.min(1,(h-40)/height)
  ctx.scale(scale,scale)
  ctx.translate(-540,-height/2)
  box(24,0,1032,height,46,'#483B26','#87744F')
  box(46,22,988,height-44,29,paper,olive,5)
  box(55,31,970,height-62,22,'transparent',olive)
  ctx.strokeStyle=olive
  ctx.lineWidth=4
  ctx.stroke(new Path2D('M90 69l17 -7 17 7 17 -7v33l-17 7 -17 -7 -17 7Z M107 62v33 M124 69v33'))
  text('ROAD EVENT',162,96,38,olive,'Book',500,'left')
  text('Y S M U N D',745,96,33,ink)
  box(909,44,74,74,37,olive)
  text(String(number).padStart(2,'0'),946,95,36,paper)
  box(88,135,904,508,12,ink,olive,8)
  ctx.save()
  ctx.clip()
  ctx.drawImage(img,88,135,904,508)
  ctx.restore()
  text(title,540,718,66,ink,'Fell',880)
  divider(735)
  let y=785
  for(const line of lines) {text(line,105,y,42,ink,'Book',870,'left');y+=49}
  y-=23
  list.forEach((choice,i)=>{
    box(90,y,900,80,19,'#E4D7B9','#B9A47C')
    box(110,y+10,60,60,30,ink)
    text('ABC'[i],140,y+53,36,'#F2C46E')
    text(choice,190,y+54,40,ink,'Book',775,'left')
    y+=94
  })
  ctx.restore()
  if(h>1500) text('Ysmund · The Dark Beacon',540,mid+height/2+74,44,paper)
}
