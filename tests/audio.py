"""Decode the release sounds and render them through the actual mixer in Chromium."""
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright
import shutil, subprocess

script=subprocess.check_output(['node_modules/.bin/esbuild','src/mix.ts','--bundle','--global-name=AudioTest'],text=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--autoplay-policy=no-user-gesture-required'])
    page=browser.new_page()
    page.route('https://audio.test/**',lambda r:r.fulfill(path=str(Path('dist')/urlsplit(r.request.url).path.strip('/'))) if '/audio/' in r.request.url else r.fulfill(body='<html></html>',content_type='text/html'))
    page.goto('https://audio.test/')
    page.add_script_tag(content=script)
    result=page.evaluate("""async()=>{
      const m=new AudioTest.Mix();
      await m.start();await m.decoding;
      if(m.buffers.size!==32||m.buffers.size!==m.names.length)throw Error('Missing audio');
      const lengths={};
      for(const [key,b] of m.buffers){
        const data=b.getChannelData(0);
        lengths[key]=b.duration;
        let peak=0,energy=0;
        for(const x of data){peak=Math.max(peak,Math.abs(x));energy+=x*x}
        if(!(peak<1&&energy/data.length>1e-5))throw Error(key);
      }
      await m.context.close();
      async function render(mode){
        const c=new OfflineAudioContext(2,48000,48000);
        // Offline contexts queue sources before rendering. Emulate the live context state for Mix.
        Object.defineProperty(c,'state',{value:'running'});
        m.context=c;m.master=c.createGain();m.master.connect(c.destination);
        m.driveLoops.clear();m.cartLoop=null;m.cartSpeed=-1;
        if(mode==='cart')m.wheels(2);
        else if(mode==='press') {m.play('press_auto_2');m.play('bin_heavy',1.35);m.play('lever')}
        else m.drive(4,mode==='pickup');
        if(mode==='mute')m.mute();
        const buf=await c.startRendering(),d=buf.getChannelData(0);
        let peak=0,rms=0,crossings=0;
        for(let i=12000;i<d.length;i++){
          peak=Math.max(peak,Math.abs(d[i]));rms+=d[i]*d[i];
          if(d[i-1]<0&&d[i]>=0)crossings++;
        }
        return {peak,rms:Math.sqrt(rms/36000),crossings};
      }
      const mix={};
      for(const mode of ['electric','pickup','cart','press','mute'])mix[mode]=await render(mode);
      return {mix,lengths};
    }""")
    for key in ['manual','auto']:
        for i,target in enumerate([1.15,.79],1):
            assert abs(result['lengths'][f'press_{key}_{i}']-target)<.002
    levels=result['mix']
    for mode,stats in levels.items():
        assert stats['peak']<1,stats
        assert stats['rms']<1e-5 if mode=='mute' else stats['rms']>.001,stats
    assert len({levels[m]['crossings'] for m in ['cart','electric','pickup']})==3
    print('PASS',len(result['lengths']),'clips, press timings and mixer',levels)
    browser.close()
