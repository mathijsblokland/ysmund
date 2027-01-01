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
      const selected=new Set(), counts={}, posts=[], gaps=[]
      let grouped=false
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
        if(!seed) {
          gaps.push({day,why:pool.some(p=>!selected.has(p.id))?'Herhaaltermijn':'Selectie uitgeput'})
          continue
        }
        const changed=previous && previous!==topic(seed.id)
        const category=previous=topic(seed.id)
        selected.add(seed.id)
        counts[category]=(counts[category]||0)+1
        const prior=used.filter(u=>u.id===seed.id).length
        const format=settings.stories && posts.length%3===2?'story':'feed'
        let caption=prior%3===0?seed.caption:prior%3===1 ?
          seed.title+' • Which path would you take?\n\n'+seed.caption :
          seed.caption+'\n\nDiscover the northern harbour at ysmund.app.'
        const suffix='\n\n#Ysmund #IndieGame '+tags[category]
        const group=seed.id.split('_')[0]
        const companions=candidates.filter(p=>p.id!==seed.id && p.id.startsWith(group+'_')).slice(0,2)
        const slides=[]
        if(settings.carousel && !grouped && format==='feed' && ['race','class'].includes(group)
          && companions.length===2 && pool.length-selected.size>=target-posts.length+1) {
          grouped=true
          for(const p of companions){
            slides.push(p.id)
            selected.add(p.id)
            used.push({date,id:p.id})
          }
          caption=[seed,...companions].map(p=>p.title.replace(/^The /,'')).join(' • ')+
            (group==='race'?'\n\nThree travellers step off the Late Gull. Whose story would you follow?':
            '\n\nSwipe through three classes. Which one would you choose for the journey north?')
        }
        const why=[topics[category],changed?'Afwisseling met vorige rubriek':'Beschikbaar op deze dag',
          prior?prior+' keer eerder gebruikt':'Nog niet gebruikt',candidates.length+' kandidaten voor dit moment']
        posts.push({id:seed.id,title:seed.title,day,format,caption:caption+suffix,suffix,slides,why})
        used.push({date,id:seed.id})
      }
      result.push({posts,counts,target,gaps})
    }
    return result
  }
  function review(post,posts,history,date,gap){
    const warnings=[]
    const ids=[post.id,...(post.slides||[])]
    const normalize=s=>s.toLowerCase().replace(/#\w+/g,'').replace(/[^a-z0-9]/g,'')
    const others=posts.filter(p=>p.uid!==post.uid && !p.reason)
    if(others.some(p=>p.day===post.day)) warnings.push('Meerdere berichten op dezelfde dag')
    if(others.some(p=>[p.id,...(p.slides||[])].some(id=>ids.includes(id)))) warnings.push('Beeld komt vaker voor in dit plan')
    if(others.some(p=>normalize(p.caption)===normalize(post.caption))) warnings.push('Dubbele tekst')
    if(history.some(r=>ids.includes(r.id) && Math.abs(r.date-date)<gap)) warnings.push('Binnen de herhaaltermijn van een export')
    if(post.title.length>28) warnings.push('Controleer de titel op telefoonformaat')
    if(/release date|download now|available now|out now/i.test(post.caption)) warnings.push('Controleer de releaseclaim')
    if(post.ai) warnings.push('Vergelijk AI-tekst met de bron')
    return warnings
  }
  return {generate,topic,topics,dayNumber,review}
}
if(typeof module!=='undefined') module.exports=campaignPlanner()
else window.ysmundPlanner=campaignPlanner()
