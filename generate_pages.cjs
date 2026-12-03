const fs = require('fs');

function replaceLink(html, label, newHref) {
  const aTagRegex = /<a\b[^>]*>[\s\S]*?<\/a>/gi;
  let result = html.replace(aTagRegex, (match) => {
    if (match.includes(label)) {
      return match.replace(/href="[^"]*"/, `href="${newHref}"`);
    }
    return match;
  });
  return result;
}

function processPage(templateFile, linkMap, mainRegex) {
  let html = fs.readFileSync(templateFile, 'utf8');
  for (const [text, newHref] of Object.entries(linkMap)) {
    html = replaceLink(html, text, newHref);
  }
  fs.writeFileSync(templateFile, html);
  
  for (const [text, newFile] of Object.entries(linkMap)) {
    if (!['index.html', 'doctor-dashboard.html', 'patient-dashboard.html'].includes(newFile)) {
      const pageTitle = text;
      const newHtml = html.replace(mainRegex, `<main class="flex-1 p-8 overflow-y-auto bg-surface relative min-h-[500px]"><div class="max-w-7xl mx-auto"><h1 class="font-headline-lg text-headline-lg text-on-surface mb-8">${pageTitle}</h1><div class="card"><p class="font-body-md text-on-surface-variant">This is the ${pageTitle} page placeholder.</p></div></div></main>`);
      fs.writeFileSync(newFile, newHtml);
      console.log('Created ' + newFile);
    }
  }
}

const indexLinks = {
  'Privacy Policy': 'privacy-policy.html',
  'Terms of Service': 'terms-of-service.html',
  'Accessibility Statement': 'accessibility-statement.html',
  'Contact Support': 'contact-support.html'
};
processPage('index.html', indexLinks, /<main>[\s\S]*?<\/main>/);

const patientLinks = {
  'Dashboard': 'patient-dashboard.html',
  'My Progress': 'my-progress.html',
  'My Doctor': 'my-doctor.html',
  'Prescriptions': 'prescriptions.html',
  'Notifications': 'notifications.html',
  'Settings': 'patient-settings.html',
  'Help': 'help.html'
};
processPage('patient-dashboard.html', patientLinks, /<main[^>]*>[\s\S]*?<\/main>/);

const doctorLinks = {
  'Dashboard': 'doctor-dashboard.html',
  'Patients': 'patients.html',
  'Analytics': 'analytics.html',
  'Settings': 'doctor-settings.html'
};
processPage('doctor-dashboard.html', doctorLinks, /<main[^>]*>[\s\S]*?<\/main>/);
