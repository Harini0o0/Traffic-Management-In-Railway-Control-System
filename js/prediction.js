/* RailSense AI Delay Prediction & Route Optimizer Engine */

const FACTOR_COLORS = ['#FF4D5E', '#FFB020', '#4E9DFF', '#00D9A3'];

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('prediction-form');
  const btnOptimize = document.getElementById('btn-optimize-route');

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      await runPrediction();
    });
  }

  if (btnOptimize) {
    btnOptimize.addEventListener('click', async () => {
      await runRouteOptimization();
    });
  }

  // Initial default prediction run
  runPrediction();
});

async function runPrediction() {
  const trainNo = document.getElementById('pred-train-no').value || '12622';
  const source = document.getElementById('pred-source').value || 'Chennai';
  const dest = document.getElementById('pred-dest').value || 'Coimbatore';
  const depDelay = parseFloat(document.getElementById('pred-dep-delay').value || '15');
  const weather = document.getElementById('pred-weather').value || 'Fog';
  const congestion = document.getElementById('pred-congestion').value || 'High';
  const distance = parseFloat(document.getElementById('pred-distance').value || '350');

  const payload = {
    train_number: trainNo,
    source_station: source,
    destination_station: dest,
    departure_delay: depDelay,
    weather_condition: weather,
    track_congestion: congestion,
    distance_km: distance
  };

  try {
    const res = await fetch('http://localhost:8000/predict-quick', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    let data;
    if (res.ok) {
      data = await res.json();
    } else {
      throw new Error('API unavailable, using dynamic fallback');
    }
    renderPredictionResult(data);
  } catch {
    // Dynamic Fallback Engine
    const weatherFactor = weather === 'Fog' ? 18 : (weather === 'Storm' ? 35 : (weather === 'Heavy Rain' ? 12 : 0));
    const congestionFactor = congestion === 'High' ? 20 : (congestion === 'Critical' ? 45 : (congestion === 'Medium' ? 8 : 0));
    const predictedDelay = Math.round(depDelay + weatherFactor * 1.2 + congestionFactor * 1.1 + 4);

    let risk = 'LOW';
    let rec = 'Normal Operations';
    if (predictedDelay > 25) { risk = 'HIGH'; rec = 'Reroute Train immediately via Loop Corridor'; }
    else if (predictedDelay > 10) { risk = 'MEDIUM'; rec = 'Monitor Traffic & Prepare Speed Restriction'; }

    const total = Math.max(1, depDelay + weatherFactor + congestionFactor + 5);
    const fallbackData = {
      predicted_delay: predictedDelay,
      risk_level: risk,
      recommendation: rec,
      train_number: trainNo,
      route: `${source} → ${dest}`,
      factors: [
        { label: 'Departure Lag', value: Math.round((depDelay / total) * 100) },
        { label: 'Weather Condition', value: Math.round((weatherFactor / total) * 100) },
        { label: 'Signal Congestion', value: Math.round((congestionFactor / total) * 100) },
        { label: 'Corridor Variance', value: Math.round((5 / total) * 100) }
      ]
    };
    renderPredictionResult(fallbackData);
  }
}

function renderPredictionResult(data) {
  const valEl = document.getElementById('res-delay-val');
  const riskTagEl = document.getElementById('res-risk-tag');
  const recEl = document.getElementById('res-recommendation');
  const trainMetaEl = document.getElementById('res-train-meta');
  const factorsContainer = document.getElementById('res-factors-list');

  if (valEl) valEl.innerHTML = `+${data.predicted_delay}<span>min</span>`;
  if (riskTagEl) {
    riskTagEl.className = `risk-tag-large ${data.risk_level}`;
    riskTagEl.textContent = `${data.risk_level} RISK INCIDENT`;
  }
  if (recEl) recEl.textContent = data.recommendation;
  if (trainMetaEl) trainMetaEl.textContent = `Train #${data.train_number} (${data.route})`;

  if (factorsContainer && data.factors) {
    factorsContainer.innerHTML = data.factors.map((f, i) => `
      <div class="factor-bar-row">
        <div class="factor-bar-label">
          <span>${f.label}</span>
          <span style="color:var(--muted);">${f.value}% contribution</span>
        </div>
        <div class="factor-bar-track">
          <div class="factor-bar-fill" style="width:0%; background:${FACTOR_COLORS[i % FACTOR_COLORS.length]};" data-target="${f.value}"></div>
        </div>
      </div>
    `).join('');

    requestAnimationFrame(() => {
      document.querySelectorAll('.factor-bar-fill').forEach((el) => {
        el.style.width = `${el.dataset.target}%`;
      });
    });
  }
}

async function runRouteOptimization() {
  const source = document.getElementById('pred-source').value || 'Chennai';
  const dest = document.getElementById('pred-dest').value || 'Coimbatore';
  const avoid = `${source}-Katpadi`;

  try {
    const res = await fetch('http://localhost:8000/optimize-route', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ source: source, destination: dest, avoid_segment: avoid })
    });

    let data;
    if (res.ok) {
      data = await res.json();
    } else {
      throw new Error('Fallback optimizer');
    }
    renderRouteOptimization(data);
  } catch {
    const fallbackOptimization = {
      source: source,
      destination: dest,
      path_formatted: `${source} → Chengalpattu → Villupuram → Trichy → Salem → ${dest}`,
      total_distance_km: 480,
      est_travel_time_min: 360,
      time_saved_vs_congested_min: 28.5,
      risk_mitigation_score: 95
    };
    renderRouteOptimization(fallbackOptimization);
  }
}

function renderRouteOptimization(data) {
  const container = document.getElementById('res-route-comparison');
  if (!container) return;

  container.innerHTML = `
    <div class="route-box">
      <div class="route-box-title">Standard Congested Route</div>
      <div class="route-path-text">${data.source} → Arakkonam → Katpadi → ${data.destination}</div>
      <div style="font-family:var(--font-mono); font-size:12px; color:var(--danger); margin-top:4px;">
        ⚠️ High Delay Accumulation (+35 min bottleneck)
      </div>
    </div>
    <div class="route-box recommended">
      <div class="route-box-title" style="color:var(--clear);">✓ AI Suggested Bypass Reroute</div>
      <div class="route-path-text">${data.path_formatted}</div>
      <div style="display:flex; justify-content:space-between; font-family:var(--font-mono); font-size:12px; margin-top:8px; color:var(--text);">
        <span>Distance: <strong>${data.total_distance_km} km</strong></span>
        <span>Saved Time: <strong style="color:var(--clear);">-${data.time_saved_vs_congested_min} min</strong></span>
        <span>Safety Score: <strong style="color:var(--info);">${data.risk_mitigation_score}%</strong></span>
      </div>
    </div>
  `;
}
