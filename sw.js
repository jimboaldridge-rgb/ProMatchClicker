const CACHE_NAME = "ProMatchClicker-v0.2.1";

const APP_FILES = [
    "./",
    "./index.html",
    "./style.css",
    "./app.js",
    "./manifest.json",
    "./icon-192.png",
    "./icon-512.png"
];

// Install and cache essential app files
self.addEventListener("install", event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(APP_FILES))
            .then(() => self.skipWaiting())
    );
});

// Remove outdated app caches
self.addEventListener("activate", event => {
    event.waitUntil(
        caches.keys()
            .then(keys => Promise.all(
                keys
                    .filter(key =>
                        key.startsWith("ProMatchClicker-") &&
                        key !== CACHE_NAME
                    )
                    .map(key => caches.delete(key))
            ))
            .then(() => self.clients.claim())
    );
});

// Serve cached files when offline
self.addEventListener("fetch", event => {
    if (event.request.method !== "GET") return;

    const url = new URL(event.request.url);

    if (url.origin !== self.location.origin) return;

    event.respondWith(
        caches.match(event.request)
            .then(cachedResponse => {
                if (cachedResponse) {
                    return cachedResponse;
                }

                return fetch(event.request)
                    .catch(() => {
                        if (event.request.mode === "navigate") {
                            return caches.match("./index.html");
                        }

                        return new Response(
                            "Resource unavailable offline",
                            { status: 503 }
                        );
                    });
            })
    );
});
function saveMatchToDB(match) {
    return new Promise((resolve, reject) => {

        if (!fishingDB) {
            reject(new Error("Database not ready"));
            return;
        }

        const transaction = fishingDB.transaction(
            "matches",
            "readwrite"
        );

        const store = transaction.objectStore("matches");

        transaction.oncomplete = () => {
            console.log("Match saved:", match.matchId);
            resolve(match.matchId);
        };

        transaction.onerror = () => {
            reject(transaction.error);
        };

        transaction.onabort = () => {
            reject(transaction.error);
        };

        store.put(match);
    });
}

function getAllMatchesFromDB() {
    return new Promise((resolve, reject) => {

        if (!fishingDB) {
            reject(new Error("Database not ready"));
            return;
        }

        const transaction = fishingDB.transaction(
            "matches",
            "readonly"
        );

        const store = transaction.objectStore("matches");

        const request = store.getAll();

        request.onsuccess = () => {
            resolve(request.result);
        };

        request.onerror = () => {
            reject(request.error);
        };
    });
}
