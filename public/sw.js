self.addEventListener('backgroundfetchsuccess', (event) => {
    const bgFetch = event.registration;

    event.waitUntil(
        (async function () {
            // Create/open a cache.
            const cache = await caches.open('my-uploads');
            const records = await bgFetch.matchAll();

            const promises = records.map(async (record) => {
                try {
                    const response = await record.responseReady;
                    await cache.put(record.request, response);
                } catch (err) {
                    console.error('Download failed:', err);
                }
            });

            await Promise.all(promises);

            // Notify the client (frontend)
            const clients = await self.clients.matchAll({ includeUncontrolled: true });
            clients.forEach(client => {
                client.postMessage({
                    type: 'BG_FETCH_SUCCESS',
                    id: bgFetch.id
                });
            });
        })()
    );
});

self.addEventListener('backgroundfetchfail', (event) => {
    console.log('Background Fetch failed', event.registration);
    event.waitUntil(
        (async function () {
            const clients = await self.clients.matchAll({ includeUncontrolled: true });
            clients.forEach(client => {
                client.postMessage({
                    type: 'BG_FETCH_FAIL',
                    id: event.registration.id
                });
            });
        })()
    );
});

self.addEventListener('backgroundfetchclick', (event) => {
    event.waitUntil(
        (async function () {
            const clients = await self.clients.matchAll();
            const focused = clients.find(client => {
                return client.visibilityState === 'visible' && client.focused
            });

            if (focused) {
                // await focused.focus(); // Not always allowed
            } else {
                await self.clients.openWindow('/gallery');
            }
        })()
    );
});

self.addEventListener('install', () => {
    self.skipWaiting();
});

self.addEventListener('activate', (event) => {
    event.waitUntil(self.clients.claim());
});
