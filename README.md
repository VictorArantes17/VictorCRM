# 🚀 VictorCRM — Full Package

> **Free, private, bilingual CRM — Salesforce & Pipedrive competitor**  
> **CRM completo, gratuito, privado e bilingue — PT/EN**

---

## 📦 Package Contents / Conteúdo do Pacote

```
VictorCRM-Package/
├── 📁 desktop/          → Windows .exe + Mac .dmg (via Electron)
├── 📁 android/          → Android .apk (via Capacitor)
├── 📁 web-pwa/          → iOS + Browser install (PWA)
└── 📄 README.md         → This file
```

---

## 🖥️ Windows & Mac — Desktop App

| Step | Command |
|------|---------|
| 1. Install Node.js | https://nodejs.org (v18+) |
| 2. Open terminal in `desktop/` | `cd desktop` |
| 3. Install | `npm install` |
| 4. Run now | `npm start` |
| 5a. Build Windows .exe | `npm run build:win` |
| 5b. Build Mac .dmg | `npm run build:mac` |

📄 Full instructions: `desktop/BUILD_INSTRUCTIONS.md`

---

## 📱 Android — APK

| Step | Action |
|------|--------|
| 1. Install Android Studio | https://developer.android.com/studio |
| 2. Copy `web-pwa/*` → `android/www/` | See instructions |
| 3. Run `npm install` in `android/` | |
| 4. Run `npx cap add android` | |
| 5. Run `npx cap sync` | |
| 6. Open Android Studio, Build APK | |

📄 Full instructions: `android/BUILD_INSTRUCTIONS.md`

---

## 🍎 iOS — PWA (Add to Home Screen)

No App Store needed! Works like a native app:

1. Host the `web-pwa/` folder on any free server (Netlify, GitHub Pages, etc.)
2. Open the URL in **Safari** on iPhone
3. Tap **Share** → **"Add to Home Screen"**
4. Done! Native-like app icon on your home screen ✅

📄 Full instructions: `web-pwa/IOS_INSTALL_INSTRUCTIONS.md`

---

## ✅ Feature List / Funcionalidades

| Feature | ✓ |
|---------|---|
| Dashboard with KPIs | ✅ |
| Kanban Pipeline (drag & drop) | ✅ |
| Contacts & Companies (CRUD) | ✅ |
| Activities (calls, meetings, tasks) | ✅ |
| Automations (IF/THEN rules) | ✅ |
| Reports & Charts | ✅ |
| Team Management & Roles | ✅ |
| Multi-tenant (multiple orgs) | ✅ |
| CSV Import | ✅ |
| 8 Themes | ✅ |
| Dark Mode | ✅ |
| Bilingual PT/EN | ✅ |
| 100% offline | ✅ |
| Zero data sent to servers | ✅ |
| Free forever | ✅ |

---

## 🔒 Privacy / Privacidade

All data is stored **locally on your device** using IndexedDB.  
No accounts, no servers, no cloud, no tracking.  
Todos os dados ficam **localmente no seu dispositivo**.  
Sem contas, sem servidores, sem nuvem, sem rastreamento.

---

## 📄 License / Licença

MIT License — Free to use, modify and distribute.  
Licença MIT — Livre para usar, modificar e distribuir.

---

*VictorCRM © 2024 — Built with ❤️*
