import { execSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import AdmZip from 'adm-zip';

const projectRoot = path.resolve(process.cwd());
const pkgPath = path.join(projectRoot, 'package.json');
const distDir = path.join(projectRoot, 'dist');
const releaseDir = path.join(projectRoot, 'release');

const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
const version = pkg.version ?? '0.0.0';

console.log('🔧 Building production bundle...');
execSync('npm run build', { stdio: 'inherit' });

if (!existsSync(distDir)) {
  throw new Error('dist directory not found after build');
}

mkdirSync(releaseDir, { recursive: true });
const outputName = `webclock-v${version}.zip`;
const outputPath = path.join(releaseDir, outputName);

const zip = new AdmZip();
zip.addLocalFolder(distDir);
zip.writeZip(outputPath);

console.log(`📦 Packaged extension -> ${outputPath}`);
