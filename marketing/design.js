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
}
