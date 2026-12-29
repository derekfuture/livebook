// The original room, its pose and the reader's place stay mounted behind the study.
window.ShanStudy=(()=>{
 'use strict'
 let current
 function open(kind,sound){
   if(current?.open)return
   const [title,place,make]={
     jacket:['印一张书衣','印案',window.ShanJacket],
     weft:['窗边的座垫','织机',window.ShanWeftStudy],
     stencil:['蓝印花布','染坊',window.ShanIndigoStudy]
   }[kind]
   const d=document.createElement('dialog')
   current=d
   d.className='shan-study'
   d.setAttribute('aria-labelledby','study-name')
   d.innerHTML='<header><strong id="study-name">'+title+'</strong>'+
     '<span>当代习作</span><button type="button" data-back autofocus>回到'+place+'</button></header><div class="study-sheet"></div>'
   d.querySelector('[data-back]').onclick=()=>d.close()
   d.onkeydown=d.onkeyup=e=>e.stopPropagation()
   document.body.append(d)
   d.showModal()
   const clear=make(d.lastElementChild,sound)
   d.onclose=()=>{
     clear?.()
     d.remove()
     if(current===d)current=null
   }
   return d
 }
 function dismiss(){if(current?.open)current.close()}
 return {open,dismiss}
})()
