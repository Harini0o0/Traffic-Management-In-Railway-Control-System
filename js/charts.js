/* global Chart, apiGet, MOCK_ANALYTICS */

function railChartDefaults() {
  Chart.defaults.font.family = "'JetBrains Mono', monospace";
  Chart.defaults.color = '#7C8A9E';
}

function renderDelayTrendChart(canvasId, trendsWeekly) {
  const ctx = document.getElementById(canvasId);
  if (!ctx) return;

  const gradient = ctx.getContext('2d').createLinearGradient(0, 0, 0, 220);
  gradient.addColorStop(0, 'rgba(255,176,32,0.35)');
  gradient.addColorStop(1, 'rgba(255,176,32,0)');

  new Chart(ctx, {
    type: 'line',
    data: {
      labels: trendsWeekly.map((d) => d.day),
      datasets: [{ label: 'Avg delay (min)', data: trendsWeekly.map((d) => d.avgDelay), borderColor: '#FFB020', backgroundColor: gradient, borderWidth: 2, pointBackgroundColor: '#FFB020', pointRadius: 3, tension: 0.35, fill: true }],
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: { x: { grid: { display: false }, border: { color: '#232E3F' } }, y: { grid: { color: '#232E3F' }, border: { display: false } } },
    },
  });
}

function renderOnTimeChart(canvasId, trendsWeekly) {
  const ctx = document.getElementById(canvasId);
  if (!ctx) return;

  new Chart(ctx, {
    type: 'line',
    data: {
      labels: trendsWeekly.map((d) => d.day),
      datasets: [{ label: 'On-time %', data: trendsWeekly.map((d) => d.onTime), borderColor: '#00D9A3', backgroundColor: 'transparent', borderWidth: 2, pointBackgroundColor: '#00D9A3', pointRadius: 3, tension: 0.35 }],
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { labels: { color: '#7C8A9E', font: { size: 11 } } } },
      scales: { x: { grid: { display: false }, border: { color: '#232E3F' } }, y: { min: 50, max: 100, grid: { color: '#232E3F' }, border: { display: false } } },
    },
  });
}

function renderCauseChart(canvasId, causeBreakdown) {
  const ctx = document.getElementById(canvasId);
  if (!ctx) return;

  new Chart(ctx, {
    type: 'doughnut',
    data: { labels: causeBreakdown.map((c) => c.name), datasets: [{ data: causeBreakdown.map((c) => c.value), backgroundColor: causeBreakdown.map((c) => c.color), borderColor: '#111826', borderWidth: 2 }] },
    options: { responsive: true, maintainAspectRatio: false, cutout: '62%', plugins: { legend: { display: false } } },
  });

  const legend = document.getElementById(canvasId + '-legend');
  if (legend) legend.innerHTML = causeBreakdown.map((c) => `<div class="item"><i style="background:${c.color}"></i>${c.name}</div>`).join('');
}

document.addEventListener('DOMContentLoaded', async () => {
  if (document.body.dataset.page !== 'dashboard') return;
  railChartDefaults();
  const analytics = await apiGet('/api/analytics/summary?range=7d', MOCK_ANALYTICS);
  renderDelayTrendChart('delay-trend-chart', analytics.trendsWeekly);
  renderOnTimeChart('ontime-chart', analytics.trendsWeekly);
  renderCauseChart('cause-chart', analytics.causeBreakdown);
});
