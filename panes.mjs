// Self-contained layout helpers for the existing desktop bridge. No application data is read.
export function sidebarBounds() {
  const left = document.querySelector('[class*="_sidebarCol"]');
  const right = document.querySelector('[data-rightbar-col]');
  const frame = right?.parentElement || left?.parentElement;
  const rect = el => {
    if (!el) return null;
    const {left:x,top:y,width,height} = el.getBoundingClientRect();
    return width >= 1 && height >= 1 ? {x,y,width,height} : null;
  };
  if (!frame || document.documentElement.hasAttribute('data-fullscreen') ||
      frame.matches('[data-rightbar-fullscreen],[data-sidebar-drawer]') ||
      !matchMedia('(min-width: 760px) and (forced-colors: none)').matches) return [null,null];
  const dock = right?.querySelector('[data-sidebar-right-session]:not([hidden]) [data-sidebar-right-panel="push"][data-sidebar-right-open]');
  return [frame.hasAttribute('data-sidebar-collapsed') ? null : rect(left),
    dock && !frame.hasAttribute('data-rightbar-collapsed') ? rect(right) : null];
}

export function observeBounds() {
  return new Promise(resolve => {
    const left = document.querySelector('[class*="_sidebarCol"]');
    const right = document.querySelector('[data-rightbar-col]');
    const frame = right?.parentElement || left?.parentElement;
    let initial = true;
    const resize = new ResizeObserver(() => { if (initial) initial = false; else finish(); });
    const change = new MutationObserver(finish);
    const timeout = setTimeout(() => finish(false), frame ? 10000 : 500);
    function finish(changed=true) {
      clearTimeout(timeout); resize.disconnect(); change.disconnect(); resolve(Boolean(changed));
    }
    for (const el of [left,right]) if (el) resize.observe(el);
    if (frame) change.observe(frame, {childList:true,attributes:true,attributeFilter:['data-rightbar-fullscreen','data-rightbar-collapsed','data-sidebar-collapsed','data-sidebar-drawer','data-animating','data-dragging']});
    if (frame?.parentElement) change.observe(frame.parentElement,{childList:true});
    if (right) change.observe(right,{subtree:true,attributes:true,attributeFilter:['data-sidebar-right-open','data-sidebar-right-panel','hidden']});
    change.observe(document.documentElement,{attributes:true,attributeFilter:['data-fullscreen']});
  });
}

export function createPanes(glass,win) {
  const ids = [], last = [null,null];
  let enabled = [false,false];
  const close = () => {
    for (const id of ids.splice(0)) { try { glass.detach(id); } catch {} }
  };
  const empty = () => ({x:0,y:0,width:0,height:0,contentHeight:win.getContentSize()[1]});
  try {
    for (let i=0;i<2;i++) {
      const id = glass.attach(win.getNativeWindowHandle(), empty());
      if (!id) throw new Error('Cannot attach sidebar '+i);
      ids.push(id);
    }
  } catch (e) { close(); throw e; }
  function configure(sides,style,tint) {
    enabled = sides;
    ids.forEach((id,i) => {
      glass.setStyle(id,style);
      glass.setTint(id,...(tint || [0,0,0,0]));
      if (!enabled[i]) { glass.setRect(id,empty()); last[i]=null; }
    });
  }
  function paint(rects,zoom) {
    const visible = [false,false];
    ids.forEach((id,i) => {
      const r = enabled[i] && rects?.[i];
      const next = empty();
      if (r && [r.x,r.y,r.width,r.height,zoom].every(Number.isFinite) && r.width>0 && r.height>0 && zoom>0) {
        Object.assign(next,{x:r.x*zoom,y:r.y*zoom,width:r.width*zoom,height:r.height*zoom});
        visible[i]=true;
      }
      if (!last[i] || Object.keys(next).some(k=>last[i][k]!==next[k])) {
        glass.setRect(id,next); last[i]=next;
      }
    });
    return visible;
  }
  return {ids,last,configure,paint,close};
}
