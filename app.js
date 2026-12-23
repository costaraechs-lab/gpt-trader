const expiry = document.getElementById('expiry');
const expirySummary = document.getElementById('expirySummary');
const analyzeBtn = document.getElementById('analyzeBtn');
const refreshBtn = document.getElementById('refreshBtn');
const statusMessage = document.getElementById('statusMessage');
const historyList = document.getElementById('historyList');
const historyCount = document.getElementById('historyCount');

expiry.addEventListener('change', () => expirySummary.textContent = expiry.value);

function showUnavailableMessage() {
  statusMessage.textContent = 'No verified EUR/USD OTC feed is connected. GPT Trader will not invent a BUY or SELL signal.';
  analyzeBtn.textContent = 'DATA FEED NOT CONNECTED';
  analyzeBtn.disabled = true;
  analyzeBtn.style.opacity = '.7';
}
analyzeBtn.addEventListener('click', showUnavailableMessage);
refreshBtn.addEventListener('click', () => {
  statusMessage.textContent = 'Dashboard refreshed. Waiting for a verified OTC data connection.';
  refreshBtn.textContent = '✓';
  setTimeout(() => refreshBtn.textContent = '↻', 900);
});
showUnavailableMessage();

let deferredPrompt;
const installBtn = document.getElementById('installBtn');
window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  deferredPrompt = event;
  installBtn.hidden = false;
});
installBtn.addEventListener('click', async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  await deferredPrompt.userChoice;
  deferredPrompt = null;
  installBtn.hidden = true;
});
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
