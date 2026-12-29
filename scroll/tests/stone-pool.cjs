// ASTRA_URL=http://127.0.0.1:8763/ node tests/stone-pool.cjs
// ASTRA_BOOKS points to 教材库/课本. LOCAL_BOOKS=0 skips the second pass.
'use strict'
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright')
const {available,importBook}=require('./book-fixture.cjs')
const base=process.env.ASTRA_URL||'http://127.0.0.1:8763/'
async function run(engine,phone){
 const b=await engine.launch(phone?{executablePath:process.env.WEBKIT_PATH}:{args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
 try{
   const viewport=phone?{width:390,height:844}:{width:1180,height:748}
   const p=await b.newPage({viewport,isMobile:phone,hasTouch:phone,reducedMotion:'reduce'})
   const errors=[],books=new Set()
   p.setDefaultTimeout(9000)
   p.on('pageerror',e=>errors.push(e.message))
   p.on('console',m=>{if(m.type()==='error'||/GL_INVALID/.test(m.text()))errors.push(m.text().slice(0,160))})
   const loc=s=>p.locator(s+':visible').first()
   const hit=async s=>{
     await loc(s)[phone?'tap':'click']()
     await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
   }
   const tap=async k=>{
     const selector='[data-shan="'+k+'"]'
     if((k.startsWith('spot:')||k.startsWith('work:'))&&!await loc(selector).isVisible())await hit('[data-shan="unroll"]')
     await hit(selector)
   }
   async function at(site,reading=''){
     await p.waitForSelector('.mountains')
     const view=await p.evaluate(()=>snapshot().state.views[0])
     assert.deepEqual([view.chosen,view.reading],[site,reading])
     if(reading)await loc('.shan-fragments').waitFor()
   }
   await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>window.saved=t}}))
   await p.goto(base+'#shan/all')
   await p.waitForSelector('.mountains')
   await hit('button:has-text("寻访")')
   await loc('input[aria-label="查找"]').fill('小石潭记')
   await hit('[data-do="site:poolPath"]')
   await at('poolPath')
   await tap('work:stonePool')
   const cue=async(line,site)=>{
     await hit('.shan-fragments [data-cue="'+line+'"]')
     await at(site,'stonePool')
     assert.equal(await loc('[data-cue][aria-current]').getAttribute('data-cue'),line)
   }
   await cue('隔篁竹，闻水声，如鸣珮环','poolPath')
   await cue('伐竹取道，下见小潭，水尤清冽','pool')
   await cue('全石以为底','poolRock')
   const angle=()=>p.evaluate(()=>snapshot().state.views[0].at)
   const far=await angle()
   await cue('近岸，卷石底以出','poolRock')
   assert.ok((await angle()).span<far.span)
   await cue('潭中鱼可百许头','poolFish')
   await cue('佁然不动','poolFish')
   await tap('thread:inkFish')
   await loc('.shan-leaf').waitFor()
   const entries=await p.evaluate(()=>BOOKS.stonePool.map(({page,pdf,file})=>({page,pdf,file})))
   assert.deepEqual(entries.map(e=>[e.page,e.pdf]),[[66,73],[67,74],[16,23],[18,25]])
   for(const local of [false,true]){
     if(local&&process.env.LOCAL_BOOKS==='0')break
     for(const i of [3,2]){
       const {page,pdf,file}=entries[i]
       if(local&&!available(file))continue
       if(!await loc('.shan-leaf').isVisible())await tap('thread:inkFish')
       const plate='.shan-leaf [data-shan="entry:stonePool.'+i+'"]'
       await hit(plate)
       if(local){
         if(!books.has(file)){
           assert(await importBook(p,file,{opener:'.folio-load'}))
           books.add(file)
         }
         await loc('.folio-print img[src^="blob:"]').evaluate(img=>img.decode())
       }else{
         await loc('.folio-load').waitFor()
         assert.equal(await p.locator('.folio-print img[src]').count(),0)
       }
       assert.match(await loc('.folio-source').textContent(),new RegExp('教材第 '+page+' 页.*PDF '+pdf+'\\b'))
       await hit('#bar [data-do="back"]')
       await at('poolFish','stonePool')
     }
   }
   if(await loc('.shan-leaf').isVisible())await tap('closeLeaf')
   await cue('俶尔远逝，往来翕忽','poolFish')
   await cue('潭西南而望，斗折蛇行','poolStream')
   await cue('其岸势犬牙差互','poolStream')
   await cue('坐潭上，四面竹树环合','poolShade')
   await cue('以其境过清','poolShade')
   await cue('日光下澈，影布石上','poolFish')
   await tap('thread:stoneFish')
   await p.waitForFunction(()=>snapshot().state.views.length===2)
   assert.deepEqual(await p.evaluate(()=>snapshot().state.views.map(v=>v.chosen).sort()),['fuFish','poolFish'])
   await tap('fold')
   await tap('wide')
   await p.waitForFunction(()=>snapshot().state.views.length===1&&snapshot().state.views[0].entire)
   await hit('button:has-text("寻访")')
   await loc('input[aria-label="查找"]').fill('群鱼戏清波')
   await hit('[data-do="site:poolFish"]')
   await at('poolFish')
   await tap('thread:inkFish')
   await loc('.shan-leaf').waitFor()
   assert.equal(await p.locator('.shan-leaf .shan-facsimile').count(),2)
   await tap('closeLeaf')
   await p.goto(base+'#shan/poolPath?eye=142.3,237.6,2.71,1.5,0.02,0&read=stonePool')
   await loc('.shan-fragments [data-cue]').waitFor()
   await at('poolPath','stonePool')
   await tap('closeText')
   await at('poolPath')
   assert.deepEqual(errors,[])
   console.log(engine.name(),'小石潭记 · 寻访、点读、卷石与鱼影、画鱼、富春江折卷、回卷重进通过。本机导入',books.size,'册')
 }finally{await b.close()}
}
run(chromium,false).then(()=>run(webkit,true)).catch(e=>{console.error(e);process.exitCode=1})
