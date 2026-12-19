const key = import.meta.env.VITE_POSTHOG_KEY
const host = import.meta.env.VITE_POSTHOG_HOST || 'https://us.i.posthog.com'
const id = globalThis.crypto?.randomUUID?.()
const query = new URLSearchParams(location.search)
const tag = query.get('utm_source') || query.get('ref') || query.get('source')
const source = ['github','linkedin','tsenta','newsletter','google','twitter','producthunt','email'].includes(tag || '') ? tag : tag ? 'other' : undefined

export function track(event:string, data = {}) {
  if (!id || !key?.startsWith('phc_')) return
  void fetch(host+'/i/v0/e/', {
    method:'POST', credentials:'omit', referrerPolicy:'no-referrer', keepalive:true,
    body:JSON.stringify({api_key:key,event,properties:{distinct_id:id,$process_person_profile:false,$ip:null,source,...data}})
  }).catch(()=>{})
}
