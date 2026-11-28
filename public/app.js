// SSR.FUN Reserve Terminal & Protocol Intelligence Studio
// Frontend Engine & Reactive State Machine

let currentModule = 'overview';
let currentReserveId = 0;
let livePrices = {
  SOL: 142.85,
  USDC: 1.00,
  JUP: 0.892,
  PYTH: 0.384,
  sNVDA: 138.50,
  sTSLA: 345.20,
  sAAPL: 232.80,
  sSPY: 598.40
};

// Current Architect Basket
let basketAssets = [
  { symbol: 'SOL', name: 'Solana Native', weightBps: 5000, price: 142.85 },
  { symbol: 'JUP', name: 'Jupiter DEX', weightBps: 2500, price: 0.892 },
  { symbol: 'PYTH', name: 'Pyth Network', weightBps: 1500, price: 0.384 },
  { symbol: 'USDC', name: 'USD Coin', weightBps: 1000, price: 1.00 }
];

document.addEventListener('DOMContentLoaded', () => {
  if (window.lucide) {
    window.lucide.createIcons();
  }
  setupNavigation();
  setupEventListeners();
  fetchStatusAndPrices();
  fetchPdas(currentReserveId);
  fetchReserveDecode(currentReserveId);
  renderArchitectBasket();
  calculateRevenueSimulation();
  updateThesisText();

  // Poll status every 15s
  setInterval(fetchStatusAndPrices, 15000);
});

// Toast Helper
function showToast(msg) {
  const toast = document.getElementById('toast');
  const toastMsg = document.getElementById('toast-msg');
  if (!toast || !toastMsg) return;
  toastMsg.textContent = msg;
  toast.classList.remove('translate-y-20', 'opacity-0');
  toast.classList.add('translate-y-0', 'opacity-100');
  setTimeout(() => {
    toast.classList.remove('translate-y-0', 'opacity-100');
    toast.classList.add('translate-y-20', 'opacity-0');
  }, 2500);
}

// Navigation Tab Switcher
function setupNavigation() {
  const navButtons = document.querySelectorAll('.nav-item');
  navButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetModule = btn.getAttribute('data-module');
      switchModule(targetModule);
    });
  });
}

function switchModule(moduleName) {
  currentModule = moduleName;
  document.querySelectorAll('.workspace-section').forEach(sec => sec.classList.add('hidden'));
  const targetSec = document.getElementById(`module-${moduleName}`);
  if (targetSec) targetSec.classList.remove('hidden');

  // Update nav item active states
  document.querySelectorAll('.nav-item').forEach(btn => {
    const isTarget = btn.getAttribute('data-module') === moduleName;
    if (isTarget) {
      btn.className = 'nav-item w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium text-white bg-white/10 transition border border-white/10';
    } else {
      btn.className = 'nav-item w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium text-slate-400 hover:text-white hover:bg-white/5 transition border border-transparent';
    }
  });

  if (window.lucide) window.lucide.createIcons();
}

// Global quick selector
window.selectReserve = function(id) {
  currentReserveId = id;
  const input = document.getElementById('input-reserve-id');
  if (input) input.value = id;
  fetchPdas(id);
  fetchReserveDecode(id);
  switchModule('pda-decoder');
  showToast(`Loaded Reserve #${id}`);
};

// Event Listeners Setup
function setupEventListeners() {
  document.getElementById('btn-derive-pda')?.addEventListener('click', () => {
    const id = parseInt(document.getElementById('input-reserve-id').value || '0', 10);
    fetchPdas(id);
    fetchReserveDecode(id);
  });

  document.getElementById('btn-export-thesis')?.addEventListener('click', () => {
    switchModule('thesis');
  });

  document.getElementById('btn-copy-thesis')?.addEventListener('click', () => {
    const text = document.getElementById('thesis-text-area').value;
    navigator.clipboard.writeText(text);
    showToast('Investment Thesis copied for X!');
  });

  document.getElementById('btn-copy-feedback')?.addEventListener('click', () => {
    const feedback = `[SSR.FUN Beta Feedback]
1. Token-2022 Transfer Fee: Fractional sub-cent transfers bypass 0.15% fee due to integer truncation. Fix with min 1 unit floor.
2. Atomic Multi-Asset Redemption: Needs fallback USDC routing or slippage tolerance vector to avoid atomic reverts.
3. Holder Share Streaming: Add linear countdown progress bar for the 24h streaming release into backing liquidity.
4. Daily TVL Dilution Clock: Enforce reentrancy guard so mints in the same slot don't skew fee dilution checkpoint.`;
    navigator.clipboard.writeText(feedback);
    showToast('Beta feedback copied for in-app submission!');
  });

  // Simulator Sliders
  const simIds = ['sim-swap-vol', 'sim-tvl', 'sim-mint-vol', 'sim-mint-fee', 'sim-annual-fee', 'sim-holder-share'];
  simIds.forEach(id => {
    document.getElementById(id)?.addEventListener('input', () => {
      updateSimLabels();
      calculateRevenueSimulation();
    });
  });

  document.getElementById('btn-run-sim')?.addEventListener('click', calculateRevenueSimulation);

  document.getElementById('btn-add-asset')?.addEventListener('click', () => {
    if (basketAssets.length >= 6) {
      showToast('Maximum 6 assets reached in demo mode');
      return;
    }
    const available = [
      { symbol: 'sNVDA', name: 'Nvidia Stock (Tokenized)', price: livePrices.sNVDA || 138.5 },
      { symbol: 'sTSLA', name: 'Tesla Stock (Tokenized)', price: livePrices.sTSLA || 345.2 },
      { symbol: 'sSPY', name: 'S&P 500 ETF (Tokenized)', price: livePrices.sSPY || 598.4 }
    ];
    const next = available.find(a => !basketAssets.some(b => b.symbol === a.symbol));
    if (next) {
      basketAssets.push({ ...next, weightBps: 1000 });
      redistributeWeights();
      renderArchitectBasket();
      showToast(`Added ${next.symbol} to Reserve basket`);
    }
  });

  document.getElementById('btn-reset-architect')?.addEventListener('click', () => {
    basketAssets = [
      { symbol: 'SOL', name: 'Solana Native', weightBps: 5000, price: livePrices.SOL },
      { symbol: 'JUP', name: 'Jupiter DEX', weightBps: 2500, price: livePrices.JUP },
      { symbol: 'PYTH', name: 'Pyth Network', weightBps: 1500, price: livePrices.PYTH },
      { symbol: 'USDC', name: 'USD Coin', weightBps: 1000, price: 1.00 }
    ];
    renderArchitectBasket();
    showToast('Reset to default allocation');
  });
}

// Fetch status & prices
async function fetchStatusAndPrices() {
  try {
    const res = await fetch('/api/status');
    if (!res.ok) return;
    const data = await res.json();
    
    // Update header
    if (data.slot) {
      document.getElementById('header-slot').textContent = data.slot.toLocaleString();
    }
    if (data.prices) {
      livePrices = { ...livePrices, ...data.prices };
      document.getElementById('header-sol-price').textContent = `$${livePrices.SOL.toFixed(2)}`;
      
      const solEl = document.getElementById('price-sol');
      if (solEl) solEl.textContent = `$${livePrices.SOL.toFixed(2)}`;
      const jupEl = document.getElementById('price-jup');
      if (jupEl) jupEl.textContent = `$${livePrices.JUP.toFixed(3)}`;
      const pythEl = document.getElementById('price-pyth');
      if (pythEl) pythEl.textContent = `$${livePrices.PYTH.toFixed(3)}`;
      const snvdaEl = document.getElementById('price-snvda');
      if (snvdaEl) snvdaEl.textContent = `$${livePrices.sNVDA.toFixed(2)}`;
    }
  } catch (err) {
    // console.log('Status polling fallback active');
  }
}

// Fetch and render PDAs
async function fetchPdas(reserveId) {
  try {
    const res = await fetch(`/api/pda/derive?reserveId=${reserveId}`);
    if (!res.ok) return;
    const data = await res.json();
    const tbody = document.getElementById('pda-table-body');
    if (!tbody) return;

    tbody.innerHTML = '';
    const entries = [
      { name: 'ProtocolConfig', ...data.pdas.protocolConfig },
      { name: 'Reserve', ...data.pdas.reserve },
      { name: 'Reserve Token Mint', ...data.pdas.reserveTokenMint },
      { name: 'Mint Authority (Signer)', ...data.pdas.mintAuthority },
      { name: 'Vault Authority (Signer)', ...data.pdas.vaultAuthority },
      { name: 'Transfer Fee Authority', ...data.pdas.transferFeeAuthority },
      { name: 'Liquidity Revenue Pool', ...data.pdas.liquidityRevenue }
    ];

    entries.forEach(item => {
      const tr = document.createElement('tr');
      tr.className = 'hover:bg-white/5 transition';
      tr.innerHTML = `
        <td class="py-2.5 px-3 font-semibold text-white">${item.name}</td>
        <td class="py-2.5 px-3 text-slate-400 text-[11px]">${item.seed}</td>
        <td class="py-2.5 px-3 text-cyan-400 font-bold tracking-tight">${item.address}</td>
        <td class="py-2.5 px-3 text-center text-slate-400">${item.bump}</td>
        <td class="py-2.5 px-3 text-right">
          <button onclick="navigator.clipboard.writeText('${item.address}'); showToast('Copied PDA: ${item.name}');" class="px-2 py-1 rounded bg-brand-card hover:bg-brand-hover text-[11px] border border-white/10 text-slate-200">
            Copy
          </button>
        </td>
      `;
      tbody.appendChild(tr);
    });
  } catch (err) {
    console.error('PDA fetch error:', err);
  }
}

// Fetch and render binary layout
async function fetchReserveDecode(reserveId) {
  try {
    const res = await fetch(`/api/reserve/decode?reserveId=${reserveId}`);
    if (!res.ok) return;
    const data = await res.json();
    
    document.getElementById('binary-reserve-name').textContent = `${data.name} (ID: ${data.reserveId})`;
    document.getElementById('card-reserve-name').textContent = data.name;
    document.getElementById('card-current-nav').textContent = `$${data.navPerToken}`;

    const navNum = parseFloat(data.navPerToken);
    const pnlPct = (((navNum - 50.0) / 50.0) * 100).toFixed(2);
    document.getElementById('card-pnl-pct').textContent = `+${pnlPct}%`;

    const tbody = document.getElementById('binary-table-body');
    if (!tbody) return;
    tbody.innerHTML = '';

    data.layoutFields.forEach(f => {
      const tr = document.createElement('tr');
      tr.className = 'hover:bg-white/5 transition';
      tr.innerHTML = `
        <td class="py-2 px-2.5 text-slate-400">${f.offset}</td>
        <td class="py-2 px-2.5 text-slate-400">${f.size}B</td>
        <td class="py-2 px-2.5 text-white font-medium">${f.field}</td>
        <td class="py-2 px-2.5 text-slate-400">${f.type}</td>
        <td class="py-2 px-2.5 text-cyan-400 text-[11px]">${f.valueHex}</td>
        <td class="py-2 px-2.5 text-emerald-400 font-semibold truncate max-w-[200px]" title="${f.display}">${f.display}</td>
      `;
      tbody.appendChild(tr);
    });
  } catch (e) {
    console.error('Binary decode fetch error:', e);
  }
}

// Architect Basket Rendering
function renderArchitectBasket() {
  const container = document.getElementById('architect-assets-list');
  if (!container) return;
  container.innerHTML = '';

  let currentTotalWeight = 0;
  let totalNav = 0;

  basketAssets.forEach((asset, idx) => {
    currentTotalWeight += asset.weightBps;
    totalNav += (asset.price * asset.weightBps) / 10000;

    const row = document.createElement('div');
    row.className = 'p-3 bg-brand-card/80 border border-white/5 rounded-lg space-y-2';
    row.innerHTML = `
      <div class="flex items-center justify-between text-xs">
        <div class="flex items-center gap-2">
          <span class="font-bold text-white">${asset.symbol}</span>
          <span class="text-slate-400 text-[11px]">${asset.name}</span>
        </div>
        <div class="flex items-center gap-3 font-mono">
          <span class="text-slate-400">Price: $${asset.price.toFixed(2)}</span>
          <span class="text-emerald-400 font-bold">${(asset.weightBps / 100).toFixed(1)}% (${asset.weightBps} bps)</span>
        </div>
      </div>
      <input type="range" min="0" max="10000" step="100" value="${asset.weightBps}" data-idx="${idx}" class="asset-weight-slider w-full accent-emerald-500">
    `;
    container.appendChild(row);
  });

  const weightInd = document.getElementById('total-weight-indicator');
  if (weightInd) {
    weightInd.textContent = `${currentTotalWeight} / 10,000 bps (${(currentTotalWeight / 100).toFixed(1)}%)`;
    if (currentTotalWeight === 10000) {
      weightInd.className = 'text-xs font-mono font-bold text-emerald-400';
    } else {
      weightInd.className = 'text-xs font-mono font-bold text-amber-400';
    }
  }

  document.getElementById('architect-nav').textContent = `$${totalNav.toFixed(2)}`;
  document.getElementById('card-current-nav').textContent = `$${totalNav.toFixed(2)}`;
  const pnlPct = (((totalNav - 50.0) / 50.0) * 100).toFixed(2);
  document.getElementById('card-pnl-pct').textContent = `${pnlPct >= 0 ? '+' : ''}${pnlPct}%`;

  // Attach slider events
  document.querySelectorAll('.asset-weight-slider').forEach(slider => {
    slider.addEventListener('input', (e) => {
      const idx = parseInt(e.target.getAttribute('data-idx'), 10);
      basketAssets[idx].weightBps = parseInt(e.target.value, 10);
      renderArchitectBasket();
      updateThesisText();
    });
  });
}

function redistributeWeights() {
  const count = basketAssets.length;
  const each = Math.floor(10000 / count);
  basketAssets.forEach((a, i) => {
    a.weightBps = i === count - 1 ? 10000 - each * (count - 1) : each;
  });
}

// Simulator Update & API Call
function updateSimLabels() {
  const swapVol = parseInt(document.getElementById('sim-swap-vol').value, 10);
  const tvl = parseInt(document.getElementById('sim-tvl').value, 10);
  const mintVol = parseInt(document.getElementById('sim-mint-vol').value, 10);
  const mintFee = parseInt(document.getElementById('sim-mint-fee').value, 10);
  const annualFee = parseInt(document.getElementById('sim-annual-fee').value, 10);
  const holderShare = parseInt(document.getElementById('sim-holder-share').value, 10);

  document.getElementById('val-swap-vol').textContent = `$${swapVol.toLocaleString()}`;
  document.getElementById('val-tvl').textContent = `$${tvl.toLocaleString()}`;
  document.getElementById('val-mint-vol').textContent = `$${mintVol.toLocaleString()}`;
  document.getElementById('val-mint-fee').textContent = `${(mintFee / 100).toFixed(1)}% (${mintFee} bps)`;
  document.getElementById('val-annual-fee').textContent = `${(annualFee / 100).toFixed(1)}% (${annualFee} bps)`;
  document.getElementById('val-holder-share').textContent = `${holderShare}%`;
}

async function calculateRevenueSimulation() {
  const swapVol = parseInt(document.getElementById('sim-swap-vol')?.value || '1000000', 10);
  const tvl = parseInt(document.getElementById('sim-tvl')?.value || '5000000', 10);
  const mintVol = parseInt(document.getElementById('sim-mint-vol')?.value || '250000', 10);
  const mintFee = parseInt(document.getElementById('sim-mint-fee')?.value || '100', 10);
  const annualFee = parseInt(document.getElementById('sim-annual-fee')?.value || '200', 10);
  const holderShare = parseInt(document.getElementById('sim-holder-share')?.value || '50', 10);

  try {
    const res = await fetch('/api/simulate/revenue', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        monthlyVolumeUsdc: swapVol,
        tvlUsdc: tvl,
        mintVolumeUsdc: mintVol,
        mintFeeBps: mintFee,
        annualFeeBps: annualFee,
        holderSharePct: holderShare
      })
    });
    if (!res.ok) return;
    const data = await res.json();
    const bd = data.breakdown;

    document.getElementById('rev-creator-monthly').textContent = `$${parseFloat(bd.creatorEarnings.totalMonthly).toLocaleString()}`;
    document.getElementById('rev-creator-annual').textContent = `$${parseFloat(bd.creatorEarnings.annualizedRunrate).toLocaleString()} / yr`;
    document.getElementById('rev-protocol-monthly').textContent = `$${parseFloat(bd.protocolTreasury.totalMonthly).toLocaleString()}`;
    document.getElementById('rev-holder-monthly').textContent = `$${parseFloat(bd.holderValueAccrual.totalMonthlyBacking).toLocaleString()}`;
    document.getElementById('rev-holder-apy').textContent = `+${bd.holderValueAccrual.effectiveApyBoostPct}% APY`;
  } catch (e) {
    console.error('Simulation error:', e);
  }
}

// Generate structured investment thesis text for X
function updateThesisText() {
  const nav = document.getElementById('architect-nav')?.textContent || '$74.20';
  const pnlPct = document.getElementById('card-pnl-pct')?.textContent || '+48.40%';
  const assetSummary = basketAssets.map(a => `${a.symbol} (${(a.weightBps / 100).toFixed(0)}%)`).join(', ');

  const thesis = `🚀 Investment Thesis: Alpha Solana Growth Reserve ($ASGR) on @strategicsuperr (SSR.FUN)

1/ Decentralized Reserve Architecture:
Our reserve is 100% on-chain backed on Solana Mainnet (Program 8hTW7f...FwH9) using Token-2022 Transfer Fee (0.15%).
Basket allocation: ${assetSummary}.

2/ Valuation & Performance:
• Launch NAV: $50.00
• Live NAV: ${nav}
• Net PnL: ${pnlPct} 📈
Built & verified with SSR.FUN Reserve Terminal.

3/ Why this thesis wins:
Combines high-beta Solana infrastructure (SOL + JUP + PYTH) with stable backing (USDC) and a permanent 80/20 fee engine that streams 50% creator fees back into holder liquidity every 24 hours.

Mint or trade on SSR: https://ssr.fun/#/campaign
#Solana #SSR #Token2022 #DeFi`;

  const textarea = document.getElementById('thesis-text-area');
  if (textarea) textarea.value = thesis;
}
