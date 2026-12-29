(function () {
  if (!window.AndroidBridge) return;
  // Voz sintética: el WebView no implementa speechSynthesis
  window.SpeechSynthesisUtterance = function (text) {
    this.text = text; this.lang = 'es-ES'; this.rate = 1; this.pitch = 1;
  };
  var n = 0, pending = null;
  window.__ttsDone = function (id) {
    if (pending && pending.id === id && pending.u.onend) pending.u.onend();
  };
  Object.defineProperty(window, 'speechSynthesis', {
    configurable: true,
    value: {
      speak: function (u) {
        var id = String(++n); pending = { id: id, u: u };
        AndroidBridge.speak(String(u.text), u.rate, u.pitch, id);
      },
      cancel: function () { AndroidBridge.stop(); }
    }
  });
  // Descargas de grabaciones (enlaces blob:)
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[download]');
    if (!a || a.href.indexOf('blob:') !== 0) return;
    e.preventDefault();
    var name = a.download;
    fetch(a.href).then(function (r) { return r.blob(); }).then(function (blob) {
      var reader = new FileReader();
      reader.onload = function () {
        AndroidBridge.saveFile(name, blob.type || 'audio/webm', String(reader.result).split(',')[1]);
      };
      reader.readAsDataURL(blob);
    });
  }, true);
})();
