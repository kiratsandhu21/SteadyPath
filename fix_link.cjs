const fs = require('fs');
const path = 'pages/patient';
fs.readdirSync(path).filter(f => f.endsWith('.html')).forEach(f => {
    const file = path + '/' + f;
    let content = fs.readFileSync(file, 'utf8');
    content = content.replace(/href="\/pages\/doctor\/dashboard\.html"(?=\s*>\s*<span[^>]*>description<\/span>\s*<span[^>]*>Reports<\/span>)/g, 'href="#"');
    fs.writeFileSync(file, content);
    console.log('Updated ' + file);
});
