// A source can be changed without changing the viewer's position in the landscape.
window.ShanHistoryLeaves=function(body,mark,work,label,pages,decorate){
   'use strict'
   const section=document.createElement('section')
   section.className='history-leaves '+work+'-reading'
   const nav=document.createElement('div'),leaf=document.createElement('div')
   nav.setAttribute('role','group');nav.setAttribute('aria-label',label)
   leaf.setAttribute('aria-live','polite')
   section.append(nav,leaf)
   function open(id){
     section.dataset.passage=body.dataset[work]=id
     const [,words,links]=pages[id]
     for(const b of nav.children)b.setAttribute('aria-pressed',String(b.dataset[work+'Leaf']===id))
     leaf.innerHTML=words
     const refs=document.createElement('div')
     refs.className='south-pages'
     for(const [n,title] of links){
       const b=document.createElement('button')
       b.dataset.shan='entry:'+(typeof n==='number'?work+'.'+n:n)
       b.textContent=title;refs.append(b)
     }
     leaf.append(refs)
     decorate?.(leaf,id)
     body.scrollTop=0
   }
   for(const [id,[name]] of Object.entries(pages)){
     const b=document.createElement('button')
     b.type='button';b.dataset[work+'Leaf']=id;b.textContent=name
     b.onclick=()=>open(id)
     nav.append(b)
   }
   const choice=mark?.passage||mark?.[work]
   open(Object.hasOwn(pages,choice)?choice:Object.keys(pages)[0])
   return section
}
