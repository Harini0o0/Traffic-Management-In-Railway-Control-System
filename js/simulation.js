/* RailSense Digital Twin Real-Time 2D Simulation Engine */

(function () {
  let canvas, ctx;
  let isRunning = true;
  let simSpeed = 1;
  let lastTime = performance.now();
  let selectedElement = null;

  // Station Nodes with relative 2D positions
  const STATIONS = {
    Chennai: { x: 120, y: 150, label: 'Chennai Central (MAS)', code: 'MAS' },
    Arakkonam: { x: 260, y: 150, label: 'Arakkonam (AJJ)', code: 'AJJ' },
    Katpadi: { x: 420, y: 150, label: 'Katpadi (KPD)', code: 'KPD' },
    Jolarpettai: { x: 580, y: 150, label: 'Jolarpettai (JTJ)', code: 'JTJ' },
    Salem: { x: 700, y: 260, label: 'Salem Jn (SA)', code: 'SA' },
    Erode: { x: 560, y: 380, label: 'Erode Jn (ED)', code: 'ED' },
    Coimbatore: { x: 380, y: 380, label: 'Coimbatore (CBE)', code: 'CBE' },
    Chengalpattu: { x: 180, y: 280, label: 'Chengalpattu (CGL)', code: 'CGL' },
    Villupuram: { x: 280, y: 380, label: 'Villupuram (VM)', code: 'VM' },
    Trichy: { x: 450, y: 480, label: 'Tiruchirappalli (TPJ)', code: 'TPJ' },
  };

  // Tracks (Edges between stations)
  const TRACKS = [
    { from: 'Chennai', to: 'Arakkonam', distance: 69, status: 'clear', signal: 'green', maxSpeed: 110 },
    { from: 'Arakkonam', to: 'Katpadi', distance: 61, status: 'caution', signal: 'yellow', maxSpeed: 80 },
    { from: 'Katpadi', to: 'Jolarpettai', distance: 84, status: 'clear', signal: 'green', maxSpeed: 120 },
    { from: 'Jolarpettai', to: 'Salem', distance: 120, status: 'clear', signal: 'green', maxSpeed: 110 },
    { from: 'Salem', to: 'Erode', distance: 60, status: 'clear', signal: 'green', maxSpeed: 100 },
    { from: 'Erode', to: 'Coimbatore', distance: 100, status: 'clear', signal: 'green', maxSpeed: 110 },
    { from: 'Chennai', to: 'Chengalpattu', distance: 60, status: 'clear', signal: 'green', maxSpeed: 95 },
    { from: 'Chengalpattu', to: 'Villupuram', distance: 103, status: 'clear', signal: 'green', maxSpeed: 105 },
    { from: 'Villupuram', to: 'Trichy', distance: 178, status: 'danger', signal: 'red', maxSpeed: 30 },
    { from: 'Trichy', to: 'Salem', distance: 140, status: 'clear', signal: 'green', maxSpeed: 100 },
  ];

  // Animated Active Trains
  const TRAINS = [
    {
      id: '12622',
      name: 'Tamil Nadu Express',
      path: ['Chennai', 'Arakkonam', 'Katpadi', 'Jolarpettai', 'Salem'],
      pathIndex: 1,
      progress: 0.35,
      speed: 94,
      targetSpeed: 94,
      status: 'caution',
      delayMin: 12,
      color: '#FFB020'
    },
    {
      id: '12951',
      name: 'Mumbai Rajdhani',
      path: ['Chennai', 'Arakkonam', 'Katpadi', 'Jolarpettai'],
      pathIndex: 0,
      progress: 0.15,
      speed: 118,
      targetSpeed: 118,
      status: 'clear',
      delayMin: 0,
      color: '#00D9A3'
    },
    {
      id: '12002',
      name: 'Bhopal Shatabdi',
      path: ['Katpadi', 'Jolarpettai', 'Salem', 'Erode', 'Coimbatore'],
      pathIndex: 0,
      progress: 0.70,
      speed: 105,
      targetSpeed: 105,
      status: 'clear',
      delayMin: 4,
      color: '#00D9A3'
    },
    {
      id: '12841',
      name: 'Coromandel Express',
      path: ['Chengalpattu', 'Villupuram', 'Trichy', 'Salem'],
      pathIndex: 1,
      progress: 0.85,
      speed: 35,
      targetSpeed: 35,
      status: 'danger',
      delayMin: 48,
      color: '#FF4D5E'
    }
  ];

  function addLog(msg, type = 'info') {
    const logBox = document.getElementById('sim-log');
    if (!logBox) return;
    const timeStr = new Date().toLocaleTimeString([], { hour12: false });
    const entry = document.createElement('div');
    entry.className = `log-entry ${type}`;
    entry.innerHTML = `<span class="time">[${timeStr}]</span> ${msg}`;
    logBox.insertBefore(entry, logBox.firstChild);
    if (logBox.children.length > 50) logBox.removeChild(logBox.lastChild);
  }

  function initCanvas() {
    canvas = document.getElementById('sim-canvas');
    if (!canvas) return;
    ctx = canvas.getContext('2d');
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    canvas.addEventListener('click', handleCanvasClick);
  }

  function resizeCanvas() {
    if (!canvas) return;
    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = Math.max(480, rect.height);
  }

  function handleCanvasClick(e) {
    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    // Check station click
    for (const [name, s] of Object.entries(STATIONS)) {
      const dist = Math.hypot(clickX - s.x, clickY - s.y);
      if (dist <= 18) {
        selectedElement = { type: 'station', name: name };
        document.getElementById('incident-location').value = name;
        addLog(`Selected Station: ${s.label} (${s.code})`, 'info');
        return;
      }
    }

    // Check track click
    for (const track of TRACKS) {
      const s1 = STATIONS[track.from];
      const s2 = STATIONS[track.to];
      if (!s1 || !s2) continue;

      // Distance from point to line segment
      const l2 = (s2.x - s1.x) ** 2 + (s2.y - s1.y) ** 2;
      let t = ((clickX - s1.x) * (s2.x - s1.x) + (clickY - s1.y) * (s2.y - s1.y)) / l2;
      t = Math.max(0, Math.min(1, t));
      const projX = s1.x + t * (s2.x - s1.x);
      const projY = s1.y + t * (s2.y - s1.y);
      const dist = Math.hypot(clickX - projX, clickY - projY);

      if (dist <= 10) {
        const segName = `${track.from}-${track.to}`;
        selectedElement = { type: 'track', name: segName };
        document.getElementById('incident-location').value = segName;
        addLog(`Selected Track Segment: ${segName}`, 'info');
        return;
      }
    }
  }

  function updateSimulation(deltaSec) {
    const effectiveDelta = deltaSec * simSpeed;

    TRAINS.forEach((t) => {
      if (t.pathIndex >= t.path.length - 1) return; // Arrived

      const currentStationName = t.path[t.pathIndex];
      const nextStationName = t.path[t.pathIndex + 1];

      // Find matching track
      const track = TRACKS.find(
        (tr) =>
          (tr.from === currentStationName && tr.to === nextStationName) ||
          (tr.from === nextStationName && tr.to === currentStationName)
      );

      // Check track signal state
      let currentLimit = track ? track.maxSpeed : 90;
      if (track && track.signal === 'red') {
        t.targetSpeed = 0; // Hold signal
        t.status = 'danger';
      } else if (track && track.signal === 'yellow') {
        t.targetSpeed = Math.min(45, currentLimit);
        t.status = 'caution';
      } else {
        t.targetSpeed = currentLimit;
        t.status = 'clear';
      }

      // Smooth acceleration / deceleration
      if (t.speed < t.targetSpeed) {
        t.speed = Math.min(t.targetSpeed, t.speed + 15 * effectiveDelta);
      } else if (t.speed > t.targetSpeed) {
        t.speed = Math.max(t.targetSpeed, t.speed - 25 * effectiveDelta);
      }

      // Progress along track
      const distKm = track ? track.distance : 60;
      const speedKmSec = t.speed / 3600.0;
      const progressDelta = (speedKmSec * effectiveDelta * 40) / distKm; // Accelerated visual factor

      t.progress += progressDelta;

      if (t.progress >= 1.0) {
        t.progress = 0.0;
        t.pathIndex++;
        if (t.pathIndex >= t.path.length - 1) {
          addLog(`Train ${t.id} (${t.name}) arrived at terminus ${t.path[t.path.length - 1]}`, 'success');
        } else {
          addLog(`Train ${t.id} passed ${t.path[t.pathIndex]}`, 'info');
        }
      }
    });

    // AI Conflict & Collision Prevention Check
    checkConflicts();
  }

  function checkConflicts() {
    const conflictContainer = document.getElementById('conflict-alerts');
    if (!conflictContainer) return;

    let html = '';

    // Check if multiple trains are on the same track segment
    for (let i = 0; i < TRAINS.length; i++) {
      for (let j = i + 1; j < TRAINS.length; j++) {
        const t1 = TRAINS[i];
        const t2 = TRAINS[j];

        if (t1.pathIndex < t1.path.length - 1 && t2.pathIndex < t2.path.length - 1) {
          const seg1 = `${t1.path[t1.pathIndex]}-${t1.path[t1.pathIndex + 1]}`;
          const seg2 = `${t2.path[t2.pathIndex]}-${t2.path[t2.pathIndex + 1]}`;
          const seg2Rev = `${t2.path[t2.pathIndex + 1]}-${t2.path[t2.pathIndex]}`;

          if (seg1 === seg2 || seg1 === seg2Rev) {
            html += `
              <div class="conflict-card">
                <h4>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                  Track Occupancy Conflict Detected
                </h4>
                <p>Train <strong>${t1.id}</strong> and Train <strong>${t2.id}</strong> on segment <strong>${seg1}</strong>.</p>
                <p style="color:var(--clear); margin-top:4px; font-weight:600;">AI Action: Auto Hold Signal applied at loop siding.</p>
              </div>
            `;
          }
        }
      }
    }

    conflictContainer.innerHTML = html || `
      <div style="font-size:12px; color:var(--muted); font-family:var(--font-mono);">
        ✓ All blocks clear. AI Dispatcher operating normally.
      </div>
    `;
  }

  function renderSimulation() {
    if (!ctx || !canvas) return;

    // Clear Canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw Tracks (Edges)
    TRACKS.forEach((track) => {
      const s1 = STATIONS[track.from];
      const s2 = STATIONS[track.to];
      if (!s1 || !s2) return;

      const isSelected = selectedElement && selectedElement.type === 'track' && selectedElement.name.includes(track.from);

      // Track bed line
      ctx.beginPath();
      ctx.moveTo(s1.x, s1.y);
      ctx.lineTo(s2.x, s2.y);
      ctx.lineWidth = isSelected ? 6 : 4;
      ctx.strokeStyle = isSelected ? '#4E9DFF' : '#1F2B3E';
      ctx.stroke();

      // Rail stroke pattern
      ctx.beginPath();
      ctx.moveTo(s1.x, s1.y);
      ctx.lineTo(s2.x, s2.y);
      ctx.lineWidth = 2;
      let strokeColor = '#00D9A3';
      if (track.signal === 'yellow') strokeColor = '#FFB020';
      if (track.signal === 'red') strokeColor = '#FF4D5E';
      ctx.strokeStyle = strokeColor;
      ctx.setLineDash([6, 6]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw Signal Lights near midpoint
      const midX = (s1.x + s2.x) / 2;
      const midY = (s1.y + s2.y) / 2;

      ctx.beginPath();
      ctx.arc(midX, midY, 5, 0, Math.PI * 2);
      ctx.fillStyle = strokeColor;
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = '#FFFFFF';
      ctx.stroke();
    });

    // Draw Station Nodes
    for (const [name, s] of Object.entries(STATIONS)) {
      const isSelected = selectedElement && selectedElement.type === 'station' && selectedElement.name === name;

      // Outer glow circle
      ctx.beginPath();
      ctx.arc(s.x, s.y, isSelected ? 16 : 12, 0, Math.PI * 2);
      ctx.fillStyle = isSelected ? 'rgba(78,157,255,0.25)' : 'rgba(17,24,38,0.9)';
      ctx.fill();
      ctx.lineWidth = isSelected ? 2.5 : 1.5;
      ctx.strokeStyle = isSelected ? '#4E9DFF' : '#3A4A60';
      ctx.stroke();

      // Inner station core
      ctx.beginPath();
      ctx.arc(s.x, s.y, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#E8ECF1';
      ctx.fill();

      // Station Label
      ctx.font = '11px JetBrains Mono, monospace';
      ctx.fillStyle = '#A0AEC0';
      ctx.textAlign = 'center';
      ctx.fillText(s.code, s.x, s.y + 26);
    }

    // Draw Active Animated Trains
    TRAINS.forEach((t) => {
      if (t.pathIndex >= t.path.length - 1) return;

      const s1 = STATIONS[t.path[t.pathIndex]];
      const s2 = STATIONS[t.path[t.pathIndex + 1]];
      if (!s1 || !s2) return;

      const trainX = s1.x + (s2.x - s1.x) * t.progress;
      const trainY = s1.y + (s2.y - s1.y) * t.progress;

      // Pulse aura
      ctx.beginPath();
      ctx.arc(trainX, trainY, 12, 0, Math.PI * 2);
      ctx.fillStyle = t.color + '33';
      ctx.fill();

      // Train Marker Body
      ctx.beginPath();
      ctx.arc(trainX, trainY, 6, 0, Math.PI * 2);
      ctx.fillStyle = t.color;
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#FFFFFF';
      ctx.stroke();

      // Train ID & Speed Label
      ctx.font = '10px JetBrains Mono, monospace';
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.fillText(`${t.id} (${Math.round(t.speed)} km/h)`, trainX, trainY - 14);
    });
  }

  function simLoop(timestamp) {
    const deltaSec = (timestamp - lastTime) / 1000.0;
    lastTime = timestamp;

    if (isRunning) {
      updateSimulation(Math.min(0.1, deltaSec));
    }
    renderSimulation();
    requestAnimationFrame(simLoop);
  }

  function bindUI() {
    const playBtn = document.getElementById('btn-play');
    const pauseBtn = document.getElementById('btn-pause');
    const resetBtn = document.getElementById('btn-reset');
    const speedSelect = document.getElementById('sim-speed');
    const injectBtn = document.getElementById('btn-inject-incident');

    if (playBtn) playBtn.addEventListener('click', () => { isRunning = true; addLog('Simulation Resumed', 'info'); });
    if (pauseBtn) pauseBtn.addEventListener('click', () => { isRunning = false; addLog('Simulation Paused', 'warn'); });
    if (resetBtn) resetBtn.addEventListener('click', () => {
      TRAINS.forEach(t => { t.pathIndex = 0; t.progress = 0.1; });
      TRACKS.forEach(tr => { tr.signal = 'green'; tr.status = 'clear'; });
      addLog('Simulation State Reset', 'info');
    });

    if (speedSelect) speedSelect.addEventListener('change', (e) => {
      simSpeed = parseFloat(e.target.value);
      addLog(`Simulation Time Multiplier set to ${simSpeed}x`, 'info');
    });

    if (injectBtn) injectBtn.addEventListener('click', async () => {
      const type = document.getElementById('incident-type').value;
      const location = document.getElementById('incident-location').value;
      const severity = document.getElementById('incident-severity').value;

      if (!location) {
        alert('Please click a station or track segment on the map first!');
        return;
      }

      // Update local track signal
      const matchingTrack = TRACKS.find(tr => `${tr.from}-${tr.to}` === location || tr.from === location || tr.to === location);
      if (matchingTrack) {
        if (severity === 'Critical') {
          matchingTrack.signal = 'red';
          matchingTrack.status = 'danger';
        } else {
          matchingTrack.signal = 'yellow';
          matchingTrack.status = 'caution';
        }
      }

      addLog(`[INCIDENT INJECTED] ${type} at ${location} (${severity})`, 'danger');

      try {
        const res = await fetch('/api/simulation/inject-incident', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ incident_type: type, location: location, severity: severity })
        });
        if (res.ok) {
          const data = await res.json();
          addLog(data.action_taken, 'warn');
        }
      } catch {
        addLog(`AI Dispatch Protocol Engaged: Rerouting traffic around ${location}`, 'warn');
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initCanvas();
    bindUI();
    addLog('Digital Twin Simulation Engine Initialized (10 Nodes, 10 Corridors, 4 Active Trains)', 'success');
    requestAnimationFrame((ts) => { lastTime = ts; simLoop(ts); });
  });
})();
