const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Determine paths
const rootDir = __dirname;
const deployDir = path.join(rootDir, 'deploy');
const nextDir = path.join(rootDir, '.next');
const standaloneDir = path.join(nextDir, 'standalone');
const staticDir = path.join(nextDir, 'static');
const publicDir = path.join(rootDir, 'public');

console.log('🚀 Starting deployment preparation...');

// 1. Run Build
console.log('📦 Building Next.js app...');
try {
    execSync('npm run build', { stdio: 'inherit' });
} catch (error) {
    console.error('❌ Build failed.');
    process.exit(1);
}

// 2. Clear/Create Deploy Directory
if (fs.existsSync(deployDir)) {
    console.log('🧹 Cleaning old deploy directory...');
    fs.rmSync(deployDir, { recursive: true, force: true });
}
fs.mkdirSync(deployDir);

// 3. Copy Standalone Output (Handling potential nesting)
console.log('file Copying standalone files...');
if (!fs.existsSync(standaloneDir)) {
    console.error('❌ Standalone directory not found. Did you set output: "standalone" in next.config.mjs?');
    process.exit(1);
}

// Helper to find the directory containing server.js within standalone
function findServerJs(dir) {
    const items = fs.readdirSync(dir, { withFileTypes: true });
    for (const item of items) {
        if (item.name === 'server.js') {
            return dir;
        }
        if (item.isDirectory()) {
            const result = findServerJs(path.join(dir, item.name));
            if (result) return result;
        }
    }
    return null;
}

const appRootInStandalone = findServerJs(standaloneDir);

if (!appRootInStandalone) {
    console.error('❌ Could not find server.js in standalone directory.');
    process.exit(1);
}

console.log(`📍 Found app root in standalone: ${appRootInStandalone}`);
fs.cpSync(appRootInStandalone, deployDir, { recursive: true });

// 4. Copy Static Assets (.next/static -> deploy/.next/static)
console.log('📂 Copying static assets...');
const deployNextStaticDir = path.join(deployDir, '.next', 'static');
// Ensure parent .next dir exists (it should from step 3, but just in case)
if (!fs.existsSync(path.join(deployDir, '.next'))) {
    fs.mkdirSync(path.join(deployDir, '.next'));
}
fs.mkdirSync(deployNextStaticDir, { recursive: true });
fs.cpSync(staticDir, deployNextStaticDir, { recursive: true });

// 5. Copy Public Assets (public -> deploy/public)
console.log('🖼️ Copying public folder...');
const deployPublicDir = path.join(deployDir, 'public');
fs.cpSync(publicDir, deployPublicDir, { recursive: true });

console.log('✅ Deployment files ready in "deploy" folder!');
console.log('👉 Zip the contents of the "deploy" folder and upload to your Plesk httpdocs directory.');
console.log('   Ensure server.js is at the root of the zip/upload.');
