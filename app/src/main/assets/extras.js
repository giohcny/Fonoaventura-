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
  var SYL = ['sol ☀️ 1','pan 🍞 1','tren 🚆 1','gato 🐱 2','casa 🏠 2','luna 🌙 2','pelota ⚽ 3','zapato 👞 3','caracol 🐌 3','conejo 🐰 3','mariposa 🦋 4','elefante 🐘 4','bicicleta 🚲 4','chocolate 🍫 4','flor 🌸 1','mano ✋ 2','pato 🦆 2','camisa 👕 3','tortuga 🐢 3','dinosaurio 🦕 4'];
  var RIM = [['gato','🐱','🦆 pato','🌙 luna','☀️ sol'],['luna','🌙','🛏️ cuna','🐶 perro','🌸 flor'],['sol','☀️','🐌 caracol','🐱 gato','🍞 pan'],['ratón','🐭','🔘 botón','🏠 casa','🚆 tren'],['rana','🐸','🔔 campana','🐘 elefante','⚽ pelota'],['pan','🍞','🧲 imán','🦆 pato','🌙 luna'],['flor','🌸','🥁 tambor','🐶 perro','🐭 ratón'],['oveja','🐑','👂 oreja','🚲 bicicleta','🍎 manzana'],['pera','🍐','🔥 hoguera','🐶 perro','🌙 luna'],['queso','🧀','🦴 hueso','🐱 gato','🌸 flor'],['mano','✋','🐛 gusano','🏠 casa','🍞 pan'],['boca','👄','🦭 foca','🚆 tren','🐻 oso'],['vela','🕯️','👵 abuela','🦆 pato','☀️ sol'],['abeja','🐝','👂 oreja','⚽ pelota','🐸 sapo'],['campana','🔔','🪟 ventana','🐭 ratón','🍇 uva'],['camión','🚚','✈️ avión','🌳 árbol','🧀 queso'],['conejo','🐰','🪞 espejo','🐘 elefante','🍐 pera'],['silla','🪑','🐿️ ardilla','🐶 perro','🔑 llave'],['diente','🦷','🌉 puente','🐱 gato','🌙 luna'],['león','🦁','🎈 balón','🏠 casa','🌸 flor']];
  var FIN = [['sol','☀️','L','S','A'],['pan','🍞','N','P','O'],['flor','🌸','R','F','L'],['oso','🐻','O','S','A'],['nube','☁️','E','B','U'],['tren','🚆','N','T','R'],['luna','🌙','A','L','N'],['árbol','🌳','L','A','R'],['gato','🐱','O','A','T'],['casa','🏠','A','S','O'],['pez','🐟','S','P','E'],['ratón','🐭','N','R','O'],['tambor','🥁','R','M','O'],['papel','📄','L','P','E'],['leche','🥛','E','L','A'],['limón','🍋','N','L','M'],['collar','📿','R','L','A'],['caracol','🐌','L','C','O'],['pato','🦆','O','P','A'],['avión','✈️','N','A','V']];
  var INI = [['mesa','🪑','🍎 manzana','🐶 perro','🌙 luna'],['pato','🦆','🐶 perro','🐱 gato','☀️ sol'],['sapo','🐸','☀️ sol','🍞 pan','🏠 casa'],['loro','🦜','🌙 luna','🐭 ratón','🦆 pato'],['foca','🦭','🌸 flor','🚆 tren','🐻 oso'],['dado','🎲','🦷 diente','⚽ pelota','🐘 elefante'],['casa','🏠','🛏️ cama','🦆 pato','🌙 luna'],['nube','☁️','🪺 nido','🐱 gato','☀️ sol'],['bota','🥾','🚢 barco','🐭 ratón','🌸 flor'],['gato','🐱','💧 gota','🍞 pan','🎲 dado'],['tren','🚆','🐢 tortuga','🦭 foca','🐻 oso'],['rana','🐸','🌹 rosa','🌙 luna','🦆 pato'],['oso','🐻','👁️ ojo','🍇 uva','🐝 abeja'],['uva','🍇','🦄 unicornio','🐘 elefante','🏝️ isla'],['abeja','🐝','🌳 árbol','🐻 oso','🍇 uva'],['isla','🏝️','🧲 imán','⭐ estrella','✋ mano'],['jirafa','🦒','🧃 jugo','🔑 llave','🐶 perro'],['chivo','🐐','🍫 chocolate','🏠 casa','🌙 luna'],['llave','🔑','🪀 yoyó','🐱 gato','🍞 pan'],['elefante','🐘','⭐ estrella','🏝️ isla','🦄 unicornio']];

  function done(title) {
    screen(title, true); el('div', '🏆').className = 'big'; el('h2', '¡Completaste los 20 ejercicios!'); say('¡Completaste todo!');
  }
  function quiz(title, list, make, order, n) {
    order = order || shuffle(list); n = n || 0;
    if (n >= order.length) return done(title);
    screen(title + ' ' + (n + 1) + '/' + order.length, true);
    var q = make(order[n]), solved = false;
    el('div', q.icon).className = 'big';
    el('h2', q.word);
    el('button', '🔊 Escuchar', function () { say(q.say); });
    el('div', '');
    shuffle([q.ok].concat(q.bad)).forEach(function (o) {
      el('button', o, function () {
        if (solved) return;
        if (o !== q.ok) { this.style.background = '#fecaca'; say('Casi. Inténtalo otra vez.'); return; }
        solved = true; this.style.background = '#bbf7d0'; say('¡Muy bien!'); window.addStars(1);
        var r = run; timer = setTimeout(function () { if (r === run) quiz(title, list, make, order, n + 1); }, 1500);
      });
    });
    say(q.say);
  }
  function fromRow(ask) {
    return function (r) { return { word: r[0], icon: r[1], ok: r[2], bad: r.slice(3), say: ask + r[0] + '?' }; };
  }
  function syllables(item) {
    var p = item.split(' '), n = p[2];
    return { word: p[0], icon: p[1], ok: n, bad: ['1','2','3','4'].filter(function (v) { return v !== n; }), say: 'Da palmadas. ¿Cuántas sílabas tiene ' + p[0] + '?' };
  }

  var PRAX = [['😗','Manda un beso grande'],['😁','Sonríe mostrando los dientes'],['😛','Saca la lengua y guárdala'],['👅','Mueve la lengua de lado a lado'],['😮','Abre grande la boca como una A'],['😙','Sopla suave como apagando una vela'],['🐡','Infla las mejillas'],['🐴','Haz el trote del caballo con la lengua'],['😬','Choca suave los dientes'],['😌','Cierra los labios apretados'],['🤗','Abre y cierra la boca despacio'],['👆','Toca con la lengua detrás de los dientes de arriba'],['👇','Toca con la lengua detrás de los dientes de abajo'],['🔄','Pasa la lengua alrededor de los labios'],['👈','Mueve la mandíbula de lado a lado, suave'],['💋','Haz vibrar los labios: brrr'],['😋','Lame tu labio de arriba'],['🦷','Muerde suave tu labio de abajo'],['🥱','Bosteza grande'],['😄','Alterna sonrisa y beso']];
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
  function balloon(level) {
    level = level || 0;
    if (level >= 20) return done('Infla el globo');
    screen('Infla el globo ' + (level + 1) + '/20', true);
    var sound = ['aaaa','oooo','uuuu','eeee','iiii','mmmm','ssss','ffff','nnnn','llll'][level % 10];
    var goal = 2 + Math.floor(level / 4);
    el('h2', 'Di “' + sound + '” sin parar');
    var info = el('h2', 'Meta: ' + goal + ' segundos');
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
          if (held >= goal) { won = true; info.textContent = '¡Lo lograste! 🎉'; window.addStars(1); stop(); say('¡Lo lograste!'); el('button', 'Siguiente ➡', function () { balloon(level + 1); }); }
        }, 100);
      }).catch(function () { info.textContent = 'No se pudo usar el micrófono. Revisa el permiso.'; });
    });
  }

  function menu() {
    screen('Más actividades', false);
    [['👏 Cuenta las sílabas', function () { quiz('Cuenta las sílabas', SYL, syllables); }],
     ['🎵 ¿Qué rima?', function () { quiz('¿Qué rima?', RIM, fromRow('¿Qué rima con ')); }],
     ['🔤 ¿Con qué sonido termina?', function () { quiz('Sonido final', FIN, fromRow('¿Con qué sonido termina ')); }],
     ['🚂 Empiezan igual', function () { quiz('Empiezan igual', INI, fromRow('¿Qué empieza igual que ')); }],
     ['👄 Gimnasia de la boca', function () { praxias(0); }],
     ['🎈 Infla el globo', function () { balloon(0); }]
    ].forEach(function (m) { el('button', m[0], m[1]).style.cssText = 'display:block;width:100%;margin:10px 0'; });
  }
  open.onclick = function () { box.style.display = 'block'; menu(); };
  document.addEventListener('visibilitychange', function () { if (document.hidden && box.style.display === 'block') menu(); });
  window.Extras = { back: function () { if (box.style.display !== 'block') return false; close(); return true; } };
})();
