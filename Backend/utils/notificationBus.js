const subscribers = /* @__PURE__ */ new Map();
function subscribeNotificationStream(userId, res) {
  let clients = subscribers.get(userId);
  if (!clients) {
    clients = /* @__PURE__ */ new Set();
    subscribers.set(userId, clients);
  }
  clients.add(res);
  return () => {
    const existing = subscribers.get(userId);
    if (!existing) return;
    existing.delete(res);
    if (existing.size === 0) {
      subscribers.delete(userId);
    }
  };
}
function publishNotificationEvent(userId, payload) {
  const clients = subscribers.get(userId);
  if (!clients || clients.size === 0) return;
  const serialized = JSON.stringify({
    ...payload,
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  });
  const frame = `event: ${payload.type}
data: ${serialized}

`;
  for (const res of clients) {
    try {
      res.write(frame);
    } catch {
      clients.delete(res);
    }
  }
}
export {
  publishNotificationEvent,
  subscribeNotificationStream
};
