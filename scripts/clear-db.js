const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const appDataPath = process.env.APPDATA || 
  (process.platform === 'darwin' 
    ? path.join(process.env.HOME, 'Library/Application Support') 
    : path.join(process.env.HOME, '.config'));

const electronPath = path.join(appDataPath, 'Electron');
const appPath = path.join(appDataPath, 'YourAppName'); // Sostituisci con il nome della tua app

const pathsToClear = [
  path.join(electronPath, 'IndexedDB'),
  path.join(electronPath, 'Local Storage'),
  path.join(appPath, 'IndexedDB'),
  path.join(appPath, 'Local Storage')
];

console.log('Clearing IndexedDB data...');

pathsToClear.forEach(dir => {
  try {
    if (fs.existsSync(dir)) {
      console.log(`Clearing ${dir}`);
      if (process.platform === 'win32') {
        // Windows
        execSync(`rmdir /s /q "${dir}"`);
      } else {
        // macOS/Linux
        execSync(`rm -rf "${dir}"`);
      }
      console.log(`✅ Cleared ${dir}`);
    }
  } catch (error) {
    console.error(`❌ Error clearing ${dir}:`, error.message);
  }
});

console.log('✅ Database cleared successfully!');
console.log('Please restart your Electron app to recreate the database.');
