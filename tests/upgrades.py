"""Buy each upgrade in a fresh Chromium profile with seeded milestone counters."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from urllib.parse import urlsplit
import shutil

def check(browser, touch):
    page = browser.new_page(viewport=dict(width=844,height=440) if touch else dict(width=1280,height=720),has_touch=touch)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.route('https://fixture.test/**', lambda r: r.fulfill(path=str(Path('dist')/(urlsplit(r.request.url).path.strip('/') or 'index.html'))))
    page.set_default_timeout(45000)
    page.add_init_script("""const key='recyclinghalle-01';
      const data=JSON.parse(localStorage.getItem(key))||{cash:10000,salesA1:56,salesA2:29,salesB1:86,salesB2:45,salesB3:72,works:{orders:3,made:[8,8,5,0]},earnedMetal:8,earnedPaper:12,helperDelivered:4,
        shift:{v:1,player:[-7.35,.66,Math.PI/2],cart:[6.25,4.1,0],utility:[17.25,7,0],items:[],cartTour:false}};
      if(data.industry){data.craneDone=1;data.miniWins=1}
      localStorage.setItem(key,JSON.stringify(data));""")
    def click(button):
        button.tap() if touch else button.click()
    def shop():
        if touch:
            click(page.locator('#action'))
        else:
            page.keyboard.press('u')
        page.locator('#shop').wait_for()
    def start():
        click(page.locator('#start'))
        page.locator('#overlay').wait_for(state='hidden')
        shop()
    def saved():
        return page.evaluate("JSON.parse(localStorage.getItem('recyclinghalle-01'))")
    page.goto('https://fixture.test/'+('?touch=1' if touch else ''))
    start()
    cash = 10000
    cards = page.locator('#upgrades .upgrade')
    assert cards.count()==26
    gates = {7:'Anlieferhof',12:'Umschlaglager',17:'Industriehof'}
    order = [0]*3+[1]*2+[2]*2+[3,4,5,25,6,7,8,9,12,10,11,13,14,15,16,17,18,19,20,21]+[22]*5+[23,24]
    setup={6:'cartonAutoOn',16:'chuteAutoOn',20:'helperSupply',22:'collectorOn',23:'beltKits'}
    for index in order:
        card = cards.nth(index)
        assert card.is_enabled(),card.text_content()
        price = int(card.locator('.shopPrice').text_content().strip('$ '))
        if index==22:
            assert price==[65,65,65,65,35][saved().get('collector',0)]
        name = card.locator('strong').text_content()
        click(card)
        cash -= price
        assert saved()['cash']==cash,(name,saved()['cash'],cash)
        if index in gates:
            page.locator('#areaNotice').wait_for()
            assert gates[index]+' freigeschaltet' in page.locator('#areaNotice').inner_text()
            print('PASS',touch,gates[index],flush=True)
            if index==17:
                page.reload()
                start()
            else:
                shop()
        else:
            tip = page.locator('#purchaseTip')
            assert tip.is_visible() and tip.inner_text().startswith(name+' · '),name
            if touch and index in setup:
                quick=page.locator('#quickSetup')
                click(quick)
                assert quick.is_hidden()
                assert saved()[setup.pop(index)]==(0 if index==23 else 1)
                if index==23:
                    assert len(saved()['shift']['belts'])==4
    assert not touch or not setup
    assert page.locator('#upgrades [data-state=done]').count()==26
    click(page.locator('#machinesTitle'))
    for machine in ['Roof','Carton','Collector','Press','Built']:
        button=page.locator('#machine'+machine+'Switch')
        before=button.get_attribute('aria-pressed')
        click(button)
        assert button.get_attribute('aria-pressed')!=before
        if before=='true':
            click(button)
    page.reload()
    start()
    assert page.locator('#upgrades [data-state=done]').count()==26
    state=saved()
    assert state['cash']==cash==6267 and state['collector']==5 and state['beltKits']==(0 if touch else 4)
    if touch:
        assert state['helperTask']==state['helperSupply']==1 and len(state['shift']['belts'])==4
    assert all(state[k]==1 for k in ['chuteAutoOn','cartonAutoOn','collectorOn','pressBatch','builtBeltsPaused'])
    # Existing owners can complete the plan after reopening the shop.
    if not page.locator('#shopMachines').evaluate('el=>el.open'):
        click(page.locator('#machinesTitle'))
    build=page.locator('#buildMetalPlan')
    if not touch:
        click(build)
        assert saved()['beltKits']==0 and len(saved()['shift']['belts'])==4
    assert build.is_hidden()
    assert not errors,errors
    print('PASS',touch,len(order),'purchases, total',10000-cash,'five controls and reload',flush=True)
    page.close()

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--disable-webgl'])
    for touch in [False,True]:
        check(browser,touch)
    browser.close()
