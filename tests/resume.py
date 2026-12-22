from pathlib import Path
from playwright.sync_api import sync_playwright
from urllib.parse import urlsplit
import shutil
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--disable-webgl'])
 p=b.new_page(viewport={'width':844,'height':440},has_touch=True)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.route('https://fixture.test/**',lambda r:r.fulfill(path=str(Path('dist')/(urlsplit(r.request.url).path.strip('/') or 'index.html'))))
 p.set_default_timeout(60000)
 p.goto('https://fixture.test/?touch=1')
 p.locator('#start').tap()
 p.locator('#overlay').wait_for(state='hidden')
 p.evaluate("""()=>{window.oldWrite=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw new DOMException('full','QuotaExceededError')};dispatchEvent(new Event('pagehide'))}""")
 assert p.locator('#saveError').is_visible()
 p.evaluate("""()=>{Storage.prototype.setItem=oldWrite;dispatchEvent(new Event('pagehide'))}""")
 assert p.locator('#saveError').is_hidden()
 print('PASS visible storage failure, automatic recovery',flush=True)
 p.evaluate("""()=>{const el=document.querySelector('#stick'),r=el.getBoundingClientRect();el.setPointerCapture=()=>{};el.onpointerdown({pointerId:13,clientX:r.right,clientY:r.top});if(!el.firstElementChild.style.transform)throw Error('stick');el.dispatchEvent(new PointerEvent('lostpointercapture',{pointerId:13}));if(el.firstElementChild.style.transform)throw Error('stale stick')}""")
 print('PASS touch stick capture loss',flush=True)
 p.evaluate("""()=>{const key='recyclinghalle-01',data=JSON.parse(localStorage[key]),s=data.shift; data.cash=40;
 s.items=[['press',0,0,1,-6.2],['paper',5,-4.3,.8,-5.95]];s.pressDuration=1.72;s.pressProgress=.55;s.paperCycle=true;s.paperElapsed=1.1;
 s.pet={kind:'Hund',area:0,home:1,age:23,remaining:73,carrying:true,x:8.25,z:-8.5,ox:8.25,oz:-8.5,yaw:0};
 sessionStorage.fixture=JSON.stringify(data)}""")
 p.add_init_script("""if(sessionStorage.fixture){localStorage['recyclinghalle-01']=sessionStorage.fixture;delete sessionStorage.fixture}""")
 p.reload();p.locator('#start').tap();p.locator('#overlay').wait_for(state='hidden')
 p.wait_for_function("()=>{dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage['recyclinghalle-01']).cash===49}")
 assert p.locator('#petClock').text_content().startswith('Rückgabe')
 for sel in ['leftHand','rightHand','tool','drop']:
  assert p.locator('#'+sel).is_hidden(),sel
 p.reload();p.locator('#start').tap();p.locator('#overlay').wait_for(state='hidden')
 p.wait_for_timeout(2300)
 assert p.evaluate("()=>{dispatchEvent(new Event('pagehide'));const d=JSON.parse(localStorage['recyclinghalle-01']);return d.cash===49&&d.shift.pet.carrying&&d.shift.pet.remaining<73}")
 assert not errors,errors
 print('PASS real reload twice, $49, no duplicate payment, dog, timer and touch controls')
 b.close()
