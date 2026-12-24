
const expiry = document.getElementById('expiry');
const expirySummary = document.getElementById('expirySummary');
const analyzeBtn = document.getElementById('analyzeBtn');
const refreshBtn = document.getElementById('refreshBtn');
const statusMessage = document.getElementById('statusMessage');
const signalDisplay = document.getElementById('signalDisplay');
const historyList = document.getElementById('historyList');
const historyCount = document.getElementById('historyCount');

function ema(values, period) {
  const multiplier = 2 / (period + 1);
  let result = values.slice(0, period)
    .reduce((a, b) => a + b, 0) / period;

  for (let i = period; i < values.length; i++) {
    result = (values[i] - result) * multiplier + result;
  }
  return result;
}

function calculateRSI(values, period = 14) {
  let gains = 0;
  let losses = 0;

  for (let i = values.length - period; i < values.length; i++) {
    const change = values[i] - values[i - 1];
    if (change > 0) gains += change;
    else losses -= change;
  }

  if (losses === 0) return 100;

  const rs = (gains / period) / (losses / period);
  return 100 - (100 / (1 + rs));
}

// Synthetic candles for software testing only.
function generateDemoCandles() {
  const candles = [];

  for (let i = 0; i < 80; i++) {
    const close =
      1.0800 +
      i * 0.000012 +
      Math.sin(i * 0.48) * 0.00012 +
      Math.sin(i * 0.13) * 0.00020;

    candles.push(Number(close.toFixed(6)));
  }

  return candles;
}

function runDemoAnalysis() {
  const candles = generateDemoCandles();

  const fastEMA = ema(candles, 9);
  const slowEMA = ema(candles, 21);
  const rsi = calculateRSI(candles);

  let direction = 'WAIT';

  if (fastEMA > slowEMA && rsi < 70) {
    direction = 'BUY';
  } else if (fastEMA < slowEMA && rsi > 30) {
    direction = 'SELL';
  }

  const strength = Math.min(
    95,
    Math.round(
      50 +
      Math.abs(fastEMA - slowEMA) * 100000 +
      Math.abs(rsi - 50) * 0.4
    )
  );

  const trend =
    fastEMA > slowEMA ? 'Bullish' :
    fastEMA < slowEMA ? 'Bearish' : 'Neutral';

  const expiryText = expiry.options[expiry.selectedIndex].text;

  // Display demo result.
  signalDisplay.innerHTML = `
    <div class="signal-icon">◎</div>
    <div>
      <strong>DEMO ${direction}</strong>
      <p>Synthetic candle analysis. Not a live trading signal.</p>
    </div>
  `;

  // Update signal strength.
  const strengthValue = document.querySelector('.strength-row b');
  if (strengthValue) {
    strengthValue.textContent = strength + '/100';
  }

  const meter = document.querySelector('.meter span');
  if (meter) meter.style.width = strength + '%';

  // Update suggested expiry and direction.
  const details = document.querySelectorAll('.signal-details strong');

  if (details[0]) details[0].textContent = expiryText;
  if (details[1]) details[1].textContent = direction;

  // Update market overview.
  const overview = document.querySelectorAll('.overview-grid strong');

  if (overview[0]) overview[0].textContent = trend;
  if (overview[1]) overview[1].textContent = rsi.toFixed(2);
  if (overview[2]) overview[2].textContent =
    fastEMA.toFixed(6) + ' / ' + slowEMA.toFixed(6);

  if (overview[3]) overview[3].textContent = 'DEMO DATA';

  // Add to demo history.
  const time = new Date().toLocaleTimeString();

  const entry = document.createElement('p');
  entry.textContent =
    time + ' — DEMO ' + direction +
    ' | RSI: ' + rsi.toFixed(2);

  historyList.prepend(entry);
  historyList.classList.remove('history-empty');

  historyCount.textContent =
    historyList.querySelectorAll('p').length;

  statusMessage.textContent =
    'DEMO analysis complete. No live market data was used.';

  analyzeBtn.textContent = 'RUN DEMO AGAIN';
}

// Enable demo analysis.
analyzeBtn.disabled = false;
analyzeBtn.style.opacity = '1';
analyzeBtn.textContent = 'RUN DEMO ANALYSIS';

analyzeBtn.addEventListener('click', runDemoAnalysis);

expiry.addEventListener('change', () => {
  expirySummary.textContent =
    expiry.options[expiry.selectedIndex].text;
});

refreshBtn.addEventListener('click', () => {
  statusMessage.textContent =
    'Demo workspace refreshed. Live feed remains disconnected.';
  refreshBtn.textContent = '✓';

  setTimeout(() => {
    refreshBtn.textContent = '↻';
  }, 900);
});

// App installation support.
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

// Offline support.
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
