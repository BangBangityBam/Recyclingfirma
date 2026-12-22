(() => {
 const audioDelay = Number(new URLSearchParams(location.search).get("audioDelay")||0);
 const original = window.fetch.bind(window);
 let releaseTail; const tail = new Promise(resolve=>{releaseTail=resolve;});
 if(audioDelay) window.fetch=(url, init)=>{
  const result=original(url,init);
  return /press_auto\.wav$/.test(String(url))?Promise.all([result,tail]).then(([response])=>response):result;
 };
 const out=document.createElement('output');out.id='qaResult';out.style.cssText='position:fixed;bottom:1%;left:1%;background:white;color:black;z-index:800;pointer-events:none;padding:4px';
 document.body.append(out);
 document.addEventListener('click',event=>{
  if(event.target.id!=='start')return;
  if(audioDelay)setTimeout(releaseTail,audioDelay);
  const click=performance.now(),g=document.querySelector('#game'),intervals=[];
  let ready=0,last=0;
  const step=t=>{
    if(g.inert||!document.querySelector('#overlay').hidden)return requestAnimationFrame(step);
    if(!ready){ready=performance.now();out.value=JSON.stringify({clickToControl:Math.round(ready-click),state:'running'});}
    if(last)intervals.push(t-last);last=t;
    if(performance.now()-ready<3000)return requestAnimationFrame(step);
    const sorted=intervals.slice().sort((a,b)=>a-b);
    out.value=JSON.stringify({delay:audioDelay,clickToControl:Math.round(ready-click),n:intervals.length,p95:Math.round(sorted[Math.floor(.95*(sorted.length-1))]??0),max:Math.round(sorted.at(-1)??0),over50:intervals.filter(t=>t>50).length});
  };
  requestAnimationFrame(step);
 });
})();
