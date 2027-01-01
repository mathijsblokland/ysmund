// Scheduling is local and reproducible for a given start date, source list and history.
function campaignPlanner() {
  const topics = {world:'Wereld',people:'Volkeren',event:'Road Events',play:'Gameplay'}
  const topic = id => id.startsWith('event_')?'event':id.startsWith('race_')?'people':
    /^(cart|class|card)_/.test(id)?'play':'world'
  const tags = {world:'#FantasyWorld',people:'#CharacterCreation',event:'#ChooseYourPath',play:'#MobileRPG'}
  const dayNumber = date => Date.parse(date)/86400000
  function generate(seeds,settings,start,history=[],months=1) {
    const pool=seeds.filter(p=>!p.reason && p.version && settings.topics.includes(topic(p.id)))
    const used=history.slice()
    const result=[]
    const first=dayNumber(start)
    let previous
    for(let month=0;month<months;month++) {
      const selected=new Set(), counts={}, posts=[]
      const target=Math.round(settings.weekly*30/7)
      for(let i=0;i<target;i++) {
        const day=1+Math.floor(i*30/target)
        const date=first+30*month+day-1
        const candidates=pool.filter(p=>!selected.has(p.id) &&
          !used.some(u=>u.id===p.id && Math.abs(date-u.date)<settings.gap))
        const score=p=>{
          const category=topic(p.id)
          const repeats=used.filter(u=>u.id===p.id).length
          return (category===previous?1000:0)+repeats*100+(counts[category]||0)*10+
            ((pool.indexOf(p)*13+first+day*7+month+(settings.rotation||0)*11)%31)/31
        }
        const seed=candidates.sort((a,b)=>score(a)-score(b))[0]
        if(!seed) continue
        const category=previous=topic(seed.id)
        selected.add(seed.id)
        counts[category]=(counts[category]||0)+1
        const prior=used.filter(u=>u.id===seed.id).length
        const format=settings.stories && posts.length%3===2?'story':'feed'
        const caption=prior%3===0?seed.caption:prior%3===1 ?
          seed.title+' • Which path would you take?\n\n'+seed.caption :
          seed.caption+'\n\nDiscover the northern harbour at ysmund.app.'
        const suffix='\n\n#Ysmund #IndieGame '+tags[category]
        posts.push({id:seed.id,title:seed.title,day,format,caption:caption+suffix,suffix})
        used.push({date,id:seed.id})
      }
      result.push({posts,counts,target})
    }
    return result
  }
  return {generate,topic,topics,dayNumber}
}
if(typeof module!=='undefined') module.exports=campaignPlanner()
else window.ysmundPlanner=campaignPlanner()
