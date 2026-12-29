(function () {
  var claves = ['a','e','i','o','u','m','p','b','f','t','d','s','n','l','r_suave','rr','k','g','j','ch','ñ','y'];
  var lista = document.getElementById('studio-phoneme-list');
  var input = document.createElement('input');
  input.type = 'file'; input.multiple = true; input.accept = 'audio/*,video/webm'; input.style.display = 'none';
  var boton = document.createElement('button');
  boton.type = 'button'; boton.textContent = '📂 Importar grabaciones';
  boton.style.cssText = 'display:block;width:100%;margin:8px 0;padding:12px;border-radius:16px;background:#7c3aed;color:#fff;font-weight:800';
  var aviso = document.createElement('p');
  aviso.style.cssText = 'text-align:center;font-weight:700';
  boton.onclick = function () { input.click(); };
  lista.parentNode.insertBefore(boton, lista);
  lista.parentNode.insertBefore(aviso, lista);
  lista.parentNode.insertBefore(input, lista);
  input.onchange = function () {
    var ok = 0, omitidos = [];
    Promise.all(Array.from(input.files).map(function (f) {
      // "m (1).webm" -> "m"; las versiones anteriores guardaban la ñ como "_"
      var k = f.name.normalize('NFC').toLowerCase().replace(/\.[^.]*$/, '').replace(/ ?\(\d+\)$/, '');
      if (k === '_') k = 'ñ';
      if (claves.indexOf(k) < 0) { omitidos.push(f.name); return; }
      return f.arrayBuffer().then(function (datos) {
        window.saveRecordingToDB(k, new Blob([datos], { type: f.type || 'audio/webm' })); ok++;
      }).catch(function () { omitidos.push(f.name); });
    })).then(function () {
      input.value = '';
      window.renderVoiceStudioList();
      aviso.textContent = 'Importadas: ' + ok + (omitidos.length ? '. No reconocidas: ' + omitidos.join(', ') : '');
    });
  };
})();
