// Queue only the last local control while the initial React tree is loading.
// An unrelated click, scrolling away or leaving the route cancels the request.
export const intentScript = `(()=>{
  let mode
  try { mode = localStorage.getItem('aseel-theme') } catch {}
  document.documentElement.dataset.theme = mode === 'dark' || (mode !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light'
  let action,feedback
  function clear(){
    feedback?.cancel()
    action=feedback=undefined
  }
  function hold(event){
    clear()
    if (event.button || event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
    const el=event.target.closest?.('button[data-quick]')
    if(!el||el.disabled||el.form) return
    event.stopImmediatePropagation()
    event.preventDefault()
    action = {el,url:location.href}
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      feedback=el.animate?.([{opacity:.64},{opacity:1}],{duration:580,iterations:Infinity,direction:'alternate'})
  }
  const cancel=['pagehide','wheel','touchmove','popstate','keydown']
  document.addEventListener('click',hold,true)
  for(const name of cancel) window.addEventListener(name,clear,{capture:true,passive:true})
  window.__aseelReady=()=>{
    document.removeEventListener('click',hold,true)
    for(const name of cancel) window.removeEventListener(name,clear,true)
    delete window.__aseelReady
    const queued=action
    clear()
    if(!queued||queued.url!==location.href||!queued.el.isConnected) return
    const box=queued.el.getBoundingClientRect()
    if(box.bottom>0 && box.top<innerHeight && box.width) return queued.el
  }
})()`