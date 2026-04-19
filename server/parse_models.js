const fs = require('fs');
try {
    const buffer = fs.readFileSync('models.json');
    // Check if it's UTF-16
    let content;
    if (buffer[0] === 0xFF && buffer[1] === 0xFE) {
        content = buffer.toString('utf16le');
    } else {
        content = buffer.toString('utf8');
    }
    const parsed = JSON.parse(content.replace(/^\uFEFF/, ''));
    const names = parsed.models.map(m => ({ name: m.name.replace('models/', ''), display: m.displayName }));
    console.log("Found models (Top 20):");
    names.slice(0, 40).forEach(n => console.log(`- ${n.name} (${n.display})`));
} catch (e) {
    console.log("Error:", e.message);
}
