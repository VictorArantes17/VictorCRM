# 🖥️ VictorCRM — Desktop Build Instructions (Windows & Mac)

## Prerequisites / Pré-requisitos

1. **Node.js** (v18+) — https://nodejs.org
2. **npm** (included with Node.js)

---

## ⚡ Quick Start (Test without building)

```bash
cd desktop/
npm install
npm start
```

This opens VictorCRM as a native desktop window immediately.

---

## 🪟 Build for Windows (.exe installer)

Run on a Windows PC, or use GitHub Actions (see below):

```bash
cd desktop/
npm install
npm run build:win
```

Output: `desktop/dist/VictorCRM Setup 1.0.0.exe`
- Double-click to install on any Windows PC
- Supports Windows 10/11 (x64 and x32)
- Creates Start Menu + Desktop shortcuts automatically

---

## 🍎 Build for Mac (.dmg installer)

Must be run on a Mac:

```bash
cd desktop/
npm install
npm run build:mac
```

Output: `desktop/dist/VictorCRM-1.0.0.dmg`  
- Universal binary (Intel x64 + Apple Silicon M1/M2/M3)
- Drag to Applications folder to install

### ⚠️ Mac Gatekeeper Note
If macOS blocks the app ("unidentified developer"), right-click → Open → Open anyway.
To fully bypass, open Terminal and run:
```bash
xattr -d com.apple.quarantine /Applications/VictorCRM.app
```

---

## 🐧 Build for Linux (.AppImage / .deb)

```bash
cd desktop/
npm install
npm run build:linux
```

Output: `desktop/dist/VictorCRM-1.0.0.AppImage` and `.deb`

---

## 🤖 Build All Platforms via GitHub Actions (FREE)

If you want to build for Windows + Mac + Linux without owning each device:

1. Create a free account at https://github.com
2. Create a new repository
3. Upload this entire `desktop/` folder
4. Create `.github/workflows/build.yml`:

```yaml
name: Build VictorCRM

on:
  push:
    branches: [ main ]

jobs:
  build-windows:
    runs-on: windows-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with: { node-version: '18' }
      - run: npm install
      - run: npm run build:win
      - uses: actions/upload-artifact@v3
        with:
          name: VictorCRM-Windows
          path: dist/*.exe

  build-mac:
    runs-on: macos-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with: { node-version: '18' }
      - run: npm install
      - run: npm run build:mac
      - uses: actions/upload-artifact@v3
        with:
          name: VictorCRM-Mac
          path: dist/*.dmg
```

5. After the workflow runs, download the `.exe` and `.dmg` from the Actions tab.

---

## 📁 Folder Structure

```
desktop/
├── main.js           ← Electron entry point
├── package.json      ← Dependencies & build config
└── app/              ← The VictorCRM web app
    ├── index.html
    ├── bundle.js
    └── ...
```

---

## 🔒 Privacy & Security

All data is stored in your device's local storage (IndexedDB via Electron's Chromium engine).  
**No data is ever sent to any server.** The app works 100% offline.
