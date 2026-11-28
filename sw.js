/* ==============================================================
   SERVICE WORKER — sw.js
   ------------------------------------------------------------
   Responsável por guardar uma "cópia" dos arquivos do app
   para que ele funcione mesmo sem internet (offline).
   ============================================================== */

const NOME_CACHE = "cadastro-alunos-v1";

// Lista de arquivos que vamos guardar em cache
const ARQUIVOS_PARA_CACHE = [
  "./index.html",
  "./css/style.css",
  "./js/script.js",
  "./manifest.json",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
];

// Quando o Service Worker é instalado, guardamos os arquivos em cache
self.addEventListener("install", (evento) => {
  evento.waitUntil(
    caches.open(NOME_CACHE).then((cache) => {
      return cache.addAll(ARQUIVOS_PARA_CACHE);
    })
  );
  self.skipWaiting();
});

// Remove caches antigos quando uma nova versão é ativada
self.addEventListener("activate", (evento) => {
  evento.waitUntil(
    caches.keys().then((chaves) => {
      return Promise.all(
        chaves
          .filter((chave) => chave !== NOME_CACHE)
          .map((chave) => caches.delete(chave))
      );
    })
  );
  self.clients.claim();
});

// Sempre que o app pedir um arquivo, tentamos entregar a versão
// guardada em cache primeiro; se não tiver, buscamos na internet.
self.addEventListener("fetch", (evento) => {
  evento.respondWith(
    caches.match(evento.request).then((respostaCache) => {
      return respostaCache || fetch(evento.request);
    })
  );
});
