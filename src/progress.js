import { getDashboardData } from '/src/lib/tremor.ts';

async function initProgress() {
  try {
    const data = await getDashboardData('/sensor_data.csv');
    if (!data || data.sessions.length === 0) return;

    // KPI Cards
    const kpiValues = document.querySelectorAll('.card > p:nth-child(3)');
    const kpiSub = document.querySelectorAll('.card > p:nth-child(4)');

    if (kpiValues.length >= 4) {
      // Avg Meal Duration
      const totalDurSec = data.sessions.reduce((acc, s) => acc + s.durationSec, 0);
      const avgDurMins = Math.round(totalDurSec / data.sessions.length / 60);
      kpiValues[1].textContent = `${avgDurMins}m`;
      kpiSub[1].innerHTML = '&#8212;'; // No previous period data

      // Avg Tremor Intensity
      const avgIntensity = data.sessions.reduce((acc, s) => acc + Math.min(10, s.meanTilt/10), 0) / data.sessions.length;
      kpiValues[2].textContent = avgIntensity.toFixed(1);
      kpiSub[2].innerHTML = '&#8212;'; 

      // Active Days
      const uniqueDays = new Set(data.daily.map(d => d.dateStr)).size;
      kpiValues[3].textContent = uniqueDays;
      kpiSub[3].innerHTML = '&#8212;'; 

      // Stability Improvement (Overall mean)
      const avgStability = data.sessions.reduce((acc, s) => acc + s.stabilityPct, 0) / data.sessions.length;
      kpiValues[0].textContent = `${Math.round(avgStability)}%`;
      kpiSub[0].innerHTML = '&#8212;';
    }

    // Line Chart Data
    // Find last 30 days
    const last30 = data.daily.slice(-30);
    const labels30 = last30.map(d => {
      const date = new Date(d.dateStr);
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    });
    const tremor30 = last30.map(d => d.meanIntensity);
    const stab30 = last30.map(d => d.meanStability);

    Chart.defaults.font.family="'Plus Jakarta Sans',sans-serif";
    Chart.defaults.font.weight='600';

    const progLineCtx = document.getElementById('progressLineChart');
    if (progLineCtx) {
      new Chart(progLineCtx, {
        type:'line',
        data: {
          labels: labels30,
          datasets:[
            {label:'Tremor', data:tremor30, borderColor:'#3B82F6', backgroundColor:'rgba(59,130,246,0.07)', borderWidth:2, pointRadius:2, tension:0.4, fill:true},
            {label:'Stability', data:stab30, borderColor:'#22C55E', backgroundColor:'rgba(34,197,94,0.07)', borderWidth:2, pointRadius:2, tension:0.4, fill:true, yAxisID:'y2'}
          ]
        },
        options: {
          responsive:true, maintainAspectRatio:false,
          plugins:{ legend:{display:false}, tooltip:{mode:'index',intersect:false} },
          scales:{
            x:{ grid:{display:false}, ticks:{maxTicksLimit:6, font:{size:10}, color:'#9CA3AF'} },
            y:{ display:false, min:0, max:10 },
            y2:{ display:false, min:0, max:100 }
          }
        }
      });
    }

    // Pie Chart Data
    let morn = 0, aft = 0, eve = 0;
    data.sessions.forEach(s => {
      if (s.timeOfDay === 'Morning') morn++;
      else if (s.timeOfDay === 'Afternoon') aft++;
      else eve++;
    });
    const tot = morn + aft + eve;

    const pieCtx = document.getElementById('mealPieChart');
    if (pieCtx && tot > 0) {
      new Chart(pieCtx, {
        type:'doughnut',
        data: {
          datasets:[{ data:[morn, aft, eve], backgroundColor:['#22C55E','#3B82F6','#EC4899'], borderWidth:0, hoverOffset:4 }]
        },
        options: {
          responsive:true, maintainAspectRatio:false, cutout:'68%',
          plugins:{ legend:{display:false}, tooltip:{enabled:false} }
        }
      });
    }

    // Update percentages in text
    const brk = document.querySelectorAll('.card > div[style*="flex-direction:column"] > div > span:nth-child(2)');
    if (brk.length >= 3 && tot > 0) {
      brk[0].textContent = Math.round((morn/tot)*100) + '%';
      brk[1].textContent = Math.round((aft/tot)*100) + '%';
      brk[2].textContent = Math.round((eve/tot)*100) + '%';
    }

    // Update Weekly Summary graph
    // Take the last 7 days from data.daily
    const last7 = data.daily.slice(-7);
    const dayBars = document.querySelectorAll('.card-flat > div:nth-child(2) > div');
    
    // Day names mapping (0=Sun, 1=Mon)
    const daysArr = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

    for (let i = 0; i < 7; i++) {
      if (dayBars[i] && last7[i]) {
        const d = last7[i];
        const dateObj = new Date(d.dateStr);
        const dayName = daysArr[dateObj.getDay()];
        
        // Update label
        dayBars[i].querySelector('div:nth-child(1)').textContent = dayName;
        // Update bar height
        const barFill = dayBars[i].querySelector('div:nth-child(2) > div');
        const score = Math.round(d.meanStability);
        barFill.style.height = score + '%';
        // Color based on band (simplified)
        if (score >= 70) barFill.style.background = '#22C55E';
        else if (score >= 40) barFill.style.background = '#F59E0B';
        else barFill.style.background = '#EC4899';
        
        // Update text
        dayBars[i].querySelector('div:nth-child(3)').textContent = score + '%';
        dayBars[i].querySelector('div:nth-child(3)').style.color = 'var(--muted)';
      } else if (dayBars[i]) {
        // Empty placeholder
        dayBars[i].querySelector('div:nth-child(1)').textContent = '-';
        dayBars[i].querySelector('div:nth-child(2) > div').style.height = '0%';
        dayBars[i].querySelector('div:nth-child(3)').textContent = '0%';
      }
    }

  } catch (err) {
    console.error("Failed to load progress data:", err);
  }
}

initProgress();
