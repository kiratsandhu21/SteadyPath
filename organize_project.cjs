const fs = require('fs');
const path = require('path');

const routeMap = {
  'index.html': '/index.html', // Actually remains at root
  'privacy-policy.html': '/pages/legal/privacy-policy.html',
  'terms-of-service.html': '/pages/legal/terms-of-service.html',
  'accessibility-statement.html': '/pages/legal/accessibility-statement.html',
  'contact-support.html': '/pages/legal/contact-support.html',
  
  'patient-dashboard.html': '/pages/patient/dashboard.html',
  'my-progress.html': '/pages/patient/my-progress.html',
  'my-doctor.html': '/pages/patient/my-doctor.html',
  'prescriptions.html': '/pages/patient/prescriptions.html',
  'notifications.html': '/pages/patient/notifications.html',
  'patient-settings.html': '/pages/patient/settings.html',
  'help.html': '/pages/patient/help.html',
  
  'doctor-dashboard.html': '/pages/doctor/dashboard.html',
  'patients.html': '/pages/doctor/patients.html',
  'analytics.html': '/pages/doctor/analytics.html',
  'doctor-settings.html': '/pages/doctor/settings.html',
  
  'auth.html': '/pages/auth/auth.html'
};

const keys = Object.keys(routeMap);

keys.forEach(file => {
  if (!fs.existsSync(file)) {
      console.log(`Skipping ${file}, doesn't exist.`);
      return;
  }
  
  let content = fs.readFileSync(file, 'utf8');
  
  // 1. Update style.css link
  content = content.replace(/href="style\.css"/g, 'href="/style.css"');
  
  // 2. Update hrefs mapping exactly to the keys
  keys.forEach(oldFile => {
      // Find exact href="oldFile" and replace with href="newUrl"
      // Also we need to handle auth.html in the forms: action="patient-dashboard.html"
      const newUrl = routeMap[oldFile];
      
      const hrefRegex = new RegExp(`href="${oldFile}"`, 'g');
      content = content.replace(hrefRegex, `href="${newUrl}"`);
      
      const actionRegex = new RegExp(`action="${oldFile}"`, 'g');
      content = content.replace(actionRegex, `action="${newUrl}"`);
  });
  
  // 3. Write to new location
  const newPath = path.join(__dirname, routeMap[file]);
  const newDir = path.dirname(newPath);
  
  if (!fs.existsSync(newDir)) {
      fs.mkdirSync(newDir, { recursive: true });
  }
  
  fs.writeFileSync(newPath, content);
  
  // 4. Delete old file if moved
  if (path.resolve(file) !== path.resolve(newPath)) {
      fs.unlinkSync(file);
      console.log(`Moved ${file} to ${newPath}`);
  } else {
      console.log(`Updated ${file} in place`);
  }
});
