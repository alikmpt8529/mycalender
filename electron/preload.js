const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  loadEvents: () => ipcRenderer.invoke('load-events'),
  saveEvents: (events) => ipcRenderer.invoke('save-events', events),
  onEventsUpdated: (callback) => {
    ipcRenderer.on('events-updated', (event, events) => callback(events));
  },
  removeEventsUpdatedListener: () => {
    ipcRenderer.removeAllListeners('events-updated');
  },
});

