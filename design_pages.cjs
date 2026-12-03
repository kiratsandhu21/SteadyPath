const fs = require('fs');

const pagesData = {
  'pages/patient/my-progress.html': `
<div class="max-w-7xl mx-auto space-y-8 pb-32">
  <header>
    <h1 class="font-display-lg text-display-lg text-on-surface">My Progress</h1>
    <p class="font-body-lg text-on-surface-variant">Track your tremor severity and meal completion rates.</p>
  </header>
  <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
    <div class="md:col-span-2 card p-6 border border-outline-variant shadow-sm flex flex-col gap-4 min-h-[300px]">
      <h2 class="font-headline-md text-headline-md text-on-surface">Tremor Severity (Last 30 Days)</h2>
      <div class="h-full min-h-[200px] flex items-end gap-2 mt-4">
        <div class="bg-error/80 hover:bg-error w-full rounded-t-md h-[80%] transition-colors relative group"><div class="absolute -top-8 left-1/2 -translate-x-1/2 bg-surface-container-highest text-on-surface text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity">8.2</div></div>
        <div class="bg-error/60 hover:bg-error/80 w-full rounded-t-md h-[60%] transition-colors relative group"><div class="absolute -top-8 left-1/2 -translate-x-1/2 bg-surface-container-highest text-on-surface text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity">6.4</div></div>
        <div class="bg-primary/60 hover:bg-primary/80 w-full rounded-t-md h-[40%] transition-colors relative group"><div class="absolute -top-8 left-1/2 -translate-x-1/2 bg-surface-container-highest text-on-surface text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity">4.1</div></div>
        <div class="bg-primary/80 hover:bg-primary/90 w-full rounded-t-md h-[25%] transition-colors relative group"><div class="absolute -top-8 left-1/2 -translate-x-1/2 bg-surface-container-highest text-on-surface text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity">2.5</div></div>
        <div class="bg-primary hover:bg-primary-container w-full rounded-t-md h-[15%] transition-colors relative group"><div class="absolute -top-8 left-1/2 -translate-x-1/2 bg-surface-container-highest text-on-surface text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity">1.2</div></div>
      </div>
      <div class="flex justify-between text-on-surface-variant text-sm font-label-md mt-2">
        <span>Week 1</span>
        <span>Week 4 (Now)</span>
      </div>
    </div>
    <div class="card p-6 border border-outline-variant shadow-sm flex flex-col gap-4">
      <h2 class="font-headline-md text-headline-md text-on-surface">Weekly Summary</h2>
      <div class="space-y-4">
        <div class="flex justify-between items-center border-b border-outline-variant pb-2">
          <span class="font-body-md text-on-surface">Avg Meal Duration</span>
          <span class="font-headline-md text-primary">18m</span>
        </div>
        <div class="flex justify-between items-center border-b border-outline-variant pb-2">
          <span class="font-body-md text-on-surface">Total Bites</span>
          <span class="font-headline-md text-primary">312</span>
        </div>
        <div class="flex justify-between items-center pb-2">
          <span class="font-body-md text-on-surface">Stabilization Events</span>
          <span class="font-headline-md text-primary">14</span>
        </div>
      </div>
    </div>
  </div>

  <div class="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
    <div class="md:col-span-2 card p-0 border border-outline-variant shadow-sm overflow-hidden">
      <div class="p-6 border-b border-outline-variant bg-surface-container-lowest">
        <h2 class="font-headline-md text-on-surface">Recent Stabilization Events</h2>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-surface-container-low text-on-surface-variant font-label-md">
              <th class="p-4 border-b border-outline-variant">Date & Time</th>
              <th class="p-4 border-b border-outline-variant">Duration</th>
              <th class="p-4 border-b border-outline-variant">Intensity Detected</th>
              <th class="p-4 border-b border-outline-variant">Outcome</th>
            </tr>
          </thead>
          <tbody class="text-on-surface font-body-sm">
            <tr class="hover:bg-surface-container-lowest transition-colors border-b border-outline-variant">
              <td class="p-4">Today, 12:40 PM</td>
              <td class="p-4">45 seconds</td>
              <td class="p-4"><span class="px-2 py-1 bg-error-container text-error rounded-full text-xs font-bold">High</span></td>
              <td class="p-4 text-primary">Fully Stabilized</td>
            </tr>
            <tr class="hover:bg-surface-container-lowest transition-colors border-b border-outline-variant">
              <td class="p-4">Yesterday, 6:15 PM</td>
              <td class="p-4">12 seconds</td>
              <td class="p-4"><span class="px-2 py-1 bg-secondary-container text-secondary rounded-full text-xs font-bold">Medium</span></td>
              <td class="p-4 text-primary">Fully Stabilized</td>
            </tr>
            <tr class="hover:bg-surface-container-lowest transition-colors">
              <td class="p-4">Oct 10, 8:05 AM</td>
              <td class="p-4">1 min 20 sec</td>
              <td class="p-4"><span class="px-2 py-1 bg-error-container text-error rounded-full text-xs font-bold">High</span></td>
              <td class="p-4 text-on-surface-variant">Partially Stabilized</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    
    <div class="card p-6 border border-outline-variant shadow-sm bg-primary-container/10">
      <h2 class="font-headline-md text-on-surface mb-4">Weekly Goals</h2>
      <div class="space-y-3">
        <label class="flex items-center gap-3 p-3 bg-surface rounded-lg border border-outline-variant cursor-pointer hover:border-primary transition-colors">
          <input type="checkbox" checked class="w-5 h-5 accent-primary rounded">
          <span class="font-body-md text-on-surface line-through opacity-70">Use spoon for 10 meals</span>
        </label>
        <label class="flex items-center gap-3 p-3 bg-surface rounded-lg border border-outline-variant cursor-pointer hover:border-primary transition-colors">
          <input type="checkbox" checked class="w-5 h-5 accent-primary rounded">
          <span class="font-body-md text-on-surface line-through opacity-70">Charge device fully</span>
        </label>
        <label class="flex items-center gap-3 p-3 bg-surface rounded-lg border border-outline-variant cursor-pointer hover:border-primary transition-colors">
          <input type="checkbox" class="w-5 h-5 accent-primary rounded">
          <span class="font-body-md text-on-surface">Complete daily symptom survey</span>
        </label>
      </div>
      <div class="mt-6 pt-4 border-t border-outline-variant text-center">
        <p class="font-label-lg text-primary">You are doing great! Keep it up!</p>
      </div>
    </div>
  </div>
</div>`,

  'pages/patient/my-doctor.html': `
<div class="max-w-5xl mx-auto space-y-8 pb-32">
  <header>
    <h1 class="font-display-lg text-display-lg text-on-surface">My Doctor</h1>
    <p class="font-body-lg text-on-surface-variant">Manage appointments and messages.</p>
  </header>
  
  <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
    <div class="md:col-span-2 space-y-6">
      <div class="card p-8 border border-outline-variant shadow-sm flex flex-col md:flex-row gap-8 items-center md:items-start bg-gradient-to-br from-surface to-surface-container-low">
        <div class="w-32 h-32 rounded-full bg-secondary-container flex items-center justify-center text-4xl text-on-secondary-container overflow-hidden shadow-md">
          <img src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&q=80" alt="Doctor" class="w-full h-full object-cover">
        </div>
        <div class="flex-1 space-y-2 text-center md:text-left">
          <h2 class="font-display-sm text-display-sm text-on-surface">Dr. Sarah Jenkins</h2>
          <p class="font-title-md text-primary font-semibold">Neurologist</p>
          <p class="font-body-md text-on-surface-variant max-w-lg pt-2">Specializing in movement disorders and Parkinson's disease management.</p>
          <div class="pt-4 flex flex-wrap gap-4 justify-center md:justify-start">
            <button class="btn-primary flex items-center gap-2 hover:shadow-md transition-all"><span class="material-symbols-outlined">calendar_month</span> Book Appointment</button>
            <button class="btn-secondary flex items-center gap-2"><span class="material-symbols-outlined">mail</span> Send Message</button>
          </div>
        </div>
      </div>
      
      <div class="card p-6 border border-outline-variant shadow-sm">
        <h3 class="font-headline-md text-on-surface mb-6 border-b border-outline-variant pb-2">Past Visits Timeline</h3>
        <div class="space-y-6 pl-4 border-l-2 border-outline-variant relative">
          <div class="relative">
            <span class="absolute -left-[25px] w-4 h-4 bg-primary rounded-full border-4 border-surface shadow-sm"></span>
            <div class="pl-6">
              <p class="font-label-sm text-on-surface-variant uppercase tracking-wider">September 14, 2026</p>
              <h4 class="font-title-md text-on-surface font-semibold mt-1">In-person Checkup</h4>
              <p class="font-body-sm text-on-surface-variant mt-2 bg-surface-container-low p-3 rounded border border-outline-variant">Adjusted Levodopa dosage. Tremor severity has decreased. Recommended continuing use of SteadyPath spoon daily.</p>
            </div>
          </div>
          <div class="relative">
            <span class="absolute -left-[25px] w-4 h-4 bg-outline-variant rounded-full border-4 border-surface shadow-sm"></span>
            <div class="pl-6">
              <p class="font-label-sm text-on-surface-variant uppercase tracking-wider">July 02, 2026</p>
              <h4 class="font-title-md text-on-surface font-semibold mt-1">Video Consultation</h4>
              <p class="font-body-sm text-on-surface-variant mt-2 bg-surface-container-low p-3 rounded border border-outline-variant">Reviewed initial device data. Baseline established.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <div class="space-y-6">
      <div class="card p-6 border border-outline-variant shadow-sm bg-primary-container text-on-primary-container relative overflow-hidden">
        <div class="absolute -right-4 -top-4 opacity-10">
          <span class="material-symbols-outlined text-9xl">event</span>
        </div>
        <h3 class="font-headline-md border-b border-primary/20 pb-2 relative z-10">Next Appointment</h3>
        <div class="mt-4 flex items-center gap-4 relative z-10">
          <div class="bg-surface text-primary w-14 h-14 rounded-lg flex flex-col items-center justify-center shadow-sm">
            <span class="text-xs font-bold uppercase tracking-wider">Oct</span>
            <span class="text-xl font-bold leading-none">12</span>
          </div>
          <div>
            <p class="font-title-md font-semibold">Video Call</p>
            <p class="font-body-sm opacity-90">10:00 AM</p>
          </div>
        </div>
        <button class="w-full mt-6 py-2 bg-surface text-primary font-bold rounded-lg hover:shadow-md transition-shadow relative z-10">Reschedule</button>
      </div>
      
      <div class="card p-6 border border-outline-variant shadow-sm">
        <h3 class="font-headline-md text-on-surface mb-4 border-b border-outline-variant pb-2">Clinic Information</h3>
        <div class="space-y-4">
          <div class="flex items-start gap-3 text-on-surface-variant">
            <span class="material-symbols-outlined text-primary">location_on</span>
            <p class="font-body-sm">123 Healthway Blvd, Suite 400<br>Medical District, City 90210</p>
          </div>
          <div class="flex items-start gap-3 text-on-surface-variant">
            <span class="material-symbols-outlined text-primary">call</span>
            <p class="font-body-sm">(555) 123-4567</p>
          </div>
          <div class="flex items-start gap-3 text-on-surface-variant">
            <span class="material-symbols-outlined text-primary">schedule</span>
            <div class="font-body-sm w-full">
              <div class="flex justify-between w-full"><span>Mon - Fri:</span> <span>8:00 AM - 5:00 PM</span></div>
              <div class="flex justify-between w-full"><span>Sat - Sun:</span> <span>Closed</span></div>
            </div>
          </div>
          <div class="mt-4 w-full h-32 bg-surface-container-highest rounded-lg border border-outline-variant flex items-center justify-center text-on-surface-variant relative overflow-hidden">
             <!-- Fake Map Pattern -->
             <div class="absolute inset-0 opacity-20" style="background-image: radial-gradient(circle at 2px 2px, black 1px, transparent 0); background-size: 16px 16px;"></div>
             <div class="absolute w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center animate-pulse"><span class="w-2 h-2 rounded-full bg-primary"></span></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>`,

  'pages/patient/prescriptions.html': `
<div class="max-w-7xl mx-auto space-y-8 pb-32">
  <header class="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
    <div>
      <h1 class="font-display-lg text-display-lg text-on-surface">Prescriptions</h1>
      <p class="font-body-lg text-on-surface-variant">Active medications and refill history.</p>
    </div>
    <button class="btn-primary flex items-center gap-2"><span class="material-symbols-outlined">add</span> Request Refill</button>
  </header>
  
  <div class="bg-primary-container/40 border border-primary/20 rounded-xl p-4 flex gap-4 items-start shadow-sm mb-6">
    <span class="material-symbols-outlined text-primary text-3xl">info</span>
    <div>
      <h4 class="font-title-md font-bold text-on-surface">Important Reminder</h4>
      <p class="font-body-sm text-on-surface-variant mt-1">Remember to take your Levodopa approximately 30 minutes before your meals to maximize tremor reduction during eating.</p>
    </div>
  </div>

  <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
    <div class="lg:col-span-2 space-y-6">
      <div class="card p-6 border border-outline-variant shadow-sm flex flex-col sm:flex-row gap-4 hover:shadow-md transition-shadow">
        <div class="text-primary bg-primary-container p-4 rounded-full h-fit shadow-inner"><span class="material-symbols-outlined text-3xl">medication</span></div>
        <div class="flex-1 space-y-2">
          <div class="flex justify-between items-start">
             <h3 class="font-display-sm text-on-surface font-bold">Levodopa / Carbidopa</h3>
             <span class="px-2 py-1 bg-surface-container-highest rounded text-xs font-bold text-on-surface-variant border border-outline-variant">Active</span>
          </div>
          <p class="font-title-md text-primary">25mg / 100mg Tablet</p>
          <div class="bg-surface-container-low p-3 rounded border border-outline-variant mt-2">
             <p class="font-body-sm text-on-surface-variant flex items-center gap-2"><span class="material-symbols-outlined text-sm">schedule</span> Take 1 tablet 3 times daily (approx 30 mins before meals).</p>
          </div>
          <div class="flex justify-between items-center pt-4 border-t border-outline-variant mt-4">
            <span class="font-label-md text-secondary bg-secondary-container px-3 py-1 rounded-full font-bold">14 days left</span>
            <button class="text-primary hover:text-primary-container font-label-md font-bold transition-colors uppercase tracking-wide">Refill Now</button>
          </div>
        </div>
      </div>
      
      <div class="card p-6 border border-outline-variant shadow-sm flex flex-col sm:flex-row gap-4 hover:shadow-md transition-shadow">
        <div class="text-error bg-error-container p-4 rounded-full h-fit shadow-inner"><span class="material-symbols-outlined text-3xl">medication</span></div>
        <div class="flex-1 space-y-2">
          <div class="flex justify-between items-start">
             <h3 class="font-display-sm text-on-surface font-bold">Pramipexole</h3>
             <span class="px-2 py-1 bg-surface-container-highest rounded text-xs font-bold text-on-surface-variant border border-outline-variant">Active</span>
          </div>
          <p class="font-title-md text-primary">0.125mg Tablet</p>
          <div class="bg-surface-container-low p-3 rounded border border-outline-variant mt-2">
             <p class="font-body-sm text-on-surface-variant flex items-center gap-2"><span class="material-symbols-outlined text-sm">nightlight</span> Take 1 tablet once daily before bedtime.</p>
          </div>
          <div class="flex justify-between items-center pt-4 border-t border-outline-variant mt-4">
            <span class="font-label-md text-error bg-error-container px-3 py-1 rounded-full font-bold">5 days left</span>
            <button class="btn-primary py-2 px-4 rounded-lg font-label-md transition-colors shadow-sm">Urgent Refill</button>
          </div>
        </div>
      </div>
    </div>
    
    <div class="space-y-6">
      <div class="card p-6 border border-outline-variant shadow-sm bg-surface-container-lowest">
        <h3 class="font-headline-md text-on-surface mb-4 border-b border-outline-variant pb-2 flex items-center gap-2"><span class="material-symbols-outlined text-primary">local_pharmacy</span> Preferred Pharmacy</h3>
        <p class="font-title-md font-bold text-on-surface">Main Street Care Pharmacy</p>
        <p class="font-body-sm text-on-surface-variant mt-1">456 Main St, Cityville</p>
        <p class="font-body-sm text-on-surface-variant mt-1 mb-4">(555) 987-6543</p>
        <div class="flex flex-col gap-2">
           <button class="w-full py-2 bg-surface text-primary border border-primary rounded hover:bg-primary-container transition-colors font-bold text-sm">Call Pharmacy</button>
           <button class="w-full py-2 bg-surface text-on-surface-variant border border-outline rounded hover:bg-surface-container transition-colors font-bold text-sm">Change Preferred Pharmacy</button>
        </div>
      </div>
      
      <div class="card p-6 border border-outline-variant shadow-sm bg-surface-container-lowest">
        <h3 class="font-headline-md text-on-surface mb-4 border-b border-outline-variant pb-2 flex items-center gap-2"><span class="material-symbols-outlined text-primary">history</span> Refill History</h3>
        <ul class="space-y-3">
           <li class="flex justify-between text-sm">
             <span class="font-bold text-on-surface">Levodopa</span>
             <span class="text-on-surface-variant">Sep 15</span>
           </li>
           <li class="flex justify-between text-sm">
             <span class="font-bold text-on-surface">Pramipexole</span>
             <span class="text-on-surface-variant">Sep 10</span>
           </li>
           <li class="flex justify-between text-sm">
             <span class="font-bold text-on-surface">Levodopa</span>
             <span class="text-on-surface-variant">Aug 15</span>
           </li>
        </ul>
        <button class="w-full mt-4 text-primary font-label-sm text-sm hover:underline">View Full History</button>
      </div>
    </div>
  </div>
</div>`,

  'pages/patient/notifications.html': `
<div class="max-w-5xl mx-auto space-y-8 pb-32">
  <header class="flex justify-between items-center border-b border-outline-variant pb-4">
    <h1 class="font-display-lg text-display-lg text-on-surface">Notifications</h1>
    <button class="text-primary hover:underline font-label-md px-4 py-2 hover:bg-surface-container-low rounded transition-colors">Mark all as read</button>
  </header>
  
  <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
    <div class="md:col-span-2 space-y-4">
      <h2 class="font-title-lg text-on-surface-variant uppercase tracking-widest text-sm mb-2">Today</h2>
      
      <div class="card p-4 flex gap-4 items-start border-l-4 border-primary bg-surface-container-low shadow-sm hover:shadow-md transition-shadow cursor-pointer relative overflow-hidden group">
        <div class="absolute right-2 top-2 w-2 h-2 rounded-full bg-primary"></div>
        <div class="text-primary bg-primary-container p-3 rounded-full"><span class="material-symbols-outlined">notifications_active</span></div>
        <div class="flex-1">
          <p class="font-title-md text-on-surface font-bold">Time for lunch!</p>
          <p class="font-body-md text-on-surface-variant mt-1">Your spoon is fully charged and ready. Using it now will help us track your midday progress.</p>
          <p class="font-label-sm text-primary mt-2">10 mins ago</p>
        </div>
      </div>
      
      <div class="card p-4 flex gap-4 items-start border border-outline-variant shadow-sm hover:bg-surface-container-lowest transition-colors cursor-pointer group">
        <div class="text-secondary bg-secondary-container p-3 rounded-full"><span class="material-symbols-outlined">local_pharmacy</span></div>
        <div class="flex-1">
          <p class="font-title-md text-on-surface font-bold">Prescription Alert</p>
          <p class="font-body-md text-on-surface-variant mt-1">You have 5 days of Pramipexole left. Would you like to request a refill now?</p>
          <div class="mt-3 flex gap-2">
             <button class="px-4 py-1.5 bg-primary text-on-primary rounded text-xs font-bold hover:bg-primary/90 transition-colors">Refill Now</button>
             <button class="px-4 py-1.5 bg-surface-container-high text-on-surface rounded text-xs font-bold border border-outline-variant hover:bg-surface-container-highest transition-colors">Dismiss</button>
          </div>
          <p class="font-label-sm text-on-surface-variant mt-2">2 hours ago</p>
        </div>
      </div>

      <h2 class="font-title-lg text-on-surface-variant uppercase tracking-widest text-sm mb-2 mt-8">Yesterday</h2>
      
      <div class="card p-4 flex gap-4 items-start border border-outline-variant shadow-sm hover:bg-surface-container-lowest transition-colors cursor-pointer">
        <div class="text-on-surface-variant bg-surface-container-high p-3 rounded-full"><span class="material-symbols-outlined">mail</span></div>
        <div class="flex-1 opacity-80">
          <p class="font-title-md text-on-surface">New message from Dr. Jenkins</p>
          <p class="font-body-md text-on-surface-variant mt-1">"Your recent tremor reports look much better. Keep up the good work and make sure to take the new dosage."</p>
          <p class="font-label-sm text-on-surface-variant mt-2">Yesterday, 4:30 PM</p>
        </div>
      </div>
      
      <div class="card p-4 flex gap-4 items-start border border-outline-variant shadow-sm hover:bg-surface-container-lowest transition-colors cursor-pointer">
        <div class="text-on-surface-variant bg-surface-container-high p-3 rounded-full"><span class="material-symbols-outlined">battery_alert</span></div>
        <div class="flex-1 opacity-80">
          <p class="font-title-md text-on-surface">Low Battery</p>
          <p class="font-body-md text-on-surface-variant mt-1">SteadyPath spoon battery is below 15%. Please charge.</p>
          <p class="font-label-sm text-on-surface-variant mt-2">Yesterday, 9:00 AM</p>
        </div>
      </div>
    </div>
    
    <div>
      <div class="card p-6 border border-outline-variant shadow-sm sticky top-8">
        <h3 class="font-headline-md text-on-surface mb-4 border-b border-outline-variant pb-2 flex items-center gap-2"><span class="material-symbols-outlined text-primary">settings</span> Notification Preferences</h3>
        
        <div class="space-y-4 mt-4">
           <div class="flex items-center justify-between">
              <div>
                 <p class="font-title-sm font-bold text-on-surface">Meal Reminders</p>
                 <p class="text-xs text-on-surface-variant">Push notifications when it's time to eat.</p>
              </div>
              <label class="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" checked class="sr-only peer">
                <div class="w-11 h-6 bg-surface-container-highest peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
              </label>
           </div>
           
           <div class="flex items-center justify-between">
              <div>
                 <p class="font-title-sm font-bold text-on-surface">Prescription Alerts</p>
                 <p class="text-xs text-on-surface-variant">Refill reminders via SMS.</p>
              </div>
              <label class="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" checked class="sr-only peer">
                <div class="w-11 h-6 bg-surface-container-highest peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
              </label>
           </div>
           
           <div class="flex items-center justify-between">
              <div>
                 <p class="font-title-sm font-bold text-on-surface">Doctor Messages</p>
                 <p class="text-xs text-on-surface-variant">Email notifications for messages.</p>
              </div>
              <label class="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" checked class="sr-only peer">
                <div class="w-11 h-6 bg-surface-container-highest peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
              </label>
           </div>
           
           <div class="flex items-center justify-between">
              <div>
                 <p class="font-title-sm font-bold text-on-surface">Weekly Summary</p>
                 <p class="text-xs text-on-surface-variant">Email report every Sunday.</p>
              </div>
              <label class="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" class="sr-only peer">
                <div class="w-11 h-6 bg-surface-container-highest peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
              </label>
           </div>
        </div>
        <button class="w-full mt-6 py-2 border border-outline text-on-surface font-label-sm text-sm rounded hover:bg-surface-container transition-colors">Manage All Settings</button>
      </div>
    </div>
  </div>
</div>`,

  'pages/patient/settings.html': `
<div class="max-w-5xl mx-auto space-y-8 pb-32">
  <header>
    <h1 class="font-display-lg text-display-lg text-on-surface">Settings</h1>
    <p class="font-body-lg text-on-surface-variant">Manage your account and device preferences.</p>
  </header>
  
  <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
    <div class="md:col-span-2 space-y-6">
      <div class="card p-6 border border-outline-variant shadow-sm">
        <h2 class="font-headline-md text-on-surface mb-4 border-b border-outline-variant pb-2">Profile Information</h2>
        <form class="space-y-4">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="flex flex-col gap-1">
              <label class="font-label-md text-on-surface">First Name</label>
              <input type="text" value="Robert" class="p-3 border border-outline-variant rounded-md bg-surface text-on-surface focus:border-primary outline-none transition-colors">
            </div>
            <div class="flex flex-col gap-1">
              <label class="font-label-md text-on-surface">Last Name</label>
              <input type="text" value="Smith" class="p-3 border border-outline-variant rounded-md bg-surface text-on-surface focus:border-primary outline-none transition-colors">
            </div>
            <div class="flex flex-col gap-1">
              <label class="font-label-md text-on-surface">Email Address</label>
              <input type="email" value="robert@example.com" class="p-3 border border-outline-variant rounded-md bg-surface text-on-surface focus:border-primary outline-none transition-colors">
            </div>
            <div class="flex flex-col gap-1">
              <label class="font-label-md text-on-surface">Phone Number</label>
              <input type="tel" value="(555) 123-4567" class="p-3 border border-outline-variant rounded-md bg-surface text-on-surface focus:border-primary outline-none transition-colors">
            </div>
          </div>
          <div class="flex justify-end pt-2">
            <button type="button" class="btn-primary">Save Changes</button>
          </div>
        </form>
      </div>
      
      <div class="card p-6 border border-outline-variant shadow-sm">
        <h2 class="font-headline-md text-on-surface mb-4 border-b border-outline-variant pb-2">Security & Privacy</h2>
        <div class="space-y-4">
           <div class="flex justify-between items-center py-2 border-b border-outline-variant border-dashed">
              <div>
                 <p class="font-title-md font-bold text-on-surface">Password</p>
                 <p class="text-sm text-on-surface-variant">Last changed 3 months ago</p>
              </div>
              <button class="px-4 py-2 border border-outline text-on-surface rounded hover:bg-surface-container transition-colors text-sm font-bold">Update</button>
           </div>
           <div class="flex justify-between items-center py-2 border-b border-outline-variant border-dashed">
              <div>
                 <p class="font-title-md font-bold text-on-surface">Two-Factor Authentication</p>
                 <p class="text-sm text-on-surface-variant">Add an extra layer of security to your account</p>
              </div>
              <button class="px-4 py-2 bg-primary text-on-primary rounded hover:bg-primary/90 transition-colors text-sm font-bold">Enable 2FA</button>
           </div>
           <div class="flex justify-between items-center py-2">
              <div>
                 <p class="font-title-md font-bold text-on-surface">Data Sharing</p>
                 <p class="text-sm text-on-surface-variant">Manage who can see your health data</p>
              </div>
              <button class="px-4 py-2 border border-outline text-on-surface rounded hover:bg-surface-container transition-colors text-sm font-bold">Manage</button>
           </div>
        </div>
      </div>
    </div>
    
    <div class="space-y-6">
      <div class="card p-6 border border-outline-variant shadow-sm bg-surface-container-lowest">
        <h2 class="font-headline-md text-on-surface mb-4 border-b border-outline-variant pb-2">Device Management</h2>
        <div class="bg-surface border border-outline-variant rounded-lg p-4 text-center space-y-3 relative overflow-hidden group hover:border-primary transition-colors">
          <div class="w-16 h-16 mx-auto bg-primary-container rounded-full flex items-center justify-center">
            <span class="material-symbols-outlined text-4xl text-primary">restaurant</span>
          </div>
          <div>
            <p class="font-title-lg text-on-surface font-bold">SteadyPath Spoon v2</p>
            <p class="font-body-sm text-secondary flex items-center justify-center gap-1 mt-1 font-bold"><span class="material-symbols-outlined text-sm">battery_charging_full</span> 84% Battery</p>
            <p class="text-xs text-on-surface-variant mt-2">Firmware: v1.4.2 (Up to date)</p>
          </div>
          <button class="w-full py-2 bg-error-container text-error rounded mt-4 font-bold text-sm hover:bg-error/20 transition-colors">Disconnect Device</button>
        </div>
        <button class="w-full py-3 border border-dashed border-primary text-primary mt-4 rounded hover:bg-primary-container transition-colors font-bold text-sm flex justify-center items-center gap-2"><span class="material-symbols-outlined">add</span> Pair New Device</button>
      </div>
      
      <div class="card p-6 border border-outline-variant shadow-sm">
        <h2 class="font-headline-md text-on-surface mb-4 border-b border-outline-variant pb-2">Connected Apps</h2>
        <div class="space-y-3">
           <div class="flex items-center gap-3 p-3 border border-outline-variant rounded-lg hover:bg-surface-container-lowest transition-colors">
              <div class="w-10 h-10 bg-white border border-gray-200 rounded flex items-center justify-center text-red-500 font-bold shadow-sm">♥</div>
              <div class="flex-1">
                 <p class="font-title-sm font-bold">Apple Health</p>
                 <p class="text-xs text-green-600 font-bold">Connected</p>
              </div>
              <label class="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" checked class="sr-only peer">
                <div class="w-9 h-5 bg-surface-container-highest peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
              </label>
           </div>
           <div class="flex items-center gap-3 p-3 border border-outline-variant rounded-lg hover:bg-surface-container-lowest transition-colors">
              <div class="w-10 h-10 bg-white border border-gray-200 rounded flex items-center justify-center shadow-sm font-bold text-blue-500">G</div>
              <div class="flex-1">
                 <p class="font-title-sm font-bold">Google Fit</p>
                 <p class="text-xs text-on-surface-variant">Not connected</p>
              </div>
              <label class="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" class="sr-only peer">
                <div class="w-9 h-5 bg-surface-container-highest peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
              </label>
           </div>
        </div>
      </div>
    </div>
  </div>
</div>`,

  'pages/patient/help.html': `
<div class="max-w-5xl mx-auto space-y-8 pb-32">
  <header class="text-center py-8">
    <h1 class="font-display-lg text-4xl text-on-surface font-bold mb-4">How can we help you today?</h1>
    <div class="relative max-w-xl mx-auto">
      <span class="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant text-2xl">search</span>
      <input type="text" placeholder="Search for articles, guides, or ask a question..." class="w-full pl-12 pr-4 py-4 border-2 border-outline-variant rounded-full bg-surface text-on-surface focus:border-primary outline-none shadow-sm text-lg">
    </div>
  </header>
  
  <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
     <div class="card p-6 flex flex-col items-center text-center gap-3 hover:border-primary transition-colors cursor-pointer shadow-sm">
        <div class="w-16 h-16 bg-primary-container text-primary rounded-full flex items-center justify-center"><span class="material-symbols-outlined text-3xl">menu_book</span></div>
        <h3 class="font-title-lg font-bold text-on-surface">Getting Started Guide</h3>
        <p class="text-sm text-on-surface-variant">Learn how to setup and use your new SteadyPath spoon.</p>
     </div>
     <div class="card p-6 flex flex-col items-center text-center gap-3 hover:border-primary transition-colors cursor-pointer shadow-sm border-primary ring-1 ring-primary">
        <div class="w-16 h-16 bg-primary text-on-primary rounded-full flex items-center justify-center"><span class="material-symbols-outlined text-3xl">build</span></div>
        <h3 class="font-title-lg font-bold text-on-surface">Troubleshooting</h3>
        <p class="text-sm text-on-surface-variant">Fix connection issues, battery problems, and hardware bugs.</p>
     </div>
     <div class="card p-6 flex flex-col items-center text-center gap-3 hover:border-primary transition-colors cursor-pointer shadow-sm">
        <div class="w-16 h-16 bg-secondary-container text-secondary rounded-full flex items-center justify-center"><span class="material-symbols-outlined text-3xl">forum</span></div>
        <h3 class="font-title-lg font-bold text-on-surface">Community Forum</h3>
        <p class="text-sm text-on-surface-variant">Connect with other users to share tips and experiences.</p>
     </div>
  </div>

  <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
    <div class="space-y-4">
      <h2 class="font-headline-md text-on-surface flex items-center gap-2"><span class="material-symbols-outlined text-primary">live_help</span> Frequently Asked Questions</h2>
      <div class="card p-5 border border-outline-variant shadow-sm hover:bg-surface-container-low transition-colors cursor-pointer group">
        <div class="flex justify-between items-center">
           <span class="font-title-md text-on-surface font-bold">How do I clean my spoon?</span>
           <span class="material-symbols-outlined text-on-surface-variant group-hover:text-primary transition-colors">add_circle</span>
        </div>
      </div>
      <div class="card p-5 border border-outline-variant shadow-sm hover:bg-surface-container-low transition-colors cursor-pointer group">
        <div class="flex justify-between items-center">
           <span class="font-title-md text-on-surface font-bold">Battery isn't holding charge</span>
           <span class="material-symbols-outlined text-on-surface-variant group-hover:text-primary transition-colors">add_circle</span>
        </div>
      </div>
      <div class="card p-5 border border-outline-variant shadow-sm hover:bg-surface-container-low transition-colors cursor-pointer group bg-surface-container-lowest">
        <div class="flex justify-between items-center border-b border-outline-variant pb-3 mb-3">
           <span class="font-title-md text-primary font-bold">How to update firmware?</span>
           <span class="material-symbols-outlined text-primary">do_not_disturb_on</span>
        </div>
        <p class="text-on-surface-variant text-sm leading-relaxed">To update your spoon's firmware, ensure it is plugged into the charger and your phone's Bluetooth is turned on. Open the SteadyPath app on your phone and navigate to Settings > Device Management. If an update is available, an "Update Now" button will appear. The process takes approximately 3 minutes.</p>
      </div>
      <div class="card p-5 border border-outline-variant shadow-sm hover:bg-surface-container-low transition-colors cursor-pointer group">
        <div class="flex justify-between items-center">
           <span class="font-title-md text-on-surface font-bold">How to read the tremor severity score?</span>
           <span class="material-symbols-outlined text-on-surface-variant group-hover:text-primary transition-colors">add_circle</span>
        </div>
      </div>
    </div>
    
    <div class="space-y-6">
      <div class="card p-6 border border-outline-variant shadow-sm h-fit bg-surface-container-lowest">
        <h2 class="font-headline-md text-on-surface mb-4">Contact Support Team</h2>
        <form class="space-y-4">
          <div class="flex flex-col gap-1">
            <label class="font-label-md text-on-surface font-bold">Category</label>
            <select class="p-3 border border-outline-variant rounded-md bg-surface text-on-surface focus:border-primary outline-none">
               <option>Hardware Issue</option>
               <option>App / Portal Issue</option>
               <option>Prescription Inquiry</option>
               <option>Other</option>
            </select>
          </div>
          <div class="flex flex-col gap-1">
            <label class="font-label-md text-on-surface font-bold">Message</label>
            <textarea rows="4" class="p-3 border border-outline-variant rounded-md bg-surface text-on-surface focus:border-primary outline-none transition-colors resize-none" placeholder="Describe your issue in detail..."></textarea>
          </div>
          <button type="button" class="btn-primary w-full py-3 shadow-md mt-2">Submit Support Ticket</button>
        </form>
      </div>
      
      <div class="card p-0 border border-outline-variant shadow-sm h-fit bg-secondary-container overflow-hidden relative group cursor-pointer">
         <img src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800&q=80" class="w-full h-32 object-cover opacity-50 group-hover:opacity-70 transition-opacity">
         <div class="absolute inset-0 flex flex-col items-center justify-center text-on-secondary-container">
            <span class="material-symbols-outlined text-4xl mb-1">play_circle</span>
            <h3 class="font-title-lg font-bold">Watch Video Tutorials</h3>
         </div>
      </div>
    </div>
  </div>
</div>`,

  'pages/doctor/patients.html': `
<div class="max-w-7xl mx-auto space-y-8 pb-32">
  <header class="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
    <div>
      <h1 class="font-display-lg text-display-lg text-on-background">Patient Directory</h1>
      <p class="font-body-lg text-on-surface-variant">Manage your patients and review their progress.</p>
    </div>
    <div class="flex items-center gap-3 w-full md:w-auto">
       <button class="px-4 py-2 border border-outline-variant rounded bg-surface hover:bg-surface-container transition-colors flex items-center gap-2 font-bold text-sm text-on-surface"><span class="material-symbols-outlined text-sm">filter_list</span> Filter</button>
       <div class="relative flex-1 md:w-64">
         <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant">search</span>
         <input type="text" placeholder="Search patients..." class="w-full pl-10 pr-4 py-2 border border-outline-variant rounded-full bg-surface text-on-surface focus:border-primary outline-none shadow-sm">
       </div>
    </div>
  </header>
  
  <div class="grid grid-cols-1 lg:grid-cols-4 gap-6">
     <div class="lg:col-span-3">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div class="card p-6 border border-outline-variant shadow-sm flex flex-col gap-4 hover:shadow-md hover:border-primary/50 transition-all cursor-pointer">
            <div class="flex justify-between items-start">
              <div class="flex items-center gap-3">
                <div class="w-12 h-12 rounded-full bg-primary-container text-primary flex items-center justify-center font-bold text-lg shadow-inner">RS</div>
                <div>
                  <h3 class="font-title-lg text-on-surface font-bold">Robert Smith</h3>
                  <p class="font-label-sm text-on-surface-variant">ID: #8821 • Age 68</p>
                </div>
              </div>
              <span class="px-2 py-1 bg-error-container text-error text-xs font-bold rounded-full border border-error/20 flex items-center gap-1"><span class="w-2 h-2 rounded-full bg-error animate-pulse"></span> Critical</span>
            </div>
            <div class="space-y-3 mt-2">
              <div class="flex justify-between text-sm border-b border-outline-variant pb-2">
                <span class="text-on-surface-variant">Avg. Severity</span>
                <span class="font-bold text-error">8.2 / 10</span>
              </div>
              <div class="flex justify-between text-sm border-b border-outline-variant pb-2">
                <span class="text-on-surface-variant">Compliance</span>
                <span class="font-bold text-green-600">92%</span>
              </div>
              <div class="flex justify-between text-sm">
                <span class="text-on-surface-variant">Last Active</span>
                <span class="font-bold text-on-surface">2 hours ago</span>
              </div>
            </div>
            <div class="flex gap-2 mt-4">
               <button class="flex-1 py-2 bg-primary text-on-primary rounded font-bold text-sm hover:bg-primary/90 transition-colors">View Profile</button>
               <button class="px-3 py-2 border border-outline rounded hover:bg-surface-container text-on-surface transition-colors"><span class="material-symbols-outlined text-sm">mail</span></button>
            </div>
          </div>
          
          <div class="card p-6 border border-outline-variant shadow-sm flex flex-col gap-4 hover:shadow-md hover:border-primary/50 transition-all cursor-pointer">
            <div class="flex justify-between items-start">
              <div class="flex items-center gap-3">
                <div class="w-12 h-12 rounded-full bg-secondary-container text-secondary flex items-center justify-center font-bold text-lg shadow-inner">MJ</div>
                <div>
                  <h3 class="font-title-lg text-on-surface font-bold">Mary Johnson</h3>
                  <p class="font-label-sm text-on-surface-variant">ID: #4492 • Age 74</p>
                </div>
              </div>
              <span class="px-2 py-1 bg-green-100 text-green-800 text-xs font-bold rounded-full border border-green-200">Stable</span>
            </div>
            <div class="space-y-3 mt-2">
              <div class="flex justify-between text-sm border-b border-outline-variant pb-2">
                <span class="text-on-surface-variant">Avg. Severity</span>
                <span class="font-bold text-green-600">2.4 / 10</span>
              </div>
              <div class="flex justify-between text-sm border-b border-outline-variant pb-2">
                <span class="text-on-surface-variant">Compliance</span>
                <span class="font-bold text-orange-500">65%</span>
              </div>
              <div class="flex justify-between text-sm">
                <span class="text-on-surface-variant">Last Active</span>
                <span class="font-bold text-on-surface">1 day ago</span>
              </div>
            </div>
            <div class="flex gap-2 mt-4">
               <button class="flex-1 py-2 bg-surface border border-primary text-primary rounded font-bold text-sm hover:bg-primary-container transition-colors">View Profile</button>
               <button class="px-3 py-2 border border-outline rounded hover:bg-surface-container text-on-surface transition-colors"><span class="material-symbols-outlined text-sm">mail</span></button>
            </div>
          </div>
          
          <div class="card p-6 border border-outline-variant shadow-sm flex flex-col gap-4 hover:shadow-md hover:border-primary/50 transition-all cursor-pointer">
            <div class="flex justify-between items-start">
              <div class="flex items-center gap-3">
                <div class="w-12 h-12 rounded-full bg-surface-container-high text-on-surface flex items-center justify-center font-bold text-lg shadow-inner">DK</div>
                <div>
                  <h3 class="font-title-lg text-on-surface font-bold">David Kim</h3>
                  <p class="font-label-sm text-on-surface-variant">ID: #1105 • Age 62</p>
                </div>
              </div>
              <span class="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs font-bold rounded-full border border-yellow-200">Warning</span>
            </div>
            <div class="space-y-3 mt-2">
              <div class="flex justify-between text-sm border-b border-outline-variant pb-2">
                <span class="text-on-surface-variant">Avg. Severity</span>
                <span class="font-bold text-yellow-600">5.8 / 10</span>
              </div>
              <div class="flex justify-between text-sm border-b border-outline-variant pb-2">
                <span class="text-on-surface-variant">Compliance</span>
                <span class="font-bold text-green-600">88%</span>
              </div>
              <div class="flex justify-between text-sm">
                <span class="text-on-surface-variant">Last Active</span>
                <span class="font-bold text-on-surface">4 hours ago</span>
              </div>
            </div>
            <div class="flex gap-2 mt-4">
               <button class="flex-1 py-2 bg-surface border border-primary text-primary rounded font-bold text-sm hover:bg-primary-container transition-colors">View Profile</button>
               <button class="px-3 py-2 border border-outline rounded hover:bg-surface-container text-on-surface transition-colors"><span class="material-symbols-outlined text-sm">mail</span></button>
            </div>
          </div>
        </div>
        
        <!-- Pagination -->
        <div class="flex justify-center items-center gap-2 mt-8">
           <button class="w-10 h-10 flex items-center justify-center rounded border border-outline-variant text-on-surface hover:bg-surface-container transition-colors opacity-50 cursor-not-allowed"><span class="material-symbols-outlined">chevron_left</span></button>
           <button class="w-10 h-10 flex items-center justify-center rounded border border-primary bg-primary-container text-primary font-bold">1</button>
           <button class="w-10 h-10 flex items-center justify-center rounded border border-outline-variant text-on-surface hover:bg-surface-container transition-colors">2</button>
           <button class="w-10 h-10 flex items-center justify-center rounded border border-outline-variant text-on-surface hover:bg-surface-container transition-colors">3</button>
           <button class="w-10 h-10 flex items-center justify-center rounded border border-outline-variant text-on-surface hover:bg-surface-container transition-colors"><span class="material-symbols-outlined">chevron_right</span></button>
        </div>
     </div>
     
     <div class="lg:col-span-1">
        <div class="card p-5 border border-error shadow-sm bg-error-container/10 sticky top-8">
           <h3 class="font-headline-md text-error font-bold flex items-center gap-2 mb-4"><span class="material-symbols-outlined">warning</span> Urgent Alerts</h3>
           <div class="space-y-4">
              <div class="bg-surface p-4 rounded-lg border-l-4 border-error shadow-sm">
                 <p class="font-bold text-on-surface text-sm">Robert Smith</p>
                 <p class="text-xs text-on-surface-variant mt-1">Experienced 3 severe tremor events during breakfast today. Above threshold.</p>
                 <button class="mt-2 text-xs text-primary font-bold hover:underline">Review Data</button>
              </div>
              <div class="bg-surface p-4 rounded-lg border-l-4 border-yellow-500 shadow-sm">
                 <p class="font-bold text-on-surface text-sm">Mary Johnson</p>
                 <p class="text-xs text-on-surface-variant mt-1">Device compliance dropped below 70% over the last 3 days.</p>
                 <button class="mt-2 text-xs text-primary font-bold hover:underline">Send Reminder</button>
              </div>
           </div>
        </div>
     </div>
  </div>
</div>`,

  'pages/doctor/analytics.html': `
<div class="max-w-7xl mx-auto space-y-8 pb-32">
  <header>
    <h1 class="font-display-lg text-display-lg text-on-background">Clinic Analytics</h1>
    <p class="font-body-lg text-on-surface-variant">Aggregate trends across all 142 active patients.</p>
  </header>
  <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
    <div class="card p-6 border border-outline-variant shadow-sm flex flex-col items-center justify-center text-center gap-2 bg-gradient-to-b from-surface to-surface-container-lowest">
      <span class="material-symbols-outlined text-4xl text-primary bg-primary-container p-3 rounded-full">groups</span>
      <h2 class="font-display-md text-on-surface font-bold mt-2">142</h2>
      <p class="font-label-md text-on-surface-variant">Total Active Patients</p>
      <span class="text-xs text-green-600 font-bold mt-2">↑ 12% this month</span>
    </div>
    <div class="card p-6 border border-outline-variant shadow-sm flex flex-col items-center justify-center text-center gap-2 bg-gradient-to-b from-surface to-surface-container-lowest">
      <span class="material-symbols-outlined text-4xl text-secondary bg-secondary-container p-3 rounded-full">trending_up</span>
      <h2 class="font-display-md text-on-surface font-bold mt-2">86%</h2>
      <p class="font-label-md text-on-surface-variant">Average Device Compliance</p>
      <span class="text-xs text-error font-bold mt-2">↓ 2% this month</span>
    </div>
    <div class="card p-6 border border-outline-variant shadow-sm flex flex-col items-center justify-center text-center gap-2 bg-gradient-to-b from-surface to-error-container/20">
      <span class="material-symbols-outlined text-4xl text-error bg-error-container p-3 rounded-full">warning</span>
      <h2 class="font-display-md text-error font-bold mt-2">12</h2>
      <p class="font-label-md text-on-surface-variant">Critical Alerts This Week</p>
      <span class="text-xs text-on-surface-variant mt-2">Requires review</span>
    </div>
  </div>
  
  <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
    <div class="lg:col-span-2 space-y-6">
       <div class="card p-8 border border-outline-variant shadow-sm">
         <div class="flex justify-between items-center mb-6 border-b border-outline-variant pb-4">
            <h3 class="font-headline-md text-on-surface font-bold">Clinic-wide Compliance Over Time</h3>
            <select class="border border-outline-variant rounded bg-surface px-3 py-1 text-sm"><option>Last 6 Months</option></select>
         </div>
         <div class="h-64 relative border-l border-b border-outline-variant flex items-end justify-between px-4 pb-4 pt-10">
            <!-- Y-Axis Labels -->
            <div class="absolute -left-8 bottom-4 text-xs text-on-surface-variant">0%</div>
            <div class="absolute -left-10 bottom-1/2 text-xs text-on-surface-variant">50%</div>
            <div class="absolute -left-10 top-4 text-xs text-on-surface-variant">100%</div>
            <!-- Fake Line Chart using SVG -->
            <svg class="absolute inset-0 h-full w-full px-4 pb-4 pt-10 overflow-visible" preserveAspectRatio="none" viewBox="0 0 100 100">
               <polyline points="0,40 20,35 40,50 60,20 80,15 100,10" fill="none" stroke="currentColor" stroke-width="2" class="text-primary"></polyline>
               <!-- Data Points -->
               <circle cx="0" cy="40" r="2" class="fill-primary"></circle>
               <circle cx="20" cy="35" r="2" class="fill-primary"></circle>
               <circle cx="40" cy="50" r="2" class="fill-primary"></circle>
               <circle cx="60" cy="20" r="2" class="fill-primary"></circle>
               <circle cx="80" cy="15" r="2" class="fill-primary"></circle>
               <circle cx="100" cy="10" r="2" class="fill-primary"></circle>
            </svg>
            <!-- X-Axis Labels -->
            <div class="absolute -bottom-6 w-full flex justify-between text-xs text-on-surface-variant left-0 px-4">
               <span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span>
            </div>
         </div>
         <div class="mt-10 text-center text-sm text-on-surface-variant">The upward trend indicates improved patient engagement with the SteadyPath spoon.</div>
       </div>
    </div>
    
    <div class="lg:col-span-1 space-y-6">
       <div class="card p-6 border border-outline-variant shadow-sm bg-surface-container-lowest">
         <h3 class="font-headline-md text-on-surface mb-6 border-b border-outline-variant pb-2">Tremor Severity Distribution</h3>
         <div class="h-48 flex items-end gap-2 justify-center mt-8">
           <div class="flex-1 flex flex-col items-center gap-2 group relative">
             <div class="absolute -top-8 bg-surface-container-highest text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">65 Patients</div>
             <div class="w-full max-w-[40px] bg-green-500/80 hover:bg-green-500 rounded-t-md transition-colors" style="height: 60%;"></div>
             <span class="font-label-sm font-bold text-on-surface">Mild</span>
           </div>
           <div class="flex-1 flex flex-col items-center gap-2 group relative">
             <div class="absolute -top-8 bg-surface-container-highest text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">45 Patients</div>
             <div class="w-full max-w-[40px] bg-yellow-500/80 hover:bg-yellow-500 rounded-t-md transition-colors" style="height: 40%;"></div>
             <span class="font-label-sm font-bold text-on-surface">Mod.</span>
           </div>
           <div class="flex-1 flex flex-col items-center gap-2 group relative">
             <div class="absolute -top-8 bg-surface-container-highest text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">32 Patients</div>
             <div class="w-full max-w-[40px] bg-error/80 hover:bg-error rounded-t-md transition-colors" style="height: 25%;"></div>
             <span class="font-label-sm font-bold text-error">Severe</span>
           </div>
         </div>
       </div>
       
       <div class="card p-0 border border-outline-variant shadow-sm overflow-hidden">
          <div class="bg-surface-container-low p-4 border-b border-outline-variant"><h3 class="font-title-md font-bold text-on-surface">Most Improved Patients</h3></div>
          <ul class="divide-y divide-outline-variant">
             <li class="p-4 flex justify-between items-center hover:bg-surface-container-lowest transition-colors cursor-pointer">
                <div>
                   <p class="font-bold text-sm text-on-surface">David Kim</p>
                   <p class="text-xs text-on-surface-variant">Severity dropped 40%</p>
                </div>
                <span class="material-symbols-outlined text-primary text-sm">arrow_forward_ios</span>
             </li>
             <li class="p-4 flex justify-between items-center hover:bg-surface-container-lowest transition-colors cursor-pointer">
                <div>
                   <p class="font-bold text-sm text-on-surface">Alice Walker</p>
                   <p class="text-xs text-on-surface-variant">Severity dropped 28%</p>
                </div>
                <span class="material-symbols-outlined text-primary text-sm">arrow_forward_ios</span>
             </li>
          </ul>
       </div>
    </div>
  </div>
</div>`,

  'pages/doctor/settings.html': `
<div class="max-w-5xl mx-auto space-y-8 pb-32">
  <header>
    <h1 class="font-display-lg text-display-lg text-on-background">Clinic Settings</h1>
    <p class="font-body-lg text-on-surface-variant">Manage your clinic profile, staff access, and billing.</p>
  </header>
  
  <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
     <div class="md:col-span-2 space-y-6">
       <div class="card p-6 border border-outline-variant shadow-sm">
         <h2 class="font-headline-md text-on-surface mb-4 border-b border-outline-variant pb-2">Clinic Information</h2>
         <form class="space-y-5">
           <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
             <div class="flex flex-col gap-1">
               <label class="font-label-md text-on-surface font-bold">Clinic Name</label>
               <input type="text" value="Neurology Associates" class="p-3 border border-outline-variant rounded-md bg-surface text-on-surface focus:border-primary outline-none transition-colors">
             </div>
             <div class="flex flex-col gap-1">
               <label class="font-label-md text-on-surface font-bold">NPI Number</label>
               <input type="text" value="1234567890" class="p-3 border border-outline-variant rounded-md bg-surface text-on-surface focus:border-primary outline-none transition-colors bg-surface-container-lowest" readonly>
             </div>
             <div class="flex flex-col gap-1 md:col-span-2">
               <label class="font-label-md text-on-surface font-bold">Address</label>
               <input type="text" value="123 Healthway Blvd, Suite 400" class="p-3 border border-outline-variant rounded-md bg-surface text-on-surface focus:border-primary outline-none transition-colors">
             </div>
           </div>
           <button type="button" class="btn-primary mt-4">Save Changes</button>
         </form>
       </div>
       
       <div class="card p-6 border border-outline-variant shadow-sm bg-surface-container-lowest">
         <h2 class="font-headline-md text-on-surface mb-4 border-b border-outline-variant pb-2">Billing & Subscription</h2>
         <div class="flex items-center justify-between p-4 border border-primary/30 bg-primary-container/10 rounded-lg mb-4">
            <div>
               <p class="font-title-lg font-bold text-primary">Enterprise Clinic Tier</p>
               <p class="text-sm text-on-surface-variant">Includes up to 500 patient active monitoring slots.</p>
            </div>
            <span class="text-2xl font-bold text-on-surface">$499<span class="text-sm font-normal text-on-surface-variant">/mo</span></span>
         </div>
         <div class="flex justify-between items-center py-3 border-b border-outline-variant border-dashed">
            <span class="font-bold text-on-surface text-sm">Payment Method</span>
            <div class="flex items-center gap-2"><span class="text-sm">Visa ending in 4242</span> <button class="text-primary text-xs font-bold uppercase hover:underline">Edit</button></div>
         </div>
         <div class="flex justify-between items-center py-3">
            <span class="font-bold text-on-surface text-sm">Next Invoice</span>
            <span class="text-sm text-on-surface-variant">Nov 1st, 2026</span>
         </div>
       </div>
     </div>
     
     <div class="space-y-6">
       <div class="card p-6 border border-outline-variant shadow-sm">
         <h2 class="font-headline-md text-on-surface mb-4 border-b border-outline-variant pb-2">Staff Access</h2>
         <div class="space-y-2">
           <div class="flex justify-between items-center p-3 hover:bg-surface-container-low rounded-lg transition-colors border border-outline-variant">
             <div class="flex items-center gap-3">
               <span class="material-symbols-outlined text-primary">person</span>
               <span class="font-title-md font-bold text-on-surface">Dr. Sarah Jenkins</span>
             </div>
             <span class="bg-primary-container text-primary px-3 py-1 text-xs rounded-full font-bold">Admin</span>
           </div>
           <div class="flex justify-between items-center p-3 hover:bg-surface-container-low rounded-lg transition-colors border border-outline-variant">
             <div class="flex items-center gap-3">
               <span class="material-symbols-outlined text-secondary">person</span>
               <span class="font-title-md text-on-surface">Nurse Adams</span>
             </div>
             <span class="bg-secondary-container text-secondary px-3 py-1 text-xs rounded-full font-bold">Staff</span>
           </div>
           <button class="w-full mt-4 py-2 bg-surface text-primary border border-primary rounded font-bold text-sm hover:bg-primary-container transition-colors flex items-center justify-center gap-2"><span class="material-symbols-outlined">person_add</span> Invite Staff</button>
         </div>
       </div>
       
       <div class="card p-6 border border-outline-variant shadow-sm">
         <h2 class="font-headline-md text-on-surface mb-4 border-b border-outline-variant pb-2">Alert Routing</h2>
         <p class="text-sm text-on-surface-variant mb-4">Choose who receives emergency notifications for critical patient events.</p>
         <div class="space-y-3">
            <label class="flex items-center justify-between">
               <span class="font-bold text-sm">Critical Tremor Spikes</span>
               <select class="border border-outline-variant rounded p-1 text-sm bg-surface"><option>All Admins</option><option>Dr. Jenkins Only</option></select>
            </label>
            <label class="flex items-center justify-between">
               <span class="font-bold text-sm">Low Compliance Warning</span>
               <select class="border border-outline-variant rounded p-1 text-sm bg-surface"><option>Nurse Adams</option><option>All Staff</option></select>
            </label>
         </div>
       </div>
     </div>
  </div>
</div>`
};

Object.entries(pagesData).forEach(([file, content]) => {
  if (fs.existsSync(file)) {
    let html = fs.readFileSync(file, 'utf8');
    html = html.replace(/<main[^>]*>[\s\S]*?<\/main>/, `<main class="flex-1 flex flex-col min-w-0 bg-background overflow-y-auto pt-8 px-4 md:px-8">${content}</main>`);
    fs.writeFileSync(file, html);
    console.log('Updated ' + file);
  }
});
