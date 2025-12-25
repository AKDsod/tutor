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

// 3. Copy Standalone Output
console.log('file Copying standalone files...');
if (!fs.existsSync(standaloneDir)) {
    console.error('❌ Standalone directory not found. Did you set output: "standalone" in next.config.mjs?');
    process.exit(1);
}
fs.cpSync(standaloneDir, deployDir, { recursive: true });

// 4. Copy Static Assets (.next/static -> deploy/.next/static)
console.log('📂 Copying static assets...');
const deployNextStaticDir = path.join(deployDir, '.next', 'static');
fs.mkdirSync(path.dirname(deployNextStaticDir), { recursive: true });
fs.cpSync(staticDir, deployNextStaticDir, { recursive: true });

// 5. Copy Public Assets (public -> deploy/public)
console.log('🖼️ Copying public folder...');
const deployPublicDir = path.join(deployDir, 'public');
fs.cpSync(publicDir, deployPublicDir, { recursive: true });

console.log('✅ Deployment files ready in "deploy" folder!');
console.log('👉 Zip the contents of the "deploy" folder and upload to your Plesk httpdocs directory.');
