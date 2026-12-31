window.__ModuleLoader__.load({
  id: 'dsh-prism-glass-rail',
  factory(require) {
    const React = require('react');
    // Clear sidebar while the native Liquid Glass pane is attached. inject.mjs marks the document
    // with data-prism-glass="on" from the Electron main process; the pane (native/glass.mm) sits
    // under the web contents and owns the glass. When the plugin is disabled the attribute goes
    // away and DSH's sidebar styling returns untouched.
    const css = `
    @media (min-width: 760px) and (forced-colors: none) {
      html[data-platform="darwin"][data-prism-glass="on"]:not([data-fullscreen]):has([data-slot="sidebar"]) {
        /* Let the native glass through, not the document's solid fill. */
        &, & body, & [class*="_frame"]:has(> [class*="_sidebarCol"]) {
          background-color: transparent !important;
        }
        & [class*="_frame"] > [class*="_sidebarCol"], & [data-slot="sidebar"], & [data-slot="sidebar"] > div {
          --dsw-specific-sidebar-fill: transparent !important;
          background: transparent !important;
        }
        /* Text sits on whatever the glass shows; a faint shadow keeps it readable over bright backdrops. */
        & [data-slot="sidebar"] :is(button, [role="treeitem"], [data-sidebar-workspace-header], a, span) {
          text-shadow: 0 1px 2px #0009;
        }
        /* Only the pane's edge: a cold bevel toward the content. */
        & [data-slot="sidebar"] > div:has([data-sidebar-scrollport]) {
          position: relative;
          isolation: isolate;
          box-shadow: inset -1px 0 #bce6ff1a;
          --muted-foreground: color-mix(in srgb, var(--foreground) 72%, transparent);
          &::before, &::after { content: none; }
        }
        & [data-slot="sidebar.session.action"] button {
          background: linear-gradient(170deg,#ffffff14,transparent),color-mix(in srgb,var(--foreground) 7%,transparent) !important;
          box-shadow: inset 0 0 0 1px #ffffff18, inset 0 1px #ffffff18, 0 2px 6px #0000000a !important;
          border-radius: 12px !important;
        }
        & [data-slot="sidebar.session.action"] button:hover {
          background-color: color-mix(in srgb,var(--foreground) 14%,transparent) !important;
        }
        & [data-slot="sidebar"] [data-row-key^="session:"][class*="_selected"] {
          background: color-mix(in srgb,var(--foreground) 10%,transparent) !important;
          border-radius: 10px !important;
        }
      }
    }`;
    const h = React.createElement;
    const defaults = {enabled:true,left:true,right:true,style:'clear',tint:35,auroraLeft:true,auroraRight:true,follow:true,height:35,intensity:30,speed:1,fps:24,lowPower:false,still:false,
      particleMode:'mixed',starDensity:25,starLight:35,twinkle:1,glyphDensity:20,glyphLight:25,waveSpeed:1,interactive:true,reactive:false};
    const rightCSS = `
      @media (min-width:760px) and (forced-colors:none) {
        html[data-platform="darwin"][data-prism-glass-right="on"]:not([data-fullscreen]) {
          &, & body {background-color:transparent!important}
          & [data-rightbar-col] {
            background:color-mix(in srgb,var(--dsw-alias-bg-base) 16%,transparent)!important;
            box-shadow:inset 1px 0 var(--dsw-alias-border-l1);
          }
          & [data-sidebar-right-panel="push"][data-sidebar-right-open] {
            & [data-dockkit-host="dock"] > [class*="_tabHost"], & [data-dockkit-empty] [class*="_emptyTabHost"], & [data-dockkit-empty][class*="_emptyTabHost"] {background:transparent!important}
            & [data-dockkit-host="dock"] [data-files-navigator]:not([data-files-navigator-mode]) {background:transparent!important}
            & [data-dockkit-host="dock"] [data-files-navigator-mode="fill"] {background:color-mix(in srgb,var(--dsw-alias-bg-base) 18%,transparent)!important}
            & [data-dockkit-host="dock"] [data-sidebar-right-tab]:is(:has(.xterm),:has(webview),:has([data-code-viewer])) {background:var(--dsw-alias-bg-base)}
          }
        }
      }`;
    function auroraCSS(v,hidden) {
      if (!v.intensity) return '';
      const left = 'html[data-platform="darwin"][data-prism-glass="on"]:not([data-fullscreen]) [data-slot="sidebar"] > div:has([data-sidebar-scrollport])::before';
      const right = 'html[data-platform="darwin"][data-prism-glass-right="on"]:not([data-fullscreen]) [data-rightbar-col]::before';
      const selectors = [v.left && v.auroraLeft && left,v.right && v.auroraRight && right].filter(Boolean);
      if (!selectors.length) return '';
      const duration = [0,24,16,10][v.speed] || 24;
      const frames = duration * (v.lowPower ? 12 : v.fps);
      // A common document timeline. Changing from one pane to two restarts both in phase.
      const keyframes = name => `@keyframes ${name}{
        0%,100%{transform:scaleY(.85);opacity:var(--pg-level)}
        33%{transform:scaleY(1);opacity:calc(var(--pg-level) * .86)}
        67%{transform:scaleY(.92);opacity:calc(var(--pg-level) * .96)}
      }`;
      const both = selectors.map(s=>s.replace('html','html[data-prism-glass="on"][data-prism-glass-right="on"]')).join(',');
      return `@media (min-width:760px) and (forced-colors:none) {
        ${selectors.join(',')} {
          --pg-base:${v.follow?'var(--primary,var(--dsw-alias-brand-primary))':'#5798ff'};
          --pg-ice:color-mix(in oklab,var(--pg-base) 36%,#64fff0);
          --pg-violet:color-mix(in oklab,var(--pg-base) 40%,${v.follow?'var(--ag-prism-iris,#b082ff)':'#b082ff'});
          --pg-level:${v.intensity/100};
          content:''!important;position:absolute!important;pointer-events:none!important;
          left:0;right:0;bottom:0;top:auto;width:100%;height:${v.height}%;
          opacity:var(--pg-level);transform-origin:50% 100%;
          mask-image:linear-gradient(to top,black 0%,#000e 28%,transparent 100%);
          background:
            radial-gradient(ellipse 30% 88% at 20% 97%,var(--pg-ice),transparent 94%),
            radial-gradient(ellipse 42% 115% at 78% 108%,var(--pg-violet),transparent 86%),
            radial-gradient(ellipse 80% 75% at 48% 100%,var(--pg-base),transparent 95%),
            linear-gradient(0deg,var(--pg-base),transparent 68%);
        }
        ${left}{z-index:-1}
        ${right}{z-index:0}
        ${v.still ? '' : `@media (prefers-reduced-motion:no-preference) {
          ${keyframes('pgSolo')} ${keyframes('pgPair')}
          ${selectors.join(',')}{animation:pgSolo ${duration}s steps(${frames/3}) infinite;animation-play-state:${hidden?'paused':'running'}}
          ${both}{animation-name:pgPair}
        }`}
      }`;
    }
    function Effects({form}) {
      const state = React.useSyncExternalStore(fn=>form.subscribe(fn),()=>form.getSnapshot());
      const [hidden,setHidden] = React.useState(false);
      React.useEffect(()=>{
        if (typeof document==='undefined' || !document.addEventListener) return;
        const sync = ()=>setHidden(document.hidden || !document.hasFocus());
        const events=[[document,'visibilitychange'],[window,'blur'],[window,'focus']];
        sync();for(const [target,key] of events)target.addEventListener(key,sync);
        return ()=>{for(const [target,key] of events)target.removeEventListener(key,sync);};
      },[]);
      const sheet=React.useRef(null);
      const v = React.useMemo(()=>({...defaults,...state.value}),[state.value]);
      React.useEffect(()=>{
        const doc=sheet.current?.ownerDocument;
        if(!doc || !v.enabled || !v.intensity || v.particleMode==='off' || state.status!=='ready' ||
          !(v.left && v.auroraLeft || v.right && v.auroraRight)) return;
        try { return startSky(doc,v); } catch(e) { console.warn('Stardust unavailable',e); }
      },[v,state.status]);
      if (!v.enabled || state.status!=='ready') return null;
      return h('style',{ref:sheet},(v.left?css:'')+(v.right?rightCSS:'')+auroraCSS(v,hidden));
    }
    // One bounded 2D layer per visible rail. The background remains usable without Canvas.
    function startSky(doc,v) {
      const win = doc.defaultView, root = doc.documentElement;
      const reduced = win.matchMedia('(prefers-reduced-motion: reduce)');
      const eligible = win.matchMedia('(min-width:760px) and (forced-colors:none)');
      const surfaces = new Map();
      const stars = v.particleMode!=='glyphs' && v.starDensity>0 && v.starLight>0;
      const glyphs = v.particleMode!=='stars' && v.glyphDensity>0 && v.glyphLight>0;
      if (!stars && !glyphs) return;
      const fps=v.lowPower?12:v.fps;
      let busyUntil=0, idleAt=win.performance.now()+5000, deadline=0;
      let raf=0, timer=0, last=0, elapsed=0, disposed=false, active=false, session=null;
      let still = v.still || reduced.matches;
      const pause = () => doc.hidden || !doc.hasFocus();
      const random = seed => () => ((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
      const symbols = ['·',':','+','×','∙','∗','⋯','⁝'];
      function size(s) {
        const w=s.node.clientWidth, h=s.node.clientHeight;
        if (!w || !h) {s.w=0; return;}
        const ratio=Math.min(win.devicePixelRatio||1,v.lowPower?1:2,Math.sqrt(1400000/(w*h)));
        const c=s.canvas;
        const color=win.getComputedStyle(c).color;
        if(s.w===w && s.h===h && s.ratio===ratio && color===s.color)return;
        s.w=w; s.h=h; s.ratio=ratio;
        c.width=Math.round(w*ratio); c.height=Math.round(h*ratio);
        s.ctx.setTransform(ratio,0,0,ratio,0,0);
        const rng=random(s.left?8107:2903);
        const budget=v.lowPower ? .65 : 1;
        const count=stars?Math.min(260,Math.round(w*h*v.starDensity*budget/82000)):0;
        s.points=Array.from({length:count},(_,i)=>({x:rng()*w,y:rng()*h,phase:rng()*6.283,rate:.55+rng()*.85,r:.45+rng()**3*1.1,flare:i%14===3}));
        s.cells=[];
        if (glyphs) {
          const band=h*v.height/100;
          const step=Math.max(10,Math.sqrt(w*band/2300));
          for(let y=9;y<band && s.cells.length<900;y+=step*1.35) for(let x=7;x<w && s.cells.length<900;x+=step) {
            if (rng()<v.glyphDensity*.013*budget) s.cells.push({x,y,g:Math.floor(rng()*symbols.length),fade:Math.pow(1-y/band,.62)});
          }
        }
        if(color===s.color)return;
        s.color=color;
        const atlas=s.atlas;
        atlas.width=32*symbols.length;atlas.height=32;
        const ink=atlas.getContext('2d');
        ink.font='bold 22px monospace'; ink.textAlign='center'; ink.textBaseline='middle';
        ink.fillStyle=color;
        symbols.forEach((g,i)=>ink.fillText(g,i*32+16,16));
        s.ink=ink.fillStyle;
      }
      function paint(s,t) {
        const {w,h,ctx:g,pointer,waves}=s;
        if (!w) return;
        g.clearRect(0,0,w,h); g.fillStyle=s.ink;
        while(waves.length && t-waves[0].t>2.6) waves.shift();
        const boost=active?1.3:1;
        const waveAt=(x,y)=>{
          if(!waves.length)return 0;
          let value=0;
          for (const a of waves) {
            const age=t-a.t;
            const dx=x-a.x,dy=y-a.y,radius=age*245, d2=dx*dx+dy*dy;
            if(d2>(radius+120)**2 || (radius>120 && d2<(radius-120)**2))continue;
            const distance=Math.sqrt(d2)-radius;
            value+=Math.exp(-distance*distance/1250)*(1-age/2.6);
          }
          return value;
        };
        for(const p of s.points) {
          const phase=p.phase+t*p.rate*v.twinkle;
          const x=p.x+Math.sin(phase*.22)*2, y=p.y+Math.cos(phase*.24)*3;
          const bright=.43+.57*(.5+.5*Math.sin(phase))**2;
          const hover=pointer?Math.max(0,1-Math.hypot(pointer.x-x,pointer.y-y)/78):0;
          const energy=bright*(.55+.65*y/h)*boost+hover+waveAt(x,y);
          const r=p.flare?1.1:p.r;
          g.globalAlpha=Math.min(.6-.15*Math.max(0,(v.starDensity-25)/75),v.starLight/100*energy*(p.flare?1.7:1.18));
          g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
          if(p.flare) {
            const d=2.5+bright*2;
            g.beginPath();g.moveTo(x-d,y);g.lineTo(x-.65,y-.65);g.lineTo(x,y-d*1.25);g.lineTo(x+.65,y-.65);g.lineTo(x+d,y);g.lineTo(x+.65,y+.65);g.lineTo(x,y+d*1.25);g.lineTo(x-.65,y+.65);g.fill();
          }
        }
        const time=t*v.waveSpeed;
        for(const p of s.cells) {
          const x=p.x,y=h-p.y;
          const phase=p.y*.072+Math.sin(x*.021-time*.42)*1.35+x*.008-time*.83;
          const crest=(.5+.5*Math.cos(phase))**3;
          const pulse=waveAt(x,y)+(pointer ? .42*Math.max(0,1-Math.hypot(pointer.x-x,pointer.y-y)/74) : 0);
          g.globalAlpha=Math.min(.43-.15*Math.max(0,(v.glyphDensity-20)/80),v.glyphLight/100*p.fade*((.18+1.43*crest)*boost+2*pulse));
          const symbol=(p.g+Math.floor(phase/6.283)+800000)%symbols.length;
          g.drawImage(s.atlas,symbol*32,0,32,32,x-8,y-8-3*crest-4*pulse,16,16);
        }
        // Short-lived expanding front, including when the click is above the aurora.
        for(const a of waves) {
          const age=t-a.t, radius=age*245;
          const n=Math.min(110,Math.ceil(radius*.42));
          g.globalAlpha=Math.min(.38,.26*(glyphs?v.glyphLight:v.starLight)/35)*(1-age/2.6);
          for(let i=0;i<n;i++) {
            const theta=6.283*i/n,x=a.x+radius*Math.cos(theta),y=a.y+radius*Math.sin(theta);
            if(x<0||x>w||y<0||y>h) continue;
            if(glyphs) g.drawImage(s.atlas,(i%4)*32,0,32,32,x-8,y-8,16,16);
            else g.fillRect(x,y,1.5,1.5);
          }
        }
        g.globalAlpha=1;
      }
      function stop(){win.clearTimeout(timer);win.cancelAnimationFrame(raf);timer=raf=last=deadline=0;}
      function wake(duration=450){
        if(still || disposed || pause())return;
        const now=win.performance.now();
        busyUntil=now+duration;idleAt=now+5000;
        if(timer && deadline-now>1000/fps){win.clearTimeout(timer);timer=0;deadline=0;raf=win.requestAnimationFrame(frame);}
      }
      function draw(){for(const s of surfaces.values())paint(s,elapsed);}
      function frame(now) {
        raf=0;
        if(disposed || still || pause() || !surfaces.size) return;
        if(last) elapsed+=Math.min(.15,(now-last)/1000);
        last=now;draw();
        const idleRate=v.lowPower?6:8;
        const rate=now<busyUntil || active ? fps : now<idleAt ? Math.min(24,fps) : idleRate;
        const period=1000/rate;
        deadline=Math.max(now+period*.5,Math.min(now,deadline||now)+period);
        timer=win.setTimeout(()=>{timer=0;raf=win.requestAnimationFrame(frame);},Math.max(0,deadline-win.performance.now()-7));
      }
      function resume(){stop();if(!disposed && !still && !pause() && surfaces.size) raf=win.requestAnimationFrame(frame);}
      function pulse(s,x,y){
        if(still||pause()) return;
        wake(2600);
        if(s.waves.length>=3)s.waves.shift();
        s.waves.push({x,y,t:elapsed});
      }
      function mount(node,left) {
        const canvas=doc.createElement('canvas');
        canvas.setAttribute('aria-hidden','true'); canvas.dataset.pgSky=left?'left':'right';
        const base=v.follow?'var(--primary,var(--dsw-alias-brand-primary))':'#79adff';
        canvas.style.cssText=`position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none!important;z-index:${left?-1:0};color:color-mix(in oklab,${base} 32%,light-dark(#214369,#e2fcff));`;
        const ctx=canvas.getContext('2d'); if(!ctx)return;
        const s={node,canvas,ctx,left,atlas:doc.createElement('canvas'),waves:[],pointer:null};
        const point=e=>{const r=node.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top};};
        const move=e=>{if(!still){wake();s.pointer=point(e);}};
        const leave=()=>{s.pointer=null;};
        const click=e=>{const p=point(e);pulse(s,p.x,p.y);};
        const observer=new win.ResizeObserver(()=>{if(!disposed && canvas.isConnected){size(s);paint(s,elapsed);}});
        s.close=()=>{
          observer.disconnect();node.removeEventListener('pointermove',move);node.removeEventListener('pointerleave',leave);node.removeEventListener('click',click,true);
          canvas.remove();canvas.width=s.atlas.width=0;
        };
        surfaces.set(left,s);node.prepend(canvas);
        if(v.interactive){node.addEventListener('pointermove',move,{passive:true});node.addEventListener('pointerleave',leave);node.addEventListener('click',click,true);}
        observer.observe(node);size(s);
      }
      function sync(){
        if(disposed)return;
        still=v.still || reduced.matches;
        mounts.disconnect();
        const ok=eligible.matches && !root.hasAttribute('data-fullscreen');
        for(const left of [true,false]) {
          const on=left?v.left && v.auroraLeft && root.dataset.prismGlass==='on':v.right && v.auroraRight && root.dataset.prismGlassRight==='on';
          const node=ok && on && doc.querySelector(left?'[data-slot="sidebar"] > div:has([data-sidebar-scrollport])':'[data-rightbar-col]');
          const old=surfaces.get(left);
          if(old && (old.node!==node || !old.canvas.isConnected)){old.close();surfaces.delete(left);}
          if(node && !surfaces.has(left)) mount(node,left);
          else if(node) size(surfaces.get(left));
          if(node?.parentElement)mounts.observe(node.parentElement,{childList:true});
        }
        draw();resume();
      }
      function activity(){
        if(disposed || still || pause()) return;
        const current=Array.from(doc.querySelectorAll('[data-conversation-content][data-prism-field-state]')).find(n=>n.getClientRects().length);
        const key=current?.dataset.conversationSession || current;
        const next=!!current && (current.dataset.prismRunning==='true'||['thinking','running'].includes(current.dataset.prismFieldState));
        if(key && session && ((v.interactive && key!==session) || (v.reactive && active && !next && key===session))) {
          for(const s of surfaces.values()) pulse(s,s.w*.5,s.h*.9);
        }
        session=key;active=v.reactive && next;
      }
      const observer=new win.MutationObserver(sync);
      const mounts=new win.MutationObserver(()=>{
        if([...surfaces.values()].some(s=>!s.canvas.isConnected))sync();
      });
      const statusObserver=new win.MutationObserver(()=>{if(surfaces.size)activity();});
      function close(){
        disposed=true;stop();observer.disconnect();mounts.disconnect();statusObserver.disconnect();win.clearInterval(heartbeat);
        for(const s of surfaces.values())s.close();surfaces.clear();
        for(const [target,event,fn] of events)target.removeEventListener(event,fn);
      }
      function restore(){if(!pause()){sync();if(v.interactive||v.reactive)activity();}else stop();}
      const events=[[doc,'visibilitychange',restore],[win,'focus',restore],[win,'blur',stop],[reduced,'change',sync],[eligible,'change',sync]];
      const heartbeat=win.setInterval(()=>{
        if(pause())return;
        if([...surfaces.values()].some(s=>!s.canvas.isConnected) || (eligible.matches && !root.hasAttribute('data-fullscreen') && (
          (!surfaces.has(true)&&v.left&&v.auroraLeft&&root.dataset.prismGlass==='on') ||
          (!surfaces.has(false)&&v.right&&v.auroraRight&&root.dataset.prismGlassRight==='on'))))sync();
        if(surfaces.size && (v.interactive||v.reactive))activity();
      },5000);
      try {
        for(const [target,event,fn] of events)target.addEventListener(event,fn);
        observer.observe(root,{attributes:true,attributeFilter:['data-prism-glass','data-prism-glass-right','data-fullscreen','data-prism-theme','data-ag-cs-theme']});
        if(v.interactive||v.reactive)statusObserver.observe(root,{subtree:true,attributes:true,attributeFilter:['data-conversation-session','data-prism-field-state','data-prism-running']});
        sync();return close;
      } catch(e){close();console.warn('Aurora overlay unavailable',e);}
    }
    const copy = {
      zh: {
        glass:'液态玻璃', enabled:'启用液态玻璃', left:'左侧玻璃', right:'右侧玻璃',
        style:'磨砂程度', frostHint:'拖动后，点击下方「保存设置」生效。', clear:'通透', regular:'磨砂', tint:'色调浓度 (Tint)',
        glow:'渐变极光', auroraLeft:'左侧极光', auroraRight:'右侧极光', follow:'跟随光汐配色',
        height:'极光高度', intensity:'极光强度', speed:'流动速度', rates:['缓慢','标准','快速'],
        perf:'动画与性能', still:'静态极光', lowPower:'低功耗模式', fps:'动画帧率',
        cap:'低功耗模式将帧率限制为 12 FPS。', paused:'静态模式保留渐变，暂停流动。',
        hint:'macOS 26+ · 右侧玻璃仅用于停靠面板。关闭效果不会清除参数。',
        glowHint:'极光只在开启玻璃的一侧显示。强度为 0% 时隐藏。',
        save:'保存设置', busy:'保存中…', saved:'设置已保存', pending:'修改将在保存后生效',
        conflict:'设置已在其他地方更新。请放弃本次修改，读取最新设置。',
        discard:'放弃修改', error:'未保存，请重试或重新读取设置。',
        loading:'正在读取设置…', unavailable:'设置不可用，请确认插件已启用并刷新页面。', readonly:'当前连接只读',
        stardust:'极夜星汐',
        particleMode:'特效模式',
        modes:[['mixed','极夜星汐 · 混合'],['stars','星空微光'],['glyphs','字符涟漪'],['off','纯极光']],
        starDensity:'星点密度', starLight:'星点亮度', twinkle:'闪烁速度',
        glyphDensity:'字符密度', glyphLight:'字符亮度', waveSpeed:'字符波动速度',
        interactive:'鼠标交互', reactive:'AI 状态联动',
        particleHint:'星点与字符随同侧极光显示：只在开启玻璃并启用该侧极光时出现，两侧分别控制。',
        particleOffHint:'纯极光模式隐藏星点与字符，已有参数会保留。',
        motionOff:'静态模式或系统「减少动态效果」已暂停动画和交互，原设置会保留。',
        reactiveHint:'AI 状态联动需要光汐主题，会响应思考、生成与完成状态。'
      },
      en: {
        glass:'Liquid Glass', enabled:'Enable Liquid Glass', left:'Left glass', right:'Right glass',
        style:'Frost level', frostHint:'Click Save settings below to apply.', clear:'Clear', regular:'Frosted', tint:'Tint intensity',
        glow:'Aurora', auroraLeft:'Left aurora', auroraRight:'Right aurora', follow:'Follow LumaTide colors',
        height:'Aurora height', intensity:'Intensity', speed:'Flow speed', rates:['Slow','Standard','Fast'],
        perf:'Motion and performance', still:'Static aurora', lowPower:'Low power mode', fps:'Frame rate',
        cap:'Low power mode limits motion to 12 FPS.', paused:'Static mode keeps the gradient without motion.',
        hint:'macOS 26+ · Right glass applies to docked panels only. Turning off effects keeps your preferences.',
        glowHint:'Auroras need glass on the same side. Set intensity to 0% to hide them.',
        save:'Save settings', busy:'Saving…', saved:'Settings saved', pending:'Save to apply changes',
        conflict:'Settings changed elsewhere. Discard your edits to load the latest settings.',
        discard:'Discard edits', error:'Not saved. Retry or reload settings.',
        loading:'Loading settings…', unavailable:'Settings unavailable. Check that the plugin is enabled and refresh.', readonly:'Read-only connection',
        stardust:'Aurora Stardust',
        particleMode:'Effect mode',
        modes:[['mixed','Aurora Stardust · Mixed'],['stars','Stardust'],['glyphs','Glyph ripple'],['off','Aurora only']],
        starDensity:'Star density', starLight:'Star brightness', twinkle:'Twinkle speed',
        glyphDensity:'Glyph density', glyphLight:'Glyph brightness', waveSpeed:'Glyph wave speed',
        interactive:'Pointer response', reactive:'Follow AI activity',
        particleHint:'Stars and glyphs follow the aurora on each side: they appear only where glass and that side\'s aurora are on. Each side is controlled separately.',
        particleOffHint:'Aurora only hides stars and glyphs while keeping their settings.',
        motionOff:'Static mode or reduced motion pauses animation and interactions. Your preferences are kept.',
        reactiveHint:'AI activity requires the LumaTide theme and responds to thinking, generation and completion.'
      }
    };
    function Settings({form,locale}) {
      const lang = React.useSyncExternalStore(fn=>locale.subscribe(fn),()=>locale.getSnapshot()).active;
      const t = lang.startsWith('zh') ? copy.zh : copy.en;
      const state = React.useSyncExternalStore(fn=>form.subscribe(fn),()=>form.getSnapshot());
      const frostHelp = React.useId();
      const [draft,edit] = React.useState(null);
      const [notice,notify] = React.useState('');
      const media = React.useMemo(()=>window.matchMedia?.('(prefers-reduced-motion: reduce)'),[]);
      const reduced = React.useSyncExternalStore(fn=>{
        media?.addEventListener('change',fn);
        return ()=>media?.removeEventListener('change',fn);
      },()=>!!media?.matches);
      if (state.status !== 'ready') return h('p',{role:'status'},state.status === 'loading' ? t.loading : t.unavailable);
      const current = {...defaults,...state.value};
      if (current.style === 'clear') current.style = 0;
      if (current.style === 'regular') current.style = 100;
      const values = draft?.values ?? current;
      const frozen = values.still || reduced;
      const busy = notice === 'busy';
      const conflict = !!draft && !busy && draft.revision !== state.revision;
      const disabled = !state.writable || busy || conflict;
      const change = (field,value) => {
        const next = {...values,[field]:value};
        const dirty = Object.keys(defaults).some(key=>next[key] !== current[key]);
        edit(dirty ? {values:next,revision:draft?.revision ?? state.revision} : null);
        notify(dirty ? 'pending' : '');
      };
      const save = async () => {
        if (!draft || disabled) return;
        notify('busy');
        try {
          const ops = Object.keys(defaults).filter(k=>values[k] !== current[k])
            .map(k=>({op:'set',path:[k],value:values[k]}));
          if (!await form.mutate(ops,draft.revision)) throw new Error('Rejected');
          edit(null); notify('saved');
        } catch { notify('error'); }
      };
      const brand = 'var(--dsw-alias-brand-primary)';
      const muted = 'var(--dsw-alias-label-secondary)';
      const row = {display:'flex',alignItems:'center',justifyContent:'space-between',gap:8,flexWrap:'wrap',minHeight:32};
      const control = {font:'inherit',color:'inherit',background:'var(--dsw-alias-bg-layer-1)',border:'1px solid var(--dsw-alias-border-l2)',borderRadius:8,padding:'5px 10px'};
      const hint = text => h('small',{style:{color:muted,lineHeight:1.5,fontSize:12}},text);
      const group = (title,...children) => h('fieldset',{style:{margin:0,minWidth:0,border:'1px solid var(--dsw-alias-border-l1)',borderRadius:12,padding:'8px 14px 12px'}},
        h('legend',{style:{fontWeight:600,padding:'0 5px'}},title),h('div',{style:{display:'grid',gap:4}},...children));
      const pair = (...children) => h('div',{style:{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,145px),1fr))',columnGap:24}},...children);
      const toggle = (key,lock=false) => h('label',{style:{...row,opacity:lock?0.55:1}},t[key],
        h('input',{type:'checkbox',role:'switch',checked:values[key],disabled:disabled||lock,onChange:e=>change(key,e.target.checked),
          style:{appearance:'none',width:36,height:20,borderRadius:12,margin:0,border:'1px solid var(--dsw-alias-border-l2)',
            backgroundColor:values[key]?brand:muted,backgroundImage:'radial-gradient(circle at '+(values[key]?'25px':'9px')+' center,var(--dsw-alias-bg-base) 7px,transparent 8px)',cursor:disabled||lock?'default':'pointer'}}));
      const menu = (key,options,lock=false) => h('label',{style:{...row,opacity:lock?0.55:1}},t[key],
        h('select',{style:control,value:values[key],disabled:disabled||lock,onChange:e=>change(key,typeof options[0][0]==='string'?e.target.value:Number(e.target.value))},
          ...options.map(([value,label])=>h('option',{key:value,value},label))));
      const range = (key,min=0,max=100) => h('label',{style:row},t[key],
        h('span',{style:{...row,flexWrap:'nowrap',maxWidth:'100%'}},
          h('input',{type:'range',min,max,step:5,value:values[key],disabled,'aria-label':t[key],'aria-valuetext':values[key]+'%',style:{minWidth:0,margin:0},onChange:e=>change(key,Number(e.target.value))}),
          h('span',{style:{minWidth:'4ch',textAlign:'right',fontVariantNumeric:'tabular-nums'}},values[key]+'%')));
      const message = !state.writable ? t.readonly : conflict ? t.conflict : t[notice];
      const mode = values.particleMode;
      const hasStars = mode === 'mixed' || mode === 'stars';
      const hasGlyphs = mode === 'mixed' || mode === 'glyphs';
      const hasParticles = mode !== 'off';
      const speeds = t.rates.map((label,i)=>[i+1,label]);
      return h('div',{style:{display:'grid',gap:14,color:'var(--dsw-alias-label-primary)',fontSize:14,accentColor:brand}},
        group(t.glass,toggle('enabled'),pair(toggle('left'),toggle('right')),
          h('label',{style:{display:'grid',gap:4,paddingBlock:4,opacity:disabled?0.6:1}},
            h('span',{style:row},t.style,h('span',{style:{fontVariantNumeric:'tabular-nums'}},values.style+'%')),
            h('input',{type:'range',min:0,max:100,step:1,value:values.style,disabled,
              'aria-label':t.style,'aria-describedby':frostHelp,'aria-valuetext':values.style+'%'+(values.style===0?' '+t.clear:values.style===100?' '+t.regular:''),
              style:{width:'100%',minWidth:0,margin:0,direction:'ltr'},onChange:e=>change('style',Number(e.target.value))}),
            h('span',{dir:'ltr',style:{display:'flex',justifyContent:'space-between'}},hint(t.clear),hint(t.regular)),
            h('span',{id:frostHelp},hint(disabled || notice ? message : t.frostHint))),
          range('tint'),hint(t.hint)),
        group(t.glow,pair(toggle('auroraLeft',!values.enabled||!values.left),toggle('auroraRight',!values.enabled||!values.right)),hint(t.glowHint),toggle('follow'),
          range('height',10,80),range('intensity'),menu('speed',t.rates.map((label,i)=>[i+1,label]),frozen)),
        group(t.stardust,menu('particleMode',t.modes),
          hint(hasParticles ? t.particleHint : t.particleOffHint),
          hasStars ? range('starDensity') : null,
          hasStars ? range('starLight') : null,
          hasStars ? menu('twinkle',speeds,frozen) : null,
          hasGlyphs ? range('glyphDensity') : null,
          hasGlyphs ? range('glyphLight') : null,
          hasGlyphs ? menu('waveSpeed',speeds,frozen) : null,
          hasParticles ? pair(toggle('interactive',frozen),toggle('reactive',frozen)) : null,
          hasParticles ? hint(frozen?t.motionOff:t.reactiveHint) : null),
        group(t.perf,pair(toggle('still'),toggle('lowPower',frozen)),
          menu('fps',[12,24,30].map(n=>[n,n+' FPS']),frozen||values.lowPower),
          frozen ? hint(hasParticles?t.paused:t.motionOff) : values.lowPower ? hint(t.cap) : null),
        h('div',{style:row},h('span',{role:conflict||notice==='error'?'alert':'status',style:{fontSize:13,color:conflict||notice==='error'?'var(--dsw-alias-state-error-primary)':muted}},message),
          h('div',{style:{...row,marginInlineStart:'auto'}},
            draft && !busy && h('button',{type:'button',style:control,onClick:()=>{edit(null);notify('');}},t.discard),
            h('button',{type:'button',style:{...control,background:brand,color:'var(--dsw-alias-label-on-color)',opacity:disabled||!draft?0.55:1},disabled:disabled||!draft,onClick:save},t.save))));
    }
    return {inject:['slots','configForms','locale'], apply(ctx) {
      ctx.slots.inject('plugins.bundle.config', () => ctx.slots.register({name:'plugins.bundle.config',key:'dsh-prism-glass-rail'},
        () => h(Settings,{form:ctx.configForms.get('prism-glass-rail'),locale:ctx.locale})));
      ctx.slots.inject('shell.overlay', () => ctx.slots.register({name:'shell.overlay',id:'prism-glass-rail'},
        () => h(Effects,{form:ctx.configForms.get('prism-glass-rail')})));
    }};
  }
});
