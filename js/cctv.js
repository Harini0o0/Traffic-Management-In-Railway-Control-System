/* RailSense CCTV Track Fault & Obstacle Detection Vision Engine (YOLOv8 + OpenCV Simulation) */

(function () {
  let canvas, ctx;
  let currentCam = 'CAM-02';
  let audioContext = null;
  let isSirenOn = false;

  const CAMERAS = {
    'CAM-01': { name: 'CAM-01 (Western Corridor Alpha)', location: 'Arakkonam Junction Switch', status: 'OK' },
    'CAM-02': { name: 'CAM-02 (Loco Front Feed — Train #12622)', location: 'Katpadi Corridor KM 124/8', status: 'ANOMALY DETECTED' },
    'CAM-03': { name: 'CAM-03 (Junction Yard Switch 4)', location: 'Jolarpettai Yard Entry', status: 'OK' },
    'CAM-04': { name: 'CAM-04 (Southern Trunk Line)', location: 'Villupuram Outer Signal', status: 'CAUTION' }
  };

  const DETECTIONS = [
    {
      id: 'DET-101',
      label: 'Track Fracture (Rail Split 14mm)',
      confidence: 98.4,
      color: '#FF4D5E',
      x: 280, y: 220, w: 140, h: 70,
      severity: 'CRITICAL',
      action: 'Auto Emergency Stop Signals Engaged'
    },
    {
      id: 'DET-102',
      label: 'Fallen Debris / Boulder',
      confidence: 96.1,
      color: '#FFB020',
      x: 480, y: 310, w: 110, h: 90,
      severity: 'HIGH',
      action: 'Caution Speed Restriction (30 km/h)'
    },
    {
      id: 'DET-103',
      label: 'Animal / Pedestrian Trespass',
      confidence: 94.7,
      color: '#4E9DFF',
      x: 160, y: 150, w: 80, h: 100,
      severity: 'WARNING',
      action: 'Locomotive Horn Siren Sounded'
    }
  ];

  function initCanvas() {
    canvas = document.getElementById('cctv-canvas');
    if (!canvas) return;
    ctx = canvas.getContext('2d');
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
  }

  function resizeCanvas() {
    if (!canvas) return;
    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = Math.max(480, rect.height);
  }

  function drawVisionFeed(timestamp) {
    if (!ctx || !canvas) return;
    const w = canvas.width;
    const h = canvas.height;

    // Background Feed Simulation (Dark Track Environment)
    ctx.fillStyle = '#05080E';
    ctx.fillRect(0, 0, w, h);

    // Draw Simulated Perspective Dual Rail Tracks
    ctx.strokeStyle = '#2D3A4E';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(w * 0.45, h * 0.1); ctx.lineTo(w * 0.1, h * 0.9);
    ctx.moveTo(w * 0.55, h * 0.1); ctx.lineTo(w * 0.9, h * 0.9);
    ctx.stroke();

    // Sleepers (Horizontal Ties)
    ctx.strokeStyle = '#182232';
    ctx.lineWidth = 2;
    for (let i = 0.15; i < 0.9; i += 0.08) {
      const y = h * i;
      const x1 = w * (0.45 - i * 0.38);
      const x2 = w * (0.55 + i * 0.38);
      ctx.beginPath();
      ctx.moveTo(x1, y);
      ctx.lineTo(x2, y);
      ctx.stroke();
    }

    // Scanning Line Effect
    const scanY = (timestamp * 0.15) % h;
    ctx.strokeStyle = 'rgba(78, 157, 255, 0.15)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, scanY);
    ctx.lineTo(w, scanY);
    ctx.stroke();

    // Draw YOLOv8 Bounding Boxes if CAM-02 is selected
    if (currentCam === 'CAM-02') {
      DETECTIONS.forEach((det) => {
        // Bounding Box Frame
        ctx.strokeStyle = det.color;
        ctx.lineWidth = 2;
        ctx.strokeRect(det.x, det.y, det.w, det.h);

        // Corner Crosshair Markers
        const cornerSize = 10;
        ctx.lineWidth = 3;

        // Top-left
        ctx.beginPath();
        ctx.moveTo(det.x, det.y + cornerSize); ctx.lineTo(det.x, det.y); ctx.lineTo(det.x + cornerSize, det.y);
        ctx.stroke();
        // Top-right
        ctx.beginPath();
        ctx.moveTo(det.x + det.w - cornerSize, det.y); ctx.lineTo(det.x + det.w, det.y); ctx.lineTo(det.x + det.w, det.y + cornerSize);
        ctx.stroke();
        // Bottom-left
        ctx.beginPath();
        ctx.moveTo(det.x, det.y + det.h - cornerSize); ctx.lineTo(det.x, det.y + det.h); ctx.lineTo(det.x + cornerSize, det.y + det.h);
        ctx.stroke();
        // Bottom-right
        ctx.beginPath();
        ctx.moveTo(det.x + det.w - cornerSize, det.y + det.h); ctx.lineTo(det.x + det.w, det.y + det.h); ctx.lineTo(det.x + det.w, det.y + det.h - cornerSize);
        ctx.stroke();

        // Label Badge
        ctx.fillStyle = det.color;
        ctx.fillRect(det.x, det.y - 22, det.w, 22);

        ctx.fillStyle = '#FFFFFF';
        ctx.font = '700 11px JetBrains Mono, monospace';
        ctx.fillText(`${det.label} (${det.confidence}%)`, det.x + 6, det.y - 6);
      });
    } else {
      // Clear feed message for other cameras
      ctx.fillStyle = '#7C8A9E';
      ctx.font = '14px JetBrains Mono, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`CAM FEED NORMAL — NO ACTIVE ANOMALIES DETECTED`, w / 2, h / 2);
    }

    // Camera Telemetry HUD Overlay
    ctx.fillStyle = 'rgba(10, 14, 20, 0.85)';
    ctx.fillRect(16, 16, 260, 48);
    ctx.strokeStyle = '#232E3F';
    ctx.strokeRect(16, 16, 260, 48);

    ctx.fillStyle = '#E8ECF1';
    ctx.font = '11px JetBrains Mono, monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`${CAMERAS[currentCam].name}`, 26, 34);
    ctx.fillStyle = '#7C8A9E';
    ctx.fillText(`YOLOv8 FPS: 60 | RES: 1920x1080`, 26, 52);

    requestAnimationFrame(drawVisionFeed);
  }

  function bindControls() {
    // Camera Thumb Selector
    document.querySelectorAll('.cam-thumb-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.cam-thumb-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        currentCam = btn.dataset.cam;
        renderAnomalyList();
      });
    });

    // Emergency Brake Button
    const brakeBtn = document.getElementById('btn-emergency-brake');
    if (brakeBtn) {
      brakeBtn.addEventListener('click', () => {
        alert('🚨 EMERGENCY BRAKING ENGAGED!\n\nAll signals on Corridor Alpha set to RED (HOLD). Automated safety protocol activated.');
      });
    }

    // Horn Siren Sound Button
    const sirenBtn = document.getElementById('btn-siren-horn');
    if (sirenBtn) {
      sirenBtn.addEventListener('click', () => {
        isSirenOn = !isSirenOn;
        sirenBtn.classList.toggle('active', isSirenOn);
        if (isSirenOn) {
          playLocoHornSound();
          sirenBtn.innerHTML = `🔊 LOCOMOTIVE HORN ACTIVE`;
        } else {
          sirenBtn.innerHTML = `🔈 SOUND WARNING SIREN HORN`;
        }
      });
    }
  }

  function playLocoHornSound() {
    try {
      if (!audioContext) audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioContext.createOscillator();
      const gain = audioContext.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(320, audioContext.currentTime); // Locomotive train horn frequency
      gain.gain.setValueAtTime(0.15, audioContext.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 1.2);
      osc.connect(gain);
      gain.connect(audioContext.destination);
      osc.start();
      osc.stop(audioContext.currentTime + 1.2);
    } catch {
      // Audio playback is optional and may be blocked by the browser.
    }
  }

  function renderAnomalyList() {
    const listEl = document.getElementById('cctv-anomalies-list');
    if (!listEl) return;

    if (currentCam !== 'CAM-02') {
      listEl.innerHTML = `<p class="empty-state">No anomalies detected on ${currentCam}.</p>`;
      return;
    }

    listEl.innerHTML = DETECTIONS.map((det) => `
      <div class="cctv-anomaly-card">
        <div class="cctv-anomaly-title">
          <span>${det.label}</span>
          <span>${det.confidence}%</span>
        </div>
        <div style="font-size:11.5px; color:var(--muted); font-family:var(--font-mono);">
          Severity: <strong style="color:${det.color};">${det.severity}</strong>
        </div>
        <div style="font-size:11.5px; color:var(--text); font-family:var(--font-mono);">
          Action: <strong>${det.action}</strong>
        </div>
      </div>
    `).join('');
  }

  document.addEventListener('DOMContentLoaded', () => {
    initCanvas();
    bindControls();
    renderAnomalyList();
    requestAnimationFrame(drawVisionFeed);
  });
})();
