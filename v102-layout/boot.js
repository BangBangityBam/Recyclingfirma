// The screen exists before the game bundle downloads. Give it a paint before
// running the game's synchronous scene and save restoration code.
(() => {
  const fail = () => {
    if (document.getElementById('startup').hidden) return;
    document.getElementById('startupStatus').textContent = 'Das Spiel konnte nicht geladen werden.';
    document.getElementById('startupProgress').hidden = true;
    document.getElementById('startupRetry').hidden = false;
  };
  let script;
  const checkError = event => {
    if (script && event.filename === script.src) fail();
  };
  window.addEventListener('error', checkError);
  window.addEventListener('recycling-ready', () => window.removeEventListener('error', checkError), {once:true});
  requestAnimationFrame(() => requestAnimationFrame(() => {
    script = document.createElement('script');
    script.src = './game.js?v=73669f79d89913f7';
    script.addEventListener('error', fail, {once:true});
    document.head.append(script);
  }));
})();
