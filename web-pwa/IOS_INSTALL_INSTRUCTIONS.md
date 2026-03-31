# 🍎 VictorCRM — iOS Installation Guide (PWA)

## How to install VictorCRM on iPhone / iPad
## Como instalar o VictorCRM no iPhone / iPad

---

## Option 1: From a local server (Recommended)
## Opção 1: A partir de servidor local (Recomendado)

### On your Mac:
1. Open Terminal
2. Navigate to the `web-pwa/` folder:
   ```bash
   cd /path/to/VictorCRM-Package/web-pwa
   ```
3. Start a local web server:
   ```bash
   python3 -m http.server 8080
   ```
4. Find your Mac's local IP address:
   ```bash
   ipconfig getifaddr en0
   ```
   (e.g., `192.168.1.100`)
5. On your iPhone/iPad, open **Safari** and go to:
   `http://192.168.1.100:8080`
6. Tap the **Share button** (square with arrow up) →  
   **"Add to Home Screen"** → **"Add"**
7. VictorCRM app icon appears on your home screen! 🎉

---

## Option 2: Host on any free web hosting
## Opção 2: Hospedar em alojamento gratuito

Upload the `web-pwa/` folder to any free host:

### Netlify Drop (Easiest — no account needed):
1. Go to https://app.netlify.com/drop
2. Drag and drop the entire `web-pwa/` folder
3. You get a free URL like `https://amazing-app-123.netlify.app`
4. Open that URL in Safari on iPhone → Share → Add to Home Screen

### GitHub Pages (Free):
1. Create a GitHub repository
2. Upload `web-pwa/` files to the `gh-pages` branch
3. Enable GitHub Pages in Settings
4. Access via `https://yourusername.github.io/victorcrm`

### Vercel (Free):
1. Go to https://vercel.com
2. Create account and import the files
3. Get a free URL, open in iPhone Safari, Add to Home Screen

---

## What you get / O que obtém

✅ Looks and feels like a native iOS app  
✅ Full screen, no browser chrome  
✅ Works completely offline after first load  
✅ All data stays on your device  
✅ Automatic updates when you open  
✅ No App Store needed  
✅ 100% free  

---

## Why not a real .ipa file?

Apple requires a $99/year Developer account + Xcode on Mac to distribute iOS apps.  
The PWA approach gives you 99% of the same experience for free.  

Por quê não um ficheiro .ipa real?  
A Apple exige uma conta de Developer de $99/ano + Xcode no Mac para distribuir apps iOS.  
A abordagem PWA oferece 99% da mesma experiência gratuitamente.
