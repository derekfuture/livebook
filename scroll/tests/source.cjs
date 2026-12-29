// The current page, the chosen passage and the location reached all survive
// a round trip. Interact with the book's real controls, not a route mock.
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const {importBook}=require('./book-fixture.cjs')
const base=process.env.ASTRA_URL||'http://127.0.0.1:8763/'
async function check(engine,width,height){
 const browser=await engine.launch(engine===webkit?{executablePath:process.env.WEBKIT_PATH}:
   {args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
 const errors=[]
 try{
   const page=await browser.newPage({viewport:{width,height},hasTouch:true,reducedMotion:'reduce'})
   page.on('pageerror',e=>errors.push(e.stack))
   page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
   page.on('console',m=>{if(m.type()==='error'||m.text().includes('INVALID_OPERATION'))errors.push(m.text().slice(0,200))})
   page.setDefaultTimeout(13000)
   const next=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
   const loc=selector=>page.locator(selector+':visible').first()
   const touch=async sel=>{await loc(sel).tap();await next()}
   const shot=()=>page.evaluate(()=>snapshot())
   const key=cmd=>'[data-shan="'+cmd+'"]'
   let imported=false
   const empty=async()=>{
     await loc('.folio-load').waitFor()
     assert.equal(await page.locator('.folio-print img[src]').count(),0)
   }
   const loaded=async()=>{
     if(imported)await loc('.folio-print img[src^="blob:"]').evaluate(img=>img.decode())
     else await empty()
     await next()
   }
   const viaBook=async(id,i)=>{
     await page.goto(base+'#book/'+id+'/'+i)
     await loc('.folio-reader').waitFor()
     const file=await page.evaluate(([id,i])=>BOOKS[id][i].file,[id,i])
     imported=await page.evaluate(async file=>!!await PrivateBooks.record(PrivateBooks.byFile(file)),file)
     if(!imported){
       await empty()
       imported=await importBook(page,file,{opener:'.folio-load'})
     }
     await loaded()
     const source=await shot()
     if(source.type!=='page'||source.id!==id||source.entry!==i)throw Error('wrong book '+id)
     await touch('.folio-go .solid')
     await loc('.mountains').waitFor();await next()
     return source
   }
   const cases=[
     ['pipa',4,'poet','座中泣下'],['tao',1,'spring','既出'],['nut',2,'peach','细若蚊足'],
     ['red',2,'cliff','耳得之而为声'],['moon',2,'moon','斜月沉沉'],['snow',1,'fire','到亭上'],
     ['west',0,'innRain','渭城朝雨'],
     ['liangzhou',0,'jadeCup','葡萄美酒'],['liangzhou',1,'passHorse','欲饮琵琶'],
     ['liangzhou',2,'passHorse','欲饮琵琶'],['liangzhou',3,'passHorse','欲饮琵琶'],
     ['cunju',0,'kiteBank','草长莺飞'],['cunju',1,'kiteWillow','拂堤杨柳'],
     ['linan',0,'westLake','山外青山'],['linan',1,'westDyke','暖风熏得'],['linan',2,'westLake','山外青山'],
     ['langtaosha',0,'chaoBank','八月涛声'],
     ['mulan',0,'loomHouse','唧唧复唧唧'],['mulan',1,'moonPass','万里赴戎机'],['mulan',2,'twoHares','双兔傍地走']
   ]
   for(const [id,i,place,words] of cases){
     const s=await viaBook(id,i)
     const view=(await shot()).state.views[0]
     assert.equal(view.chosen,place,id);assert.equal(view.reading,id,id+':'+i)
     const at=await page.evaluate(()=>{
       const d=document.querySelector('.shan-fragments'),b=d.querySelector('[aria-current]')
       const area=d.getBoundingClientRect(),box=b?.getBoundingClientRect()
       return {text:b?.textContent,visible:box?.bottom>area.top&&box?.top<area.bottom,
         complete:[...d.children].map(p=>p.textContent).join('\n')===POEMS[snapshot().state.views[0].reading]}
     })
     assert(at.complete&&at.visible&&at.text?.includes(words),JSON.stringify({id,at}))
     if(id==='pipa'){
       await touch(key('closeText'))
       await touch(key('verse:pipa'))
       assert.match(await loc('.shan-fragments [aria-current]').textContent(),/江州司马青衫湿/)
     }
     if(id==='tao'){
       await touch('[data-cue^="便要还家"]')
       assert.equal((await shot()).state.views[0].chosen,'wine')
       await touch(key('back'))
       assert.equal((await shot()).state.views[0].chosen,'spring')
     }
     if(id==='nut')assert.equal(view.at.piece.name,'base')
     await touch(key('back'));await loaded()
     const out=await shot()
     assert.equal(out.type,'page');assert.equal(out.id,s.id)
     assert.deepEqual(out.state,s.state)
   }
   for(const i of [2,3]){
     const src=await viaBook('silk',i)
     const view=(await shot()).state.views[0]
     assert.equal(view.chosen,'desert')
     assert.equal(view.reading,'silk')
     const frame=loc('.shan-facsimile'+key('entry:silk.'+i))
     if(imported)await frame.locator('img[src^="blob:"]:visible').evaluate(img=>img.decode())
     const visible=await frame.evaluate(el=>{
       const box=el.getBoundingClientRect(),pane=el.parentElement.getBoundingClientRect()
       return box.bottom>pane.top&&box.top<pane.bottom
     })
     assert(visible,'music mural out of view '+i)
     await touch(key('back'));await loaded()
     assert.deepEqual((await shot()).state,src.state)
   }
   for(const [offset,site] of ['kiteFace','kiteBack','kiteBack','kiteFace'].entries()){
     const src=await viaBook('cunju',offset+2)
     const v=(await shot()).state.views[0]
     assert.equal(v.chosen,site)
     assert(v.at.loft>8)
     await touch(key('back'));await loaded()
     assert.deepEqual((await shot()).state,src.state)
   }
   for(const [i,site] of ['coilSide','coilRim','coilSide','coilRim'].entries()){
     const src=await viaBook('coilPot',i)
     assert.equal((await shot()).state.views[0].chosen,site)
     await touch(key('coil:-1'))
     assert.equal((await shot()).state.views[0].turns,140)
     await touch(key('back'));await loaded()
     assert.deepEqual((await shot()).state,src.state)
   }
   for(const [i,site] of ['springWindow','springWindow','springWindow','cutBird','cutBird'].entries()){
     const src=await viaBook('paperCut',i)
     assert.equal((await shot()).state.views[0].chosen,site)
     await touch(key('back'));await loaded()
     assert.deepEqual((await shot()).state,src.state)
   }
   for(const [i,site] of ['woodLock','woodSlots','woodLock','woodSlots','woodLock'].entries()){
     const src=await viaBook('luban',i)
     assert.equal((await shot()).state.views[0].chosen,site)
     await touch(key('join:6'))
     assert.equal((await shot()).state.views[0].lock,85)
     await touch(key('back'));await loaded()
     assert.deepEqual((await shot()).state,src.state)
   }
   for(const [i,site] of ['timberHouse','timberHouse','timberSide','timberSide','timberHouse'].entries()){
     const src=await viaBook('woodFrame',i)
     assert.equal((await shot()).state.views[0].chosen,site)
     await touch(key('back'));await loaded()
     assert.deepEqual((await shot()).state,src.state)
   }
   for(const [i,site] of ['fieldScript','fieldScript','fieldPath','fieldScript','fieldPath'].entries()){
     const src=await viaBook('oracle',i)
     const v=(await shot()).state.views[0]
     assert.equal(v.chosen,site)
     assert.equal(!!v.at.survey,site==='fieldScript')
     await touch(key('back'));await loaded()
     assert.deepEqual((await shot()).state,src.state)
   }
   for(const [i,site] of ['noriaBank','noriaScoop','noriaLip','noriaLip'].entries()){
     const src=await viaBook('noria',i)
     const v=(await shot()).state.views[0]
     assert.equal(v.chosen,site)
     if(site==='noriaLip')assert(v.at.loft>8)
     await touch(key('back'));await loaded()
     assert.deepEqual((await shot()).state,src.state)
   }
   for(const [i,site] of ['stripeCamel','stripeCamel','lozengeCamel','stripeCamel','lozengeCamel','lozengeCamel','stripeCamel','stripeCamel'].entries()){
     const src=await viaBook('sancai',i)
     assert.equal((await shot()).state.views[0].chosen,site)
     await touch(key('back'));await loaded()
     assert.deepEqual((await shot()).state,src.state)
   }
   for(const [i,site] of ['lampYard','lampLeaf','lampStar','lampStar','lampYard','lampYard','lampFish','lampFish'].entries()){
     const src=await viaBook('paperLamp',i)
     assert.equal((await shot()).state.views[0].chosen,site)
     await touch(key('back'));await loaded()
     assert.deepEqual((await shot()).state,src.state)
   }
   for(const [i,site] of ['paperPulp','paperDip','paperYard','paperYard','paperPulp','paperDip','paperDry'].entries()){
     const src=await viaBook('paperMill',i)
     assert.equal((await shot()).state.views[0].chosen,site)
     await touch(key('back'));await loaded()
     assert.deepEqual((await shot()).state,src.state)
   }
   for(const [i,site] of ['operaSail','operaBend','operaBow','operaWake','operaEcho'].entries()){
     const src=await viaBook('opera',i)
     assert.equal((await shot()).state.views[0].chosen,site)
     await touch(key('back'));await loaded()
     assert.deepEqual((await shot()).state,src.state)
   }
   await page.goto(base+'#shan/opera')
   const story=loc('.shan-evidence')
   await story.waitFor()
   assert.equal(await story.getAttribute('aria-label'),'社戏小说导读')
   for(const site of ['operaSail','operaBend','operaBow','operaWake','operaEcho']){
     await touch(key('witness:'+site))
     const v=(await shot()).state.views[0]
     assert.equal(v.chosen,site)
     assert.equal(v.reading,'opera')
   }
   for(const [i,site] of ['palace','goldWater','threeHalls','palace','goldWater','threeHalls','harmony','southGate'].entries()){
     const src=await viaBook('palace',i)
     assert.equal((await shot()).state.views[0].chosen,site)
     await touch(key('back'));await loaded()
     assert.deepEqual((await shot()).state,src.state)
   }
   for(const i of [0,1,2,3,4]){
     const src=await viaBook('weave',i)
     assert.equal((await shot()).state.views[0].chosen,'loom')
     await touch(key('weft'))
     await touch(key('back'));await loaded()
     assert.deepEqual((await shot()).state,src.state)
   }
   for(const i of [3,4,5,6]){
     const src=await viaBook('huoban',i)
     await loc('.imprinting').waitFor()
     assert.equal((await shot()).state.views[0].chosen,'press')
     await touch(key('back'));await loaded()
     assert.deepEqual((await shot()).state,src.state)
   }
   for(const [id,place,target,n] of [['silk','desert','caravan',11],['bells','metal','metal',1],['canal','ferry','barge',4],['post','inn','horse',1],['south','field','spring',1]]){
     const src=await viaBook(id,0)
     const ev=loc('.shan-evidence');await ev.waitFor()
     const proof=ev.locator('.shan-facsimile')
     assert.equal(await proof.count(),n,id)
     if(imported){
       for(let i=0;i<n;i++)await proof.nth(i).locator('img[src^="blob:"]:visible').evaluate(img=>img.decode())
     }else assert.equal(await proof.locator('img[src]').count(),0,id)
     assert.equal((await shot()).state.views[0].chosen,place)
     await touch(key('witness:'+target))
     const from=await shot()
     assert.equal(from.state.views[0].chosen,target)
     assert.equal(from.state.views[0].reading,id)
     if(id==='silk'){
       await touch('.shan-facsimile'+key('entry:silk.1'))
       await loaded()
       assert.equal((await shot()).entry,1)
       await page.keyboard.press('Escape');await ev.waitFor();await next()
       assert.equal((await shot()).state.views[0].chosen,target)
     }
     await touch(key('back'))
     assert.equal((await shot()).state.views[0].chosen,place)
     await touch(key('back'));await loaded()
     assert.deepEqual((await shot()).state,src.state)
   }
   for(const [id,idx,track,place] of [['stream',0,'stream','pine'],['stream',1,'stream','pine'],['sun',0,'sun','innRain'],['pipa',2,'lute','player']]){
     const choice=await page.evaluate(id=>BOOKS[id].findIndex(a=>a.target==='lute'),id)
     const src=await viaBook(id,id==='pipa'?choice:idx)
     await loc(key('play:'+track)).waitFor()
     await page.waitForFunction(()=>Listening.isPlaying())
     assert.equal((await shot()).state.views[0].chosen,place)
     await touch(key('play:'+track))
     assert.equal(await page.evaluate(()=>Listening.isPlaying()),false)
     await touch(key('end'));await touch(key('back'));await loaded()
     assert.deepEqual((await shot()).state,src.state)
   }
   for(const i of [6,7]){
     const src=await viaBook('qingming',i)
     await page.waitForSelector('.shan-art.open')
     const art=(await shot()).state.art
     assert.equal(art.id,'qingming')
     const x=await page.evaluate(i=>BOOKS.qingming[i].focus[0],i)
     assert(Math.abs(art.x-x)<.005,`page ${i} expected ${x} got ${art.x}`)
     await touch(key('leave'));await touch(key('back'));await loaded()
     assert.deepEqual((await shot()).state,src.state)
   }
   const scroll=await viaBook('qingming',0)
   await page.waitForSelector('.shan-art.open')
   assert.equal((await shot()).state.art.id,'qingming')
   assert.equal((await shot()).state.art.full,true)
   const thumb=loc('.silk-original')
   await thumb.waitFor()
   const map=await thumb.boundingBox()
   assert(map.width>width*.6&&map.width<width&&map.height<height*.38)
   await page.mouse.move(map.x+map.width*.51,map.y+map.height*.48)
   await page.mouse.down()
   await page.mouse.move(map.x+map.width*.788,map.y+map.height*.48,{steps:5})
   await page.mouse.up()
   await next()
   const atRiver=(await shot()).state.art
   assert(atRiver.full&&Math.abs(atRiver.x-.788)<.01,JSON.stringify(atRiver))
   const cursor=await loc('.silk-original i').boundingBox()
   assert(Math.abs(cursor.x+cursor.width/2-(map.x+map.width*.788))<3)
   await thumb.press('ArrowLeft');await next()
   assert((await shot()).state.art.x<atRiver.x)
   await touch(key('wholeArt'))
   assert.equal((await shot()).state.art.full,false)
   await touch(key('leave'));await touch(key('back'));await loaded()
   assert.deepEqual((await shot()).state,scroll.state)
   const tale=await viaBook('boya',4)
   const rock=(await shot()).state.views[0]
   assert.equal(rock.chosen,'qinRock')
   assert.equal(rock.reading,'boya')
   assert.match(await loc('.shan-fragments [aria-current]').textContent(),/汤汤乎若流水/)
   await touch(key('back'));await loaded()
   assert.deepEqual((await shot()).state,tale.state)
   for(const [owner,n] of [['qin',0],['qin',2],['qin',3],['boya',5]]){
     const q=await viaBook(owner,n)
     assert.equal((await shot()).state.views[0].at.hand,'qin')
     if(owner==='qin'&&n>=2){
       // These pages now open the printed pentatonic scale. Return to the
       // actual strings before checking their open pitches.
       await loc('.five-tones[data-part="book"]').waitFor()
       await touch(key('five:off'))
       for(const [i,pitch] of ['F2','G2','A2','C3','D3'].entries()){
         await touch(key('pluck:'+(i+2)))
         assert.match(await loc('.wire-status').textContent(),new RegExp(pitch))
       }
     }
     await touch(key('release'));await loaded()
     assert.deepEqual((await shot()).state,q.state)
   }
   assert.deepEqual(errors,[])
   console.log('PASS',engine.name(),width,cases.length,'passages, 2 mural editions, 4 coil-pot links, 5 paper-cut links, 5 joinery links, 5 timber links, 5 pictograph links, 4 waterwheel links, 8 ceramic details, 8 lantern links, 4 kite details, 7 paper sources, 2 picture details, 5 opera passages, 8 palace pages, 5 weaving sources, 4 print sources, 5 histories, 4 recording links, scroll navigation, 4 instrument links and return')
 }finally{await browser.close()}
}
;(async()=>{
 await check(chromium,1300,801);await check(chromium,390,844)
 if(process.env.WEBKIT_PATH)await check(webkit,390,844)
})().catch(e=>{console.error(e);process.exitCode=1})
