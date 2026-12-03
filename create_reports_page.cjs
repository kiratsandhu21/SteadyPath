const fs = require('fs');
const path = 'pages/patient';

// 1. Create reports.html by copying dashboard or my-progress
const sourceFile = path + '/dashboard.html';
const targetFile = path + '/reports.html';
let html = fs.readFileSync(sourceFile, 'utf8');

// Replace the main content with Reports UI
const reportsContent = `
<main class="flex-1 flex flex-col min-w-0 bg-background overflow-y-auto pt-8 px-4 md:px-8">
<div class="max-w-5xl mx-auto space-y-8 pb-32 w-full">
  <header class="flex justify-between items-end border-b border-outline-variant pb-4">
    <div>
      <h1 class="font-display-lg text-display-lg text-on-surface">My Reports</h1>
      <p class="font-body-lg text-on-surface-variant">Download and share your tremor analysis data.</p>
    </div>
    <button class="btn-primary flex items-center gap-2 shadow-sm"><span class="material-symbols-outlined">add</span> Generate Report</button>
  </header>
  
  <div class="grid grid-cols-1 md:grid-cols-3 gap-8 mt-6">
    <div class="md:col-span-2 space-y-6">
       <div class="card p-0 border border-outline-variant shadow-sm overflow-hidden">
          <div class="bg-surface-container-low p-4 border-b border-outline-variant flex justify-between items-center">
             <h3 class="font-title-lg font-bold text-on-surface">Recent Reports</h3>
             <button class="text-primary text-sm font-bold hover:underline">View All</button>
          </div>
          <ul class="divide-y divide-outline-variant">
             <li class="p-4 flex flex-col sm:flex-row sm:items-center justify-between hover:bg-surface-container-lowest transition-colors group">
                <div class="flex items-start gap-4">
                   <div class="p-3 bg-error-container text-error rounded-lg"><span class="material-symbols-outlined text-2xl">picture_as_pdf</span></div>
                   <div>
                      <p class="font-bold text-on-surface">Monthly Summary - October 2026</p>
                      <p class="text-sm text-on-surface-variant mt-1">Generated on Oct 1, 2026 • 2.4 MB</p>
                   </div>
                </div>
                <div class="flex gap-2 mt-4 sm:mt-0 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                   <button class="p-2 text-on-surface-variant hover:text-primary hover:bg-surface-container rounded transition-colors"><span class="material-symbols-outlined">visibility</span></button>
                   <button class="p-2 text-on-surface-variant hover:text-primary hover:bg-surface-container rounded transition-colors"><span class="material-symbols-outlined">download</span></button>
                </div>
             </li>
             <li class="p-4 flex flex-col sm:flex-row sm:items-center justify-between hover:bg-surface-container-lowest transition-colors group">
                <div class="flex items-start gap-4">
                   <div class="p-3 bg-error-container text-error rounded-lg"><span class="material-symbols-outlined text-2xl">picture_as_pdf</span></div>
                   <div>
                      <p class="font-bold text-on-surface">Meal Analysis - Week 3</p>
                      <p class="text-sm text-on-surface-variant mt-1">Generated on Sep 24, 2026 • 1.1 MB</p>
                   </div>
                </div>
                <div class="flex gap-2 mt-4 sm:mt-0 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                   <button class="p-2 text-on-surface-variant hover:text-primary hover:bg-surface-container rounded transition-colors"><span class="material-symbols-outlined">visibility</span></button>
                   <button class="p-2 text-on-surface-variant hover:text-primary hover:bg-surface-container rounded transition-colors"><span class="material-symbols-outlined">download</span></button>
                </div>
             </li>
             <li class="p-4 flex flex-col sm:flex-row sm:items-center justify-between hover:bg-surface-container-lowest transition-colors group">
                <div class="flex items-start gap-4">
                   <div class="p-3 bg-error-container text-error rounded-lg"><span class="material-symbols-outlined text-2xl">picture_as_pdf</span></div>
                   <div>
                      <p class="font-bold text-on-surface">Monthly Summary - September 2026</p>
                      <p class="text-sm text-on-surface-variant mt-1">Generated on Sep 1, 2026 • 2.6 MB</p>
                   </div>
                </div>
                <div class="flex gap-2 mt-4 sm:mt-0 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                   <button class="p-2 text-on-surface-variant hover:text-primary hover:bg-surface-container rounded transition-colors"><span class="material-symbols-outlined">visibility</span></button>
                   <button class="p-2 text-on-surface-variant hover:text-primary hover:bg-surface-container rounded transition-colors"><span class="material-symbols-outlined">download</span></button>
                </div>
             </li>
          </ul>
       </div>
    </div>
    
    <div class="space-y-6">
       <div class="card p-6 border border-outline-variant shadow-sm bg-primary-container text-on-primary-container">
          <h3 class="font-headline-md font-bold mb-2 flex items-center gap-2"><span class="material-symbols-outlined">share</span> Share with Doctor</h3>
          <p class="text-sm opacity-90 mb-4">Automatically send your monthly tremor and eating reports directly to Dr. Sarah Jenkins.</p>
          <label class="flex items-center justify-between p-3 bg-surface text-on-surface rounded-lg cursor-pointer">
             <span class="font-bold text-sm">Auto-share enabled</span>
             <div class="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" checked class="sr-only peer">
                <div class="w-11 h-6 bg-surface-container-highest peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
             </div>
          </label>
       </div>
       
       <div class="card p-6 border border-outline-variant shadow-sm bg-surface-container-lowest">
          <h3 class="font-headline-md font-bold mb-4 text-on-surface border-b border-outline-variant pb-2">Custom Export</h3>
          <form class="space-y-4">
             <div class="flex flex-col gap-1">
               <label class="text-sm font-bold text-on-surface">Data Range</label>
               <select class="p-2 border border-outline-variant rounded bg-surface text-on-surface text-sm focus:border-primary outline-none"><option>Last 7 Days</option><option>Last 30 Days</option><option>All Time</option></select>
             </div>
             <div class="flex flex-col gap-1">
               <label class="text-sm font-bold text-on-surface">Format</label>
               <select class="p-2 border border-outline-variant rounded bg-surface text-on-surface text-sm focus:border-primary outline-none"><option>PDF Document (.pdf)</option><option>Excel Spreadsheet (.csv)</option></select>
             </div>
             <button type="button" class="w-full py-2 bg-surface border border-primary text-primary font-bold rounded hover:bg-primary-container transition-colors text-sm">Export Data</button>
          </form>
       </div>
    </div>
  </div>
</div>
</main>
`;

html = html.replace(/<main[^>]*>[\s\S]*?<\/main>/, reportsContent);
fs.writeFileSync(targetFile, html);
console.log('Created ' + targetFile);

// 2. Update href="#" to href="/pages/patient/reports.html" for Reports link in ALL patient pages
fs.readdirSync(path).filter(f => f.endsWith('.html')).forEach(f => {
    const file = path + '/' + f;
    let content = fs.readFileSync(file, 'utf8');
    // Replace the href="#" back to reports.html
    content = content.replace(/href="#"(?=\s*>\s*<span[^>]*>description<\/span>\s*<span[^>]*>Reports<\/span>)/g, 'href="/pages/patient/reports.html"');
    
    // Also, when creating reports.html, it will have the same sidebar.
    // If the sidebar has the active state for the dashboard, let's fix it for reports.html
    if (f === 'reports.html') {
       // Remove active state from dashboard
       content = content.replace(/bg-secondary-container dark:bg-secondary text-on-secondary-container dark:text-on-secondary rounded-xl font-bold scale-95 transition-transform/g, 'text-on-surface-variant dark:text-surface-variant hover:bg-surface-variant dark:hover:bg-surface-variant rounded-xl hover:bg-surface-container-high dark:hover:bg-surface-container');
       // Add active state to reports
       content = content.replace(/class="flex items-center gap-3 px-4 py-3 text-on-surface-variant dark:text-surface-variant hover:bg-surface-variant dark:hover:bg-surface-variant rounded-xl hover:bg-surface-container-high dark:hover:bg-surface-container" href="\/pages\/patient\/reports\.html"/g, 'class="flex items-center gap-3 px-4 py-3 bg-secondary-container dark:bg-secondary text-on-secondary-container dark:text-on-secondary rounded-xl font-bold scale-95 transition-transform" href="/pages/patient/reports.html"');
    }
    
    fs.writeFileSync(file, content);
    console.log('Updated links in ' + file);
});
