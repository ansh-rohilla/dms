const fs = require('fs');
const path = require('path');

const publicDir = path.join(__dirname, 'public');
const viewsDir = path.join(__dirname, 'views');

// Ensure views directory exists
if (!fs.existsSync(viewsDir)) {
    fs.mkdirSync(viewsDir, { recursive: true });
}

// Get all HTML files in public directory
const htmlFiles = fs.readdirSync(publicDir).filter(file => file.endsWith('.html'));

htmlFiles.forEach(htmlFile => {
    const ejsFile = path.basename(htmlFile, '.html') + '.ejs';
    const sourcePath = path.join(publicDir, htmlFile);
    const destPath = path.join(viewsDir, ejsFile);
    
    // Check if EJS file already exists
    if (!fs.existsSync(destPath)) {
        try {
            // Read the HTML content
            const content = fs.readFileSync(sourcePath, 'utf8');
            // Write as EJS file
            fs.writeFileSync(destPath, content, 'utf8');
            console.log(`Converted ${htmlFile} to ${ejsFile}`);
        } catch (error) {
            console.error(`Error processing ${htmlFile}:`, error);
        }
    } else {
        console.log(`Skipping ${ejsFile} - already exists`);
    }
});

console.log('Conversion complete!');
