const MOCK_TRAINS = [
  { id: '15906', name: 'Vivek Express (Longest Route)', from: 'Dibrugarh', to: 'Kanyakumari', status: 'caution', delayMin: 18, platform: '1', eta: '18:45', speed: 92, lastSignal: 'Vijayawada' },
  { id: '12301', name: 'Rajdhani Express', from: 'Howrah', to: 'New Delhi', status: 'clear', delayMin: 0, platform: '4', eta: '10:20', speed: 130, lastSignal: 'Kanpur Central' },
  { id: '12238', name: 'Begampura Express', from: 'Varanasi', to: 'Jammu Tawi', status: 'danger', delayMin: 45, platform: '2', eta: '07:45', speed: 68, lastSignal: 'Lucknow' },
  { id: '15029', name: 'Gorakhpur-Pune Express', from: 'Gorakhpur', to: 'Pune', status: 'caution', delayMin: 22, platform: '3', eta: '11:20', speed: 84, lastSignal: 'Manmad' },
  { id: '12604', name: 'Chennai Express', from: 'Mumbai', to: 'Chennai', status: 'clear', delayMin: 5, platform: '6', eta: '09:20', speed: 112, lastSignal: 'Guntakal' },
  { id: '12377', name: 'Garib Rath Express', from: 'Kolkata', to: 'New Delhi', status: 'clear', delayMin: 0, platform: '5', eta: '08:20', speed: 115, lastSignal: 'Dhanbad' },
  { id: '12002', name: 'Shatabdi Express', from: 'New Delhi', to: 'Rani Kamlapati', status: 'clear', delayMin: 2, platform: '1', eta: '06:10', speed: 135, lastSignal: 'Agra Cantt' },
  { id: '12229', name: 'Lucknow Mail', from: 'Lucknow', to: 'New Delhi', status: 'clear', delayMin: 1, platform: '7', eta: '10:01', speed: 105, lastSignal: 'Ghaziabad' },
  { id: '12633', name: 'Kanyakumari Express', from: 'Chennai Egmore', to: 'Kanyakumari', status: 'caution', delayMin: 15, platform: '2', eta: '17:40', speed: 88, lastSignal: 'Madurai' },
  { id: '22832', name: 'Yesvantpur–Howrah Express', from: 'Yesvantpur', to: 'Howrah', status: 'danger', delayMin: 64, platform: '—', eta: '05:30', speed: 45, lastSignal: 'Visakhapatnam' }
];

function initSidebarToggle() {
  const shell = document.querySelector('.app-shell');
  const sidebar = document.querySelector('.sidebar');
  const topbar = document.querySelector('.topbar');
  if (!shell || !sidebar || !topbar) return;

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'sidebar-toggle';
  toggle.setAttribute('aria-label', 'Open navigation menu');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>';

  const backdrop = document.createElement('button');
  backdrop.type = 'button';
  backdrop.className = 'sidebar-backdrop';
  backdrop.setAttribute('aria-label', 'Close navigation menu');

  const close = () => {
    shell.classList.remove('sidebar-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open navigation menu');
  };
  const toggleSidebar = () => {
    const isOpen = shell.classList.toggle('sidebar-open');
    toggle.setAttribute('aria-expanded', String(isOpen));
    toggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
  };

  toggle.addEventListener('click', toggleSidebar);
  backdrop.addEventListener('click', close);
  sidebar.querySelectorAll('.nav-link').forEach((link) => link.addEventListener('click', close));
  window.addEventListener('resize', () => { if (window.innerWidth > 900) close(); });
  topbar.prepend(toggle);
  shell.append(backdrop);
}

const MOCK_ANALYTICS = {
  onTimePercent: 78.4, avgDelayMin: 14.2, disruptionsToday: 9,
  trendsWeekly: [
    { day: 'Mon', avgDelay: 11, onTime: 82 }, { day: 'Tue', avgDelay: 9, onTime: 85 },
    { day: 'Wed', avgDelay: 17, onTime: 74 }, { day: 'Thu', avgDelay: 22, onTime: 68 },
    { day: 'Fri', avgDelay: 14, onTime: 79 }, { day: 'Sat', avgDelay: 8, onTime: 88 },
    { day: 'Sun', avgDelay: 12, onTime: 81 },
  ],
  causeBreakdown: [
    { name: 'Signal failure', value: 32, color: '#FF4D5E' },
    { name: 'Weather', value: 24, color: '#FFB020' },
    { name: 'Track maintenance', value: 21, color: '#4E9DFF' },
    { name: 'Freight priority', value: 14, color: '#00D9A3' },
    { name: 'Other', value: 9, color: '#7C8A9E' },
  ],
};

const MOCK_PLATFORMS = [
  { platform: '1', station: 'New Delhi', occupiedBy: '12432 Trivandrum Rajdhani', freeAt: '15:22', crowd: 'high' },
  { platform: '2', station: 'New Delhi', occupiedBy: '12002 Bhopal Shatabdi', freeAt: '15:04', crowd: 'medium' },
  { platform: '3', station: 'New Delhi', occupiedBy: '12303 Poorva Express', freeAt: '14:10', crowd: 'low' },
  { platform: '4', station: 'New Delhi', occupiedBy: '12951 Mumbai Rajdhani', freeAt: '14:32', crowd: 'medium' },
  { platform: '5', station: 'New Delhi', occupiedBy: '—', freeAt: 'now', crowd: 'low' },
  { platform: '6', station: 'New Delhi', occupiedBy: '22691 Rajdhani Exp', freeAt: '13:58', crowd: 'high' },
];

const STATUS_LABEL = { clear: 'ON TIME', caution: 'DELAYED', danger: 'CRITICAL' };

async function apiGet(path, fallback) {
  try {
    const res = await fetch(path);
    if (!res.ok) throw new Error('bad response');
    return await res.json();
  } catch {
    return fallback;
  }
}

function setActiveNav() {
  const current = window.location.pathname.split('/').pop() || 'dashboard.html';
  document.querySelectorAll('.nav-link').forEach((link) => {
    const href = link.getAttribute('href').split('/').pop();
    link.classList.toggle('active', href === current);
  });
}

const ICONS = {
  mapPin: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>',
  gauge: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"/><path d="M12 15 17 10"/><path d="M21 12a9 9 0 1 0-18 0"/></svg>',
  chevron: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
};

function flapString(value) {
  return value.split('').map((c) => `<span class="flap-cell flip-in">${c}</span>`).join('');
}

function trainCardHTML(t) {
  return `
    <div class="train-card" data-id="${t.id}">
      <button class="train-card-head" type="button">
        <span class="status-lamp ${t.status}"></span>
        <span class="train-id">${t.id}</span>
        <span class="train-info">
          <span class="name">${t.name}</span>
          <span class="route">${t.from} → ${t.to}</span>
        </span>
        <span class="train-meta">${ICONS.mapPin}<span>${t.lastSignal}</span></span>
        <span class="train-meta">${ICONS.gauge}<span>${t.speed} km/h</span></span>
        <span class="flap-string">${flapString(t.eta)}</span>
        <span class="status-badge ${t.status}">${STATUS_LABEL[t.status]}</span>
        <span class="chevron">${ICONS.chevron}</span>
      </button>
      <div class="train-card-body">
        <div><div class="label">Platform</div><div class="val">${t.platform}</div></div>
        <div><div class="label">Delay</div><div class="val tone-${t.status === 'clear' ? 'clear' : t.status}">${t.delayMin} min</div></div>
        <div><div class="label">Last signal point</div><div class="val">${t.lastSignal}</div></div>
        <div><div class="label">Speed</div><div class="val">${t.speed} km/h</div></div>
      </div>
    </div>
  `;
}

function renderTrainList(containerId, trains) {
  const el = document.getElementById(containerId);
  if (!el) return;
  if (!trains.length) { el.innerHTML = `<p class="empty-state">No trains match this filter.</p>`; return; }
  el.innerHTML = trains.map(trainCardHTML).join('');
  el.querySelectorAll('.train-card-head').forEach((btn) => {
    btn.addEventListener('click', () => btn.closest('.train-card').classList.toggle('open'));
  });
}

const STATIONS = ['MMCT', 'BRC', 'RTM', 'BPL', 'JHS', 'AGC', 'NDLS'];
const STATUS_COLOR = { clear: '#00D9A3', caution: '#FFB020', danger: '#FF4D5E' };

function progressFor(id) {
  const seed = parseInt(id.slice(-2), 10) || 0;
  return (seed % 90) / 100 + 0.05;
}

function renderCorridorMap(svgId, trains) {
  const svg = document.getElementById(svgId);
  if (!svg) return;

  const width = 900, height = 220, trackY = height / 2, padding = 60;
  const step = (width - padding * 2) / (STATIONS.length - 1);

  let stationsSVG = '';
  STATIONS.forEach((name, i) => {
    const x = padding + i * step;
    stationsSVG += `
      <circle cx="${x}" cy="${trackY}" r="6" fill="#0A0E14" stroke="#4A5568" stroke-width="2"/>
      <text x="${x}" y="${trackY + 28}" text-anchor="middle" font-size="11" fill="#7C8A9E" font-family="JetBrains Mono, monospace">${name}</text>
    `;
  });

  let trainsSVG = '';
  trains.forEach((t) => {
    const progress = progressFor(t.id);
    const x = padding + progress * (width - padding * 2);
    const color = STATUS_COLOR[t.status] || STATUS_COLOR.clear;
    const yOffset = parseInt(t.id.slice(-1), 10) % 2 === 0 ? -22 : 18;
    const pulse = t.status !== 'clear' ? `<animate attributeName="opacity" values="0.9;0.3;0.9" dur="1.6s" repeatCount="indefinite"/>` : '';
    trainsSVG += `
      <line x1="${x}" y1="${trackY}" x2="${x}" y2="${trackY + yOffset}" stroke="${color}" stroke-width="1.5" opacity="0.6"/>
      <circle cx="${x}" cy="${trackY + yOffset}" r="5" fill="${color}" opacity="0.9">${pulse}</circle>
      <text x="${x}" y="${trackY + yOffset + (yOffset < 0 ? -10 : 18)}" text-anchor="middle" font-size="10" fill="#E8ECF1" font-family="JetBrains Mono, monospace">${t.id}</text>
    `;
  });

  svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
  svg.innerHTML = `
    <line x1="${padding}" y1="${trackY}" x2="${width - padding}" y2="${trackY}" stroke="#232E3F" stroke-width="3"/>
    <line x1="${padding}" y1="${trackY}" x2="${width - padding}" y2="${trackY}" stroke="#3A4A60" stroke-width="1" stroke-dasharray="6 6"/>
    ${stationsSVG}
    ${trainsSVG}
  `;
}

function renderStatTiles(trains, analytics) {
  const onTime = document.getElementById('stat-ontime');
  const avgDelay = document.getElementById('stat-avgdelay');
  const disruptions = document.getElementById('stat-disruptions');
  const monitored = document.getElementById('stat-monitored');
  if (onTime) onTime.textContent = analytics.onTimePercent;
  if (avgDelay) avgDelay.textContent = analytics.avgDelayMin;
  if (disruptions) disruptions.textContent = analytics.disruptionsToday;
  if (monitored) monitored.textContent = trains.length;
}

function alertCardHTML({ severity, title, description, meta, icon }) {
  return `
    <div class="alert-card ${severity}">
      ${icon}
      <div style="min-width:0; flex:1;">
        <div class="top">
          <span class="title">${title}</span>
          ${meta ? `<span class="meta">${meta}</span>` : ''}
        </div>
        ${description ? `<p class="desc">${description}</p>` : ''}
      </div>
    </div>
  `;
}

const ALERT_ICONS = {
  danger: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>',
  caution: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
  info: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>',
};

function renderAlertsPanel(containerId, trains) {
  const el = document.getElementById(containerId);
  if (!el) return;

  const critical = trains.filter((t) => t.status === 'danger');
  const caution = trains.filter((t) => t.status === 'caution');

  let html = '';
  critical.forEach((t) => {
    html += alertCardHTML({ severity: 'danger', title: `${t.name} (${t.id}) delayed ${t.delayMin} min`, description: `Last cleared at ${t.lastSignal}. Recommend rerouting evaluation.`, meta: t.eta, icon: ALERT_ICONS.danger });
  });
  caution.forEach((t) => {
    html += alertCardHTML({ severity: 'caution', title: `${t.name} (${t.id}) running late`, description: `Predicted to clear by ${t.eta}.`, meta: `+${t.delayMin}m`, icon: ALERT_ICONS.caution });
  });
  html += alertCardHTML({ severity: 'info', title: 'Digital twin sync complete', description: 'Network model updated with latest signal telemetry.', meta: 'just now', icon: ALERT_ICONS.info });

  el.innerHTML = html || `<p class="empty-state">No active alerts.</p>`;
}

function platformCardHTML(p) {
  return `
    <div class="platform-card">
      <div class="platform-card-head">
        <span class="platform-num">PF ${p.platform}</span>
        <span class="crowd-tag crowd-${p.crowd}">${p.crowd.toUpperCase()}</span>
      </div>
      <div class="row"><span class="k">Occupied by</span><span class="v">${p.occupiedBy}</span></div>
      <div class="row"><span class="k">Free at</span><span class="v">${p.freeAt}</span></div>
    </div>
  `;
}

function renderPlatforms(containerId, platforms) {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.innerHTML = platforms.map(platformCardHTML).join('');
}

function initTrainFilters(trains) {
  const pillsWrap = document.getElementById('status-filters');
  const searchInput = document.getElementById('train-search');
  if (!pillsWrap) return;

  let activeFilter = 'all';
  let query = '';

  function apply() {
    const filtered = trains.filter((t) => {
      const matchesFilter = activeFilter === 'all' || t.status === activeFilter;
      const matchesQuery = query.trim() === '' || t.id.includes(query) || t.name.toLowerCase().includes(query.toLowerCase());
      return matchesFilter && matchesQuery;
    });
    renderTrainList('train-list', filtered);
    renderCorridorMap('corridor-svg', filtered.length ? filtered : trains);
  }

  pillsWrap.querySelectorAll('.filter-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      pillsWrap.querySelectorAll('.filter-pill').forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      activeFilter = pill.dataset.status;
      apply();
    });
  });

  if (searchInput) searchInput.addEventListener('input', (e) => { query = e.target.value; apply(); });

  apply();
}

document.addEventListener('DOMContentLoaded', async () => {
  setActiveNav();
  initSidebarToggle();

  const page = document.body.dataset.page;
  const trains = await apiGet('/api/trains/live', MOCK_TRAINS);
  const analytics = await apiGet('/api/analytics/summary?range=today', MOCK_ANALYTICS);

  if (page === 'dashboard') {
    renderStatTiles(trains, analytics);
    renderCorridorMap('corridor-svg', trains);
    renderTrainList('attention-list', trains.filter((t) => t.status !== 'clear'));
    renderAlertsPanel('alerts-panel', trains);
  }

  if (page === 'trains') {
    initTrainFilters(trains);
    const countEl = document.getElementById('train-count');
    if (countEl) countEl.textContent = trains.length;
  }

  if (page === 'alerts') {
    renderAlertsPanel('alerts-full-panel', trains);
  }

  if (page === 'stations') {
    const platforms = await apiGet('/api/stations/NDLS/platforms', MOCK_PLATFORMS);
    renderPlatforms('platform-grid', platforms);
  }
});
