// Estoque (Gelo e Gela 08) - abre offline sem travar atualizacoes.
// Navegacao: rede primeiro (versao nova sempre que houver internet),
// cache apenas como reserva quando estiver sem conexao.
var CACHE = "estoque-v2";
self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return cache.addAll(["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./icon.svg"]);
    }).then(function () { return self.skipWaiting(); })
  );
});
self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        return key === CACHE ? null : caches.delete(key);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});
self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (req.method !== "GET" || req.mode !== "navigate") return;
  event.respondWith(
    fetch(req).then(function (res) {
      var copy = res.clone();
      caches.open(CACHE).then(function (cache) { cache.put("./index.html", copy); });
      return res;
    }).catch(function () {
      return caches.match("./index.html").then(function (cached) {
        return cached || caches.match("./");
      });
    })
  );
});
