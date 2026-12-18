"""Make ../../index.html (the live page) from the last build.
Adds the app tags (manifest, icons) and the service-worker script, which also shows
an "Update" button beside the version tag when a newer version has been downloaded.
Run after build.py:  python3 -I tools/make_index.py"""
import os
SRC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROOT = os.path.dirname(SRC)
built = open(os.path.join(SRC, "first-six-weeks.built.html")).read().rstrip("\n")
HEAD = ('<link rel="manifest" href="manifest.webmanifest"><meta name="theme-color" content="#2b1b11">'
        '<link rel="icon" href="icon-192.png"><link rel="apple-touch-icon" href="icon-192.png">')
SW = """<script>(function(){
if(!('serviceWorker'in navigator))return;
var h=location.hostname;if(location.protocol!=='https:'&&h!=='localhost'&&h!=='127.0.0.1')return;
function show(){if(document.getElementById('updBtn'))return;var v=document.querySelector('.hero .ver');if(!v)return;
var b=document.createElement('button');b.id='updBtn';b.type='button';b.className='upd';b.textContent='Update';
b.title='A new version is ready. Click to load it.';b.setAttribute('aria-label','A new version is ready. Update now');
b.addEventListener('click',function(){b.disabled=true;b.textContent='Updating\\u2026';location.reload();});
v.insertAdjacentElement('afterend',b);}
addEventListener('load',function(){navigator.serviceWorker.register('sw.js').then(function(reg){
var had=!!navigator.serviceWorker.controller;
function watch(w){if(!w)return;w.addEventListener('statechange',function(){if(w.state==='activated'&&had)show();});}
watch(reg.installing);reg.addEventListener('updatefound',function(){watch(reg.installing);});
function check(){reg.update().catch(function(){});}
setInterval(check,30*60*1000);
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')check();});
}).catch(function(){});});
})();</script>"""
i = built.index("\n", built.index("name=\"viewport\"")) + 1  # app tags go right after the standard header
open(os.path.join(ROOT, "index.html"), "w").write(built[:i] + HEAD + "\n" + built[i:] + SW)
print("index.html written")
