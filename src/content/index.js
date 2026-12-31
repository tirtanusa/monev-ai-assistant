/**
 * Content script untuk halaman monev.maganghub.kemnaker.go.id.
 * Implementasi penuh DOM injection akan dikerjakan pada Task 4.
 */
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === 'PING') {
    sendResponse({ ok: true });
  }
  return false;
});
