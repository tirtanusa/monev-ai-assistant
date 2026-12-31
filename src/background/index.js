/**
 * Background Service Worker untuk konfigurasi awal ekstensi.
 * Ikon toolbar membuka Popup secara default; Side Panel dibuka lewat tombol di Popup.
 */
function configureSidePanel() {
  if (chrome.sidePanel?.setPanelBehavior) {
    chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: false }).catch(() => {});
  }
}

chrome.runtime.onInstalled.addListener(() => {
  configureSidePanel();
});

chrome.runtime.onStartup.addListener(() => {
  configureSidePanel();
});

configureSidePanel();
