"""Capturas de docs/capturas/ con Playwright. Uso: node tools/vistas.mjs && python3 tools/capturas.py [carpeta] [nombre…]"""
import http.server, json, pathlib, sys, threading, functools
from playwright.sync_api import sync_playwright
raiz = pathlib.Path(__file__).resolve().parent.parent; sal = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else raiz / "docs/capturas"; sal.mkdir(parents=True, exist_ok=True); solo = sys.argv[2:]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Q, directory=str(raiz))); threading.Thread(target=srv.serve_forever, daemon=True).start()
MIRA = """() => { const m=[]; for (const e of document.querySelectorAll('.thetroubleshooters *, .tts-chat *')) { const c=getComputedStyle(e); if (c.display==='none'||!e.clientWidth) continue;
 if (e.scrollWidth>e.clientWidth+2 && c.display!=='inline' && !e.matches('select,option,textarea,[data-application-part],.tts-tabla-scroll,svg *') && c.overflow!=='visible') m.push('corta '+e.className+' '+(e.value||e.textContent).trim().slice(0,40));
 if ([...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()) && parseFloat(c.fontSize)<13) m.push('pequeña '+e.textContent.trim().slice(0,30)); }
 const lum=c=>{const v=c.match(/[0-9.]+/g).map(Number);const f=x=>{x/=255;return x<=.03928?x/12.92:((x+.055)/1.055)**2.4};return [.2126*f(v[0])+.7152*f(v[1])+.0722*f(v[2]),v[3]??1]};
 const fondo=e=>{for(let x=e;x;x=x.parentElement){const c=getComputedStyle(x);const [l,a]=lum(c.backgroundColor);if(a>.9)return l;if(c.backgroundImage!=='none'&&!/radial/.test(c.backgroundImage))return null}return null};
 for (const e of document.querySelectorAll('.thetroubleshooters *, .tts-chat *')) { const c=getComputedStyle(e); if(!e.clientWidth||c.visibility==='hidden'||+c.opacity<.5||e.closest('[disabled],.tts-golpe')||parseFloat(c.webkitTextStrokeWidth)>0) continue; if(![...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())) continue; const f=fondo(e); if(f===null) continue; const [l]=lum(c.color); const r=(Math.max(l,f)+.05)/(Math.min(l,f)+.05); const gr=parseFloat(c.fontSize)>=22||(parseFloat(c.fontSize)>=18&&+c.fontWeight>=700); if(r<(gr?3:4.5)) m.push('contraste '+r.toFixed(1)+' '+e.className+' «'+e.textContent.trim().slice(0,24)+'»'); }
 const vis=[...document.querySelectorAll('.thetroubleshooters :is(button,input,select,textarea,a,h2,h3,img), .tts-chat :is(button,h3,img)')].filter(e=>e.clientWidth&&getComputedStyle(e).visibility!=='hidden'&&!e.closest('.tts-indice,.tts-pie-c')&&!(e.tagName==='INPUT'&&getComputedStyle(e).opacity==='0')); const R=vis.map(e=>e.getBoundingClientRect());
 for(let i=0;i<vis.length;i++)for(let j=i+1;j<vis.length;j++){const a=R[i],b=R[j];if(vis[i].contains(vis[j])||vis[j].contains(vis[i]))continue;const w=Math.min(a.right,b.right)-Math.max(a.left,b.left),h=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);if(w>6&&h>6)m.push('solape '+(vis[i].className||vis[i].tagName)+' «'+(vis[i].textContent||'').trim().slice(0,18)+'» / '+(vis[j].className||vis[j].tagName)+' «'+(vis[j].textContent||vis[j].name||'').trim().slice(0,18)+'»');}
 const pp=document.querySelector('[data-application-part]'); if(pp){const lim=pp.getBoundingClientRect(); for(const e of pp.querySelectorAll('button,input,select,textarea,h2,h3,li,p,dd')){const r=e.getBoundingClientRect(); if(e.clientWidth&&(r.right>lim.left+pp.clientWidth+2||r.left<lim.left-2)&&!e.closest('.tts-indice,.tts-tabla-scroll'))m.push('fuera '+e.className+' «'+e.textContent.trim().slice(0,20)+'»');}}
 for (const i of document.images) if (!i.naturalWidth) m.push('rota '+i.src); const p=document.querySelector('[data-application-part]'); if (p&&p.scrollWidth>p.clientWidth+1) m.push('desborda '+p.scrollWidth+'>'+p.clientWidth); return [...new Set(m)].slice(0,25) }"""
with sync_playwright() as p:
    b = p.chromium.launch()
    for v in json.loads((raiz / "docs/_vistas.json").read_text()):
        if solo and v["n"] not in solo: continue
        g = b.new_page(viewport={"width": v["w"], "height": v["h"]}, device_scale_factor=1.25); f = raiz / "_vista.html"; f.write_text(v["html"]); g.goto(f"http://127.0.0.1:{srv.server_port}/_vista.html"); g.wait_for_timeout(350)
        if v.get("y"): g.evaluate("y=>document.querySelector('[data-application-part]').scrollTo(0,y)", v["y"])
        m = g.evaluate(MIRA); print(v["n"], m or "ok"); g.screenshot(path=str(sal / f"{v['n']}.jpg"), type="jpeg", quality=82); g.close(); f.unlink()
