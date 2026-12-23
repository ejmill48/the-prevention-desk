'use client'
import {PRACTICE_STATE_KEY,saveReaderAttempt,saveFeedback} from './practice-state'

// Only an opaque last-write ID. No lesson data, answers, balance or parallel history.
// Browser processes can release a Web Lock before localStorage changes reach peers.
const barrier=PRACTICE_STATE_KEY+':visibility'
function openReceipt():Promise<IDBDatabase>{
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open(barrier,1)
  req.onupgradeneeded=()=>req.result.createObjectStore('receipt')
  req.onsuccess=()=>resolve(req.result)
  req.onerror=req.onblocked=()=>reject(Error('Receipt storage unavailable'))
 })
}
function receipt(db:IDBDatabase,token?:string):Promise<unknown>{
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('receipt',token?'readwrite':'readonly')
  const store=tx.objectStore('receipt')
  const op=token?store.put(token,'last'):store.get('last')
  tx.oncomplete=()=>resolve(op.result)
  tx.onabort=tx.onerror=()=>reject(Error('Commit confirmation unavailable'))
 })
}
function visibleEvents():{attemptId?:string}[]{
 const envelope=JSON.parse(localStorage.getItem(PRACTICE_STATE_KEY)??'{}')
 if(envelope?.events!==undefined&&!Array.isArray(envelope.events))throw Error('Invalid practice history')
 return envelope?.events??[]
}
async function serialize<T>(token:string,write:()=>Promise<T>,success:(value:T)=>boolean):Promise<T>{
 if(!navigator.locks||!token.trim())throw Error('Safe recording unavailable')
 return navigator.locks.request(barrier,async()=>{
  const db=await openReceipt()
  try{
   const last=await receipt(db)
   let before=visibleEvents()
   if(last!==undefined){
    const due=performance.now()+3000
    for(;;){
     if(typeof last==='string'&&before.some(e=>e?.attemptId===last))break
     if(performance.now()>due)throw Error('Previous record not visible. Retry after other tabs update.')
     await new Promise(resolve=>setTimeout(resolve,30))
     before=visibleEvents()
    }
   }
   const result=await write()
   // A successful retry may be an older, already durable attempt. Never
   // replace a newer visibility receipt with the retried attempt's ID.
   const after=visibleEvents()
   const tail=after.at(-1)?.attemptId
   // A failed readback may have landed. Protect a confirmed append while
   // preserving the original uncertain result until the learner retries.
   const landed=after.length===before.length+1 && tail===token
   if(success(result)||landed){
    if(!after.some(e=>e?.attemptId===token) ||
       (last!==undefined&&!after.some(e=>e?.attemptId===last))){
     throw Error('Practice history changed. Retry after other tabs update.')
    }
    if(typeof tail==='string'&&tail.trim()&&tail!==last)await receipt(db,tail)
   }
   return result
  }finally{db.close()}
 })
}
export function recordLesson(lesson:string,track:string,id:string){
 return serialize(id,()=>saveReaderAttempt(lesson,track,id),v=>v.saved)
}
export function recordReview(scenario:string,id:string){
 return serialize(id,()=>saveFeedback(scenario,id),v=>v)
}
