/**
 * Service Worker for Push Notifications
 * 
 * Handles:
 * - Push notifications when app is in background or closed
 * - Notification click events
 * - Background message handling
 */

// Listen for push notifications
self.addEventListener('push', (event) => {
  console.log('🔔 Push notification received:', event);

  if (!event.data) {
    console.warn('No data in push event');
    return;
  }

  try {
    const data = event.data.json();
    const { notification, data: customData } = data;

    const options = {
      body: notification?.body || '',
      icon: '/icon-192x192.png',
      badge: '/badge-72x72.png',
      tag: customData?.messageId || 'notification',
      requireInteraction: customData?.type === 'call', // Keep call notifications visible
      data: customData || {},
      actions: [
        {
          action: 'open',
          title: 'Open',
        },
        {
          action: 'close',
          title: 'Close',
        },
      ],
    };

    event.waitUntil(
      self.registration.showNotification(notification?.title || 'Chat App', options)
    );
  } catch (error) {
    console.error('❌ Error handling push notification:', error);
    // Fallback: show generic notification
    event.waitUntil(
      self.registration.showNotification('New Notification', {
        body: 'You have a new message',
        icon: '/icon-192x192.png',
      })
    );
  }
});

// Listen for notification clicks
self.addEventListener('notificationclick', (event) => {
  console.log('📢 Notification clicked:', event.notification.tag);

  event.notification.close();

  const data = event.notification.data || {};
  const urlToOpen = data.link || '/';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      // Check if app is already open in a window/tab
      for (let i = 0; i < windowClients.length; i++) {
        const client = windowClients[i];
        if (client.url === urlToOpen && 'focus' in client) {
          return client.focus();
        }
      }

      // If not open, open new window
      if (clients.openWindow) {
        return clients.openWindow(urlToOpen);
      }
    })
  );
});

// Listen for notification close
self.addEventListener('notificationclose', (event) => {
  console.log('❌ Notification closed:', event.notification.tag);
});

// Handle messages from the app
self.addEventListener('message', (event) => {
  console.log('💌 Message from app:', event.data);

  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

// Install event - cache assets
self.addEventListener('install', (event) => {
  console.log('📦 Service Worker installing...');
  self.skipWaiting();
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  console.log('✅ Service Worker activated');
  event.waitUntil(clients.claim());
});

// Handle background sync (optional - for offline message sending)
if ('SyncManager' in self) {
  self.addEventListener('sync', (event) => {
    console.log('🔄 Background sync event:', event.tag);

    if (event.tag === 'sync-messages') {
      event.waitUntil(
        // Notify the app to sync messages
        clients.matchAll().then((clientList) => {
          clientList.forEach((client) => {
            client.postMessage({
              type: 'SYNC_MESSAGES',
              timestamp: new Date().toISOString(),
            });
          });
        })
      );
    }
  });
}