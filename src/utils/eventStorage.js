// イベントストレージユーティリティ
// ElectronのIPCを使ってファイルに保存・読み込み

export const saveEvents = async (events) => {
  if (window.electronAPI) {
    // Electron環境
    try {
      await window.electronAPI.saveEvents(events);
    } catch (error) {
      console.error('Failed to save events:', error);
      // フォールバック: localStorage
      localStorage.setItem('calendarEvents', JSON.stringify(events));
    }
  } else {
    // 開発環境（ブラウザ）ではlocalStorageを使用
    localStorage.setItem('calendarEvents', JSON.stringify(events));
  }
};

export const loadEvents = async () => {
  if (window.electronAPI) {
    // Electron環境
    try {
      const events = await window.electronAPI.loadEvents();
      return events || {};
    } catch (error) {
      console.error('Failed to load events:', error);
      // フォールバック: localStorage
      const stored = localStorage.getItem('calendarEvents');
      return stored ? JSON.parse(stored) : {};
    }
  } else {
    // 開発環境（ブラウザ）ではlocalStorageを使用
    const stored = localStorage.getItem('calendarEvents');
    return stored ? JSON.parse(stored) : {};
  }
};

export const watchEvents = (callback) => {
  if (window.electronAPI) {
    // Electron環境
    window.electronAPI.onEventsUpdated(callback);
    return () => {
      window.electronAPI.removeEventsUpdatedListener();
    };
  }
  return () => {};
};

