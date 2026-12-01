self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("push", (event) => {
  const { title, body, url, requireInteraction } = event.data.json();
  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      requireInteraction,
      icon: "/icon/192",
      data: { url },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = new URL(event.notification.data.url, self.location.origin).href;
  event.waitUntil(
    self.clients
      .matchAll({ type: "window" })
      .then(([appWindow]) =>
        appWindow
          ? appWindow.focus().then((client) => client.navigate(url))
          : self.clients.openWindow(url),
      ),
  );
});
