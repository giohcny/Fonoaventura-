(function () {
  var css = '#xt{position:fixed;inset:0;z-index:90;overflow:auto;background:#f0f9ff;padding:16px;text-align:center;display:none}' +
    '#xt button,#xopen{border:0;border-radius:20px;padding:14px 18px;margin:6px;font-weight:700;font-size:18px;background:#fff;color:#1e293b;box-shadow:0 4px 0 #0003}' +
    '#xopen{display:block;width:calc(100% - 32px);margin:16px;background:#7c3aed;color:#fff}' +
    '#xt .big{font-size:56px;margin:14px}#xt h2{font-size:24px;font-weight:700;margin:10px}' +
    '#xbal{font-size:40px;display:inline-block;margin:50px;transition:transform .1s}';
  document.head.insertAdjacentHTML('beforeend', '<style>' + css + '</style>');
  var box = document.createElement('div'); box.id = 'xt'; document.body.appendChild(box);
  var open = document.createElement('button'); open.id = 'xopen'; open.textContent = '⭐ Más actividades';
  document.getElementById('screen-home').appendChild(open);

  var timer = null, stream = null, ctx = null, run = 0, queue = {};
  function say(t) { window.speakVoice(t, 0.9, false); }
  function stop() {
    run++; clearInterval(timer); clearTimeout(timer);
    if (stream) stream.getTracks().forEach(function (t) { t.stop(); });
    if (ctx) ctx.close();
    stream = ctx = null;
  }
  function el(tag, text, click, parent) {
    var e = document.createElement(tag); e.textContent = text;
    if (click) e.onclick = click;
    (parent || box).appendChild(e); return e;
  }
  function screen(title, back) {
    stop(); box.innerHTML = ''; box.scrollTop = 0;
    el('button', back ? '⬅ Actividades' : '🏠 Inicio', back ? menu : close);
    el('h2', title);
  }
  function close() { stop(); box.style.display = 'none'; }
  function shuffle(a) { return a.slice().sort(function () { return Math.random() - 0.5; }); }
  // Recorre todos los ejercicios sin repetir antes de volver a empezar
  function next(key, list) {
    if (!queue[key] || !queue[key].length) queue[key] = shuffle(list);
    return queue[key].pop();
  }

  // Preguntas: [pregunta hablada, dibujo, respuesta, distractores]
  var SYL = ['sol ☀️ 1','pan 🍞 1','tren 🚆 1','gato 🐱 2','casa 🏠 2','luna 🌙 2','pelota ⚽ 3','zapato 👞 3','caracol 🐌 3','conejo 🐰 3','mariposa 🦋 4','elefante 🐘 4','bicicleta 🚲 4','chocolate 🍫 4'];
  var RIM = [['gato','🐱','🦆 pato','🌙 luna','☀️ sol'],['luna','🌙','🛏️ cuna','🐶 perro','🌸 flor'],['sol','☀️','🐌 caracol','🐱 gato','🍞 pan'],['ratón','🐭','🔘 botón','🏠 casa','🚆 tren'],['rana','🐸','🔔 campana','🐘 elefante','⚽ pelota'],['pan','🍞','🧲 imán','🦆 pato','🌙 luna'],['flor','🌸','🥁 tambor','🐶 perro','🐭 ratón'],['oveja','🐑','👂 oreja','🚲 bicicleta','🍎 manzana']];
  var FIN = [['sol','☀️','L','S','A'],['pan','🍞','N','P','O'],['flor','🌸','R','F','L'],['oso','🐻','O','S','A'],['nube','☁️','E','B','U'],['tren','🚆','N','T','R'],['luna','🌙','A','L','N'],['árbol','🌳','L','A','R']];
  var INI = [['mesa','🪑','🍎 manzana','🐶 perro','🌙 luna'],['pato','🦆','🐶 perro','🐱 gato','☀️ sol'],['sapo','🐸','☀️ sol','🍞 pan','🏠 casa'],['loro','🦜','🌙 luna','🐭 ratón','🦆 pato'],['foca','🦭','🌸 flor','🚆 tren','🐻 oso'],['dado','🎲','🦷 diente','⚽ pelota','🐘 elefante']];

  function quiz(id, title, make) {
    screen(title, true);
    var q = make(), done = false;
    el('div', q.icon).className = 'big';
    el('h2', q.word);
    el('button', '🔊 Escuchar', function () { say(q.say); });
    el('div', '');
    shuffle([q.ok].concat(q.bad)).forEach(function (o) {
      el('button', o, function () {
        if (done) return;
        if (o !== q.ok) { this.style.background = '#fecaca'; say('Casi. Inténtalo otra vez.'); return; }
        done = true; this.style.background = '#bbf7d0'; say('¡Muy bien!'); window.addStars(1);
        var r = run; timer = setTimeout(function () { if (r === run) quiz(id, title, make); }, 1500);
      });
    });
    say(q.say);
  }
  function fromRow(key, list, ask) {
    return function () { var r = next(key, list); return { word: r[0], icon: r[1], ok: r[2], bad: r.slice(3), say: ask + r[0] + '?' }; };
  }
  function syllables() {
    var p = next('syl', SYL).split(' '), n = p[2];
    return { word: p[0], icon: p[1], ok: n, bad: ['1','2','3','4'].filter(function (x) { return x !== n; }), say: 'Da palmadas. ¿Cuántas sílabas tiene ' + p[0] + '?' };
  }

  var PRAX = [['😗','Manda un beso grande'],['😁','Sonríe mostrando los dientes'],['😛','Saca la lengua y guárdala'],['👅','Mueve la lengua de lado a lado'],['😮','Abre grande la boca como una A'],['😙','Sopla suave como apagando una vela'],['🐡','Infla las mejillas'],['🐴','Haz el trote del caballo con la lengua']];
  function praxias(i) {
    screen('Gimnasia de la boca ' + (i + 1) + '/' + PRAX.length, true);
    el('div', PRAX[i][0]).className = 'big';
    el('h2', PRAX[i][1]);
    var count = el('h2', 'Cuando estés listo, toca Empezar');
    el('button', '▶ Empezar', function () {
      var s = 5, btn = this; btn.disabled = true; count.textContent = s;
      timer = setInterval(function () {
        count.textContent = --s;
        if (s > 0) return;
        clearInterval(timer); count.textContent = '¡Muy bien! ⭐'; say('¡Muy bien!'); window.addStars(1);
        el('button', i + 1 < PRAX.length ? 'Siguiente ➡' : 'Terminar', function () { i + 1 < PRAX.length ? praxias(i + 1) : menu(); });
      }, 1000);
    });
    say(PRAX[i][1]);
  }

  // Sostener la voz: el globo crece mientras el micrófono detecta sonido
  function balloon() {
    screen('Infla el globo con tu voz', true);
    el('h2', 'Di “aaaa” sin parar');
    var goal = 3, info = el('h2', 'Meta: 3 segundos');
    [3, 5, 8].forEach(function (g) { el('button', g + ' s', function () { goal = g; info.textContent = 'Meta: ' + g + ' segundos'; }); });
    el('div', ''); var bal = el('div', '🎈'); bal.id = 'xbal'; el('div', '');
    el('button', '🎙️ Empezar', function () {
      if (stream) return;
      var r = run;
      navigator.mediaDevices.getUserMedia({ audio: { noiseSuppression: false, autoGainControl: false } }).then(function (s) {
        if (r !== run || stream) { s.getTracks().forEach(function (t) { t.stop(); }); return; }
        stream = s; ctx = new (window.AudioContext || window.webkitAudioContext)();
        var an = ctx.createAnalyser(); an.fftSize = 1024; ctx.createMediaStreamSource(s).connect(an);
        var data = new Float32Array(an.fftSize), held = 0, won = false;
        clearInterval(timer);
        timer = setInterval(function () {
          an.getFloatTimeDomainData(data);
          var sum = 0; for (var i = 0; i < data.length; i++) sum += data[i] * data[i];
          if (won) return;
          held = Math.sqrt(sum / data.length) > 0.03 ? held + 0.1 : 0;
          bal.style.transform = 'scale(' + (1 + Math.min(held / goal, 1) * 2) + ')';
          info.textContent = held.toFixed(1) + ' / ' + goal + ' s';
          if (held >= goal) { won = true; info.textContent = '¡Lo lograste! 🎉'; window.addStars(1); stop(); say('¡Lo lograste!'); }
        }, 100);
      }).catch(function () { info.textContent = 'No se pudo usar el micrófono. Revisa el permiso.'; });
    });
  }

  function menu() {
    screen('Más actividades', false);
    [['👏 Cuenta las sílabas', function () { quiz('syl', 'Cuenta las sílabas', syllables); }],
     ['🎵 ¿Qué rima?', function () { quiz('rim', '¿Qué rima?', fromRow('rim', RIM, '¿Qué rima con ')); }],
     ['🔤 ¿Con qué sonido termina?', function () { quiz('fin', 'Sonido final', fromRow('fin', FIN, '¿Con qué sonido termina ')); }],
     ['🚂 Empiezan igual', function () { quiz('ini', 'Empiezan igual', fromRow('ini', INI, '¿Qué empieza igual que ')); }],
     ['👄 Gimnasia de la boca', function () { praxias(0); }],
     ['🎈 Infla el globo', balloon]
    ].forEach(function (m) { el('button', m[0], m[1]).style.cssText = 'display:block;width:100%;margin:10px 0'; });
  }
  open.onclick = function () { box.style.display = 'block'; menu(); };
  document.addEventListener('visibilitychange', function () { if (document.hidden && box.style.display === 'block') menu(); });
  window.Extras = { back: function () { if (box.style.display !== 'block') return false; close(); return true; } };
})();
