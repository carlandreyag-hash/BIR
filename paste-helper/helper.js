function parseDetails(name,tin,dob){
  const data={}
  name=name.trim()
  if(name){
    const parts=name.split(',').map(v=>v.trim().replace(/\s+/g,' '))
    if(parts.length===1){
      const words=parts[0].split(' ')
      if(words.length<3 || /^(jr|sr|ii|iii|iv|v)\.?$/i.test(words.at(-1)))throw Error('Use Last Name, First Name, Middle Name. Enter suffixes separately.')
      parts.splice(0,1,words.at(-1),words.slice(0,-2).join(' '),words.at(-2))
    }
    if(parts.length<2 || parts.length>3 || !parts[0] || !parts[1]) throw Error('Use Last Name, First Name, Middle Name. Leave the middle part out if absent.')
    data.last=parts[0]
    data.first=parts[1]
    if(parts[2]) data.middle=parts[2]
  }
  if(tin.trim()){
    const digits=tin.replace(/[\s-]/g,'')
    if(!/^\d{9}$/.test(digits)) throw Error('Paste exactly nine TIN digits.')
    data.tin=digits.match(/.../g)
  }
  if(dob.trim()){
    const match=dob.trim().match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/)
    if(!match) throw Error('Use MM/DD/YYYY for the birth date.')
    const [,m,d,y]=match
    const date=new Date(+y,+m-1,+d)
    if(+y<1000 || date.getFullYear()!=+y || date.getMonth()!=+m-1 || date.getDate()!=+d || date>new Date()) throw Error('Check the birth date.')
    data.dob=[m.padStart(2,'0'),d.padStart(2,'0'),y]
  }
  return data
}
if(typeof module!=='undefined') module.exports=parseDetails
else {
 const host=document.createElement('div')
 const root=host.attachShadow({mode:'closed'})
 root.innerHTML=`
 <style>
 :host{all:initial;position:fixed;right:12px;bottom:74px;z-index:2147483646;font:15px/1.4 system-ui;color:#142853}
 *{box-sizing:border-box}
 details{border-radius:15px;background:white;box-shadow:0 5px 30px #00173744;max-height:75vh;overflow:auto}
 details[open]{width:min(345px,92vw)}
 summary,button{font:inherit;font-weight:650;cursor:pointer;border:0;padding:12px 16px}
 summary{background:#193d91;color:white}
 div{padding:14px}
 label{display:block;font-weight:600}
 input{font:inherit;width:100%;border:1px solid #9aaac5;padding:9px;border-radius:7px;margin:4px 0 10px}
 button{background:#ffcc41;border-radius:8px;color:#152f61}
 button+button{background:#edf2fb}
 p{margin:0 0 12px;font-size:13px}
 output{display:block;margin-top:9px;white-space:pre-line;overflow-wrap:anywhere}
 </style>
 <details><summary>Paste details · v1.3</summary><div>
 <p>Paste a full name into First Name. The last two words become middle and last name. For compound names use Last, First, Middle.</p>
 <p>Independent helper · Start with a blank Individual form. Paste any of the fields below.</p>
 <label>Full name<input autocomplete="off" spellcheck="false" placeholder="Last Name, First Name, Middle Name"></label>
 <label>TIN<input autocomplete="off" inputmode="numeric" placeholder="123456789 or 123-456-789"></label>
 <label>Date of birth<input autocomplete="off" placeholder="MM/DD/YYYY"></label>
 <button>Fill ORUS fields</button> <button>Clear helper</button>
 <output aria-live="polite"></output>
 </div></details>`
 const inputs=[...root.querySelectorAll('input')]
 const [fill,clear]=root.querySelectorAll('button')
 const out=root.querySelector('output')
 const read=()=>parseDetails(...inputs.map(el=>el.value))
 function reset(){inputs.forEach(el=>el.value='');out.textContent='';root.querySelector('details').open=false}
 clear.onclick=reset
 root.oninput=()=>{try{
   const a=read()
   out.textContent=[a.last && 'Last: '+a.last,a.first && 'First: '+a.first,a.middle && 'Middle: '+a.middle,a.tin?.join('-'),a.dob?.join('/')].filter(Boolean).join('\n')
 }catch(e){out.textContent=e.message}}
 function fields(scope){
   const list=[]
   for(const el of scope.querySelectorAll('*')){
     if(el===host)continue; if(el.shadowRoot) list.push(...fields(el.shadowRoot))
     if(el.localName==='input' && ['text','tel','number','date',''].includes(el.type) && el.getClientRects().length && getComputedStyle(el).visibility==='visible') list.push(el)
   }
   return list
 }
 function describe(el){
   const attrs=x=>['placeholder','name','id','aria-label','formcontrolname','label'].map(k=>x.getAttribute(k)||'').join(' ')
   const container=el.getRootNode().host || el
   const row=container.closest('ion-item,mat-form-field,.form-group,label')
   return [attrs(el),attrs(container),...[...el.labels||[]].map(l=>l.textContent),row?.textContent,container.parentElement?.querySelector(':scope > label,:scope > ion-label')?.textContent].join(' ').toLowerCase().replace(/[^a-z#]/g,'')
 }
 function nameField(el){
   const id=describe(el)
   const matches=['first','middle','last'].filter(key=>id.includes(key+'name'))
   if(matches.length===1)return matches[0]
   const container=el.getRootNode().host || el
   const row=container.closest('ion-item,mat-form-field,.form-group,label') || container.parentElement
   if(!row || row.querySelectorAll("input").length>1)return undefined
   return row?.textContent.trim().match(/^(first|middle|last)\s*name\b/i)?.[1].toLowerCase()
 }
 function pasteName(event,all,target,raw){
   if(nameField(target)!=='first' || (!raw.includes(',') && raw.split(/\s+/).length<3))return false
   event.preventDefault()
   event.stopImmediatePropagation()
   try{
     const parsed=parseDetails(raw,'','')
     const jobs=[]
     for(const key of ['first','middle','last']){
       const matches=all.filter(el=>nameField(el)===key)
       if(!parsed[key] && !matches.some(el=>el.value))continue
       const el=matches[0]
       if(matches.length!==1 || !parsed[key] || el.disabled || el.readOnly ||
           (el.maxLength>0 && parsed[key].length>el.maxLength) ||
           (el.value && el.value!==parsed[key] && !(el===target && el.selectionStart===0 && el.selectionEnd===el.value.length))){
         throw Error('Check the '+key+' name field. Start with blank, editable name fields and try again.')
       }
       jobs.push([el,parsed[key]])
     }
     for(const [el,value] of jobs){el.focus();writeField(el,value);el.blur()}
     if(jobs.some(([el,value])=>el.value!==value))throw Error('Check the name fields. ORUS changed a pasted value.')
   }catch(error){
     root.querySelector('details').open=true
     out.textContent=error.message
   }
   return true
 }
 function onVerification(){
   return /tinverification/i.test((location.pathname+location.hash).replace(/[-_\/]/g,''))
 }
 function tinFields(all,target){
   const marked=all.filter(el=>/###/.test(describe(el)) || (el.maxLength===3 && /tin|taxpayeridentification/.test(describe(el))))
   const candidates=marked.length>=3 ? marked : all.filter(el=>marked.includes(el) || el.maxLength===3)
   if(target && !candidates.includes(target))return []
   if(target && candidates.length>3){
     for(let node=target.parentElement || target.getRootNode().host;node;node=node.parentElement || node.getRootNode().host){
       const local=candidates.filter(el=>node.contains(el) || (el.getRootNode().host && node.contains(el.getRootNode().host)))
       if(local.length===3)return local
       if(local.length>3)break
     }
   }
   return candidates
 }
 function writeField(el,value){
   Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el,value)
   el.dispatchEvent(new Event('input',{bubbles:true,composed:true}))
   el.dispatchEvent(new Event('change',{bubbles:true,composed:true}))
 }
 window.addEventListener('paste',event=>{
   if(!onVerification())return
   const target=event.composedPath()[0]
   if(!(target instanceof HTMLInputElement))return
   const raw=event.clipboardData?.getData('text/plain')?.trim()
   if(!raw || /^\d{1,3}$/.test(raw))return
   const all=fields(document)
   if(pasteName(event,all,target,raw))return
   const group=tinFields(all,target)
   if(!group.length)return
   event.preventDefault()
   event.stopImmediatePropagation()
   if(group.length!==3 || group.some(el=>el.disabled || el.readOnly)){
     root.querySelector('details').open=true
     out.textContent='Could not identify three editable TIN boxes. Found '+group.length+' candidate fields.'
     return
   }
   const digits=raw.replace(/[\s-]/g,'')
   if(!/^\d{9}$/.test(digits)){
     root.querySelector('details').open=true
     out.textContent='Paste a nine-digit TIN. No boxes were changed.'
     return
   }
   const chunks=digits.match(/.../g)
   group.forEach((el,i)=>{el.focus();writeField(el,chunks[i])})
   group[2].focus()
   if(group.some((el,i)=>el.value!==chunks[i])){
     root.querySelector('details').open=true
     out.textContent='Check all three TIN boxes. The form did not retain every digit.'
   }else if(out.textContent.startsWith('Paste a nine-digit'))out.textContent=''
 },true)
 fill.onclick=()=>{
  try{
   const a=read()
   if(!Object.keys(a).length) throw Error('Paste a name, TIN or birth date first.')
   const all=fields(document)
   const jobs=[],issues=[]
   function queue(group,values,label){
     if(group.length!==values.length || group.some((el,i)=>el.disabled || el.readOnly || (el.value && el.value!==values[i]) || (el.maxLength>0 && values[i].length>el.maxLength) || jobs.some(j=>j[0]===el))){
       issues.push(label);return
     }
     group.forEach((el,i)=>jobs.push([el,values[i],label]))
   }
   for(const key of ['last','first','middle']) if(a[key])queue(all.filter(el=>nameField(el)===key),[a[key]],key+' name')
   if(a.tin){
     const group=tinFields(all)
     queue(group,a.tin,'TIN')
   }
   if(a.dob){
     const group=all.filter(el=>/dateofbirth|birthdate|dob|mmddyyyy/.test(describe(el)))
     const [m,d,y]=a.dob
     queue(group,[group[0]?.type==='date'?[y,m,d].join('-'):a.dob.join('/')],'birth date')
   }
   for(const [el,value,label] of jobs){
     if(el.value===value)continue
     el.focus()
     writeField(el,value)
     el.blur()
     if(el.value!==value)issues.push(label)
   }
   out.textContent=(issues.length?'Check or enter manually: '+[...new Set(issues)].join(', ')+'. ':'')+'Review all fields in ORUS before verifying. Nothing was submitted.'
  }catch(e){out.textContent=e.message}
 }
 function sync(){
   if(!document.body)return
   if(onVerification()){
     if(!host.isConnected)document.body.append(host)
   }else if(host.isConnected){reset();host.remove()}
 }
 sync()
 document.addEventListener('DOMContentLoaded',sync)
 setInterval(sync,800)
 window.addEventListener('pagehide',reset)
}




