const Notification = require('../models/Notification');

// emitter is set during server bootstrap to push realtime events
let io = null;
const setIO = (instance) => { io = instance; };

async function createNotification({ user, type, message, link, meta }) {
  const notif = await Notification.create({ user, type, message, link, meta });
  if (io) io.to(`user:${user}`).emit('notification:new', notif);
  return notif;
}

module.exports = { createNotification, setIO };
