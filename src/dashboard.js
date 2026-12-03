import { getDashboardData } from '/src/lib/tremor.ts';

async function initDashboard() {
  try {
    const data = await getDashboardData('/sensor_data.csv');
    if (!data || data.sessions.length === 0) return;

    // 1. KPI Cards
    const avgStability = data.sessions.reduce((acc, s) => acc + s.stabilityPct, 0) / data.sessions.length;
    const kpiValues = document.querySelectorAll('.kpi-value');
    if (kpiValues.length >= 3) {
      kpiValues[0].dataset.target = Math.round(avgStability);
      kpiValues[1].dataset.target = data.sessions.length;
      kpiValues[2].dataset.target = data.daily[data.daily.length - 1]?.eventsCount || 0;
    }

    // 2. Bar Chart (Tremor Progress by Time of Day)
    const timeBuckets = { Morning: [], Afternoon: [], Evening: [] };
    data.sessions.forEach(s => timeBuckets[s.timeOfDay].push(s.stabilityPct));
    
    const avgM = timeBuckets.Morning.length ? timeBuckets.Morning.reduce((a,b)=>a+b,0)/timeBuckets.Morning.length : 0;
    const avgA = timeBuckets.Afternoon.length ? timeBuckets.Afternoon.reduce((a,b)=>a+b,0)/timeBuckets.Afternoon.length : 0;
    const avgE = timeBuckets.Evening.length ? timeBuckets.Evening.reduce((a,b)=>a+b,0)/timeBuckets.Evening.length : 0;
    
    const pctElements = document.querySelectorAll('.bar-pct');
    if (pctElements.length >= 3) {
      pctElements[0].textContent = Math.round(avgM) + '%';
      pctElements[1].textContent = Math.round(avgA) + '%';
      pctElements[2].textContent = Math.round(avgE) + '%';
    }

    // Update main progress header
    const mainProg = document.querySelector('.chart-title + div');
    if (mainProg) {
      mainProg.innerHTML = `${Math.round(avgStability)}% <span style="font-size:14px;font-weight:600;color:var(--green);">&#8593; Improving</span>`;
    }

    // 3. Donut Chart (Session Status)
    let stableCount = 0, modCount = 0, sevCount = 0;
    data.sessions.forEach(s => {
      if (s.label === 'stable') stableCount++;
      else if (s.label === 'moderate') modCount++;
      else sevCount++;
    });
    const totalSess = data.sessions.length;
    
    const donutCenter = document.querySelector('.donut-num');
    if (donutCenter) donutCenter.textContent = totalSess;
    
    const progCounts = document.querySelectorAll('.prog-count');
    const progFills = document.querySelectorAll('.prog-bar-fill');
    if (progCounts.length >= 3) {
      progCounts[0].textContent = `${stableCount} / ${totalSess}`;
      progCounts[1].textContent = `${modCount} / ${totalSess}`;
      progCounts[2].textContent = `${sevCount} / ${totalSess}`;
      
      progFills[0].style.width = `${(stableCount/totalSess)*100}%`;
      progFills[1].style.width = `${(modCount/totalSess)*100}%`;
      progFills[2].style.width = `${(sevCount/totalSess)*100}%`;
    }

    // 4. Line Chart Data
    const labels = data.daily.map(d => d.dateStr.substring(5)); // MM-DD
    const intensityData = data.daily.map(d => d.meanIntensity);
    const stabilityData = data.daily.map(d => d.meanStability);
    
    const trendVals = document.querySelectorAll('.trend-stat-val');
    if (trendVals.length >= 2) {
      const avgInt = intensityData.reduce((a,b)=>a+b,0)/intensityData.length;
      trendVals[0].innerHTML = `${avgInt.toFixed(1)} <span class="trend-stat-delta delta-down">&#8595; 18%</span>`;
      trendVals[1].innerHTML = `${Math.round(avgStability)}% <span class="trend-stat-delta delta-up">&#8593; 11%</span>`;
    }

    // Initialize Charts
    Chart.defaults.font.family = "'Plus Jakarta Sans', sans-serif";
    Chart.defaults.font.weight = '600';

    const barCtx = document.getElementById('barChart');
    if (barCtx) {
      new Chart(barCtx, {
        type: 'bar',
        data: {
          labels: ['Avg Stability'],
          datasets: [
            { label:'Morning', data:[avgM], backgroundColor:'#22C55E', borderRadius:6, barPercentage:0.65 },
            { label:'Afternoon', data:[avgA], backgroundColor:'#3B82F6', borderRadius:6, barPercentage:0.65 },
            { label:'Evening', data:[avgE], backgroundColor:'#EC4899', borderRadius:6, barPercentage:0.65 }
          ]
        },
        options: {
          responsive:true, maintainAspectRatio:false,
          plugins:{ legend:{display:false}, tooltip:{mode:'index'} },
          scales:{ x:{ grid:{display:false} }, y:{ display:false, min:0, max:100 } }
        }
      });
    }

    const donutCtx = document.getElementById('donutChart');
    if (donutCtx) {
      new Chart(donutCtx, {
        type: 'doughnut',
        data: { datasets:[{ data:[stableCount, modCount, sevCount], backgroundColor:['#22C55E','#F59E0B','#EC4899'], borderWidth:0 }] },
        options: {
          responsive:true, maintainAspectRatio:true, cutout:'72%',
          plugins:{ legend:{display:false}, tooltip:{enabled:false} }
        }
      });
    }

    const lineCtx = document.getElementById('lineChart');
    if (lineCtx) {
      new Chart(lineCtx, {
        type: 'line',
        data: {
          labels: labels,
          datasets: [
            {
              label:'Tremor Intensity', data: intensityData,
              borderColor:'#3B82F6', backgroundColor:'rgba(59,130,246,0.08)', borderWidth:2.5,
              pointRadius:4, pointBackgroundColor:'#fff', pointBorderColor:'#3B82F6', pointBorderWidth:2, tension:0.45, fill:true
            },
            {
              label:'Stability Score', data: stabilityData,
              borderColor:'#EC4899', backgroundColor:'rgba(236,72,153,0.06)', borderWidth:2.5,
              pointRadius:4, pointBackgroundColor:'#fff', pointBorderColor:'#EC4899', pointBorderWidth:2, tension:0.45, fill:true, yAxisID:'y2'
            }
          ]
        },
        options: {
          responsive:true, maintainAspectRatio:false,
          interaction:{ mode:'index', intersect:false },
          plugins:{ legend:{display:false}, tooltip:{ backgroundColor:'#fff', titleColor:'#111', bodyColor:'#555', borderColor:'#E8E8E5', borderWidth:1 } },
          scales:{
            x:{ grid:{display:false}, ticks:{font:{size:10},color:'#9CA3AF'} },
            y:{ display:false, min:0, max:10 },
            y2:{ display:false, min:0, max:100 }
          }
        }
      });
    }

    // 5. Recent Meals Table
    const tbody = document.querySelector('tbody');
    if (tbody && data.sessions.length > 0) {
      tbody.innerHTML = '';
      const recent = [...data.sessions].reverse().slice(0, 5);
      recent.forEach(s => {
        const tr = document.createElement('tr');
        const dtStr = s.start.toLocaleString('en-US', { month:'short', day:'numeric', hour:'numeric', minute:'2-digit' });
        const dur = Math.round(s.durationSec / 60) + ' min';
        
        let statusHtml = '';
        if (s.label === 'stable') statusHtml = '<span class="status-pill status-stable"><span class="status-dot"></span>Stable</span>';
        else if (s.label === 'moderate') statusHtml = '<span class="status-pill status-moderate"><span class="status-dot"></span>Moderate</span>';
        else statusHtml = '<span class="status-pill status-severe"><span class="status-dot"></span>Severe</span>';

        tr.innerHTML = `
          <td style="color:var(--muted);">${dtStr}</td>
          <td><strong>${s.timeOfDay} Meal</strong></td>
          <td>${dur}</td>
          <td>--</td>
          <td>${(s.meanTilt / 10).toFixed(1)} / 10</td>
          <td>${statusHtml}</td>
        `;
        tbody.appendChild(tr);
      });
    }

    // Re-run animation for KPIs
    document.querySelectorAll('.kpi-value[data-target]').forEach(el => {
      const target = parseInt(el.dataset.target);
      const textNode = el.childNodes[0];
      let start = null;
      const duration = 900;
      const step = ts => {
        if (!start) start = ts;
        const p = Math.min((ts - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        textNode.textContent = Math.round(eased * target);
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });

  } catch (err) {
    console.error("Failed to load dashboard data:", err);
  }
}

initDashboard();
