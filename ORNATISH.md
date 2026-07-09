# BOT·POS Printer APK — O'rnatish

## Arxitektura
```
Expo SDK 51 + TypeScript + Expo Router + Zustand
react-native-ble-plx  → Bluetooth ESC/POS
socket.io-client      → Real-time sotuv
AsyncStorage          → Sozlamalar saqlash
expo-haptics          → Tebranish
```

## 1. Kerakli dasturlar (bir marta)

```bash
# Node.js (nodejs.org dan LTS)
node -v   # 18+ bo'lishi kerak

# Expo CLI
npm install -g expo-cli eas-cli

# EAS hisobga kirish (expo.dev da bepul hisob oching)
eas login
```

## 2. Loyihani sozlash

```bash
# Paketlarni o'rnatish
npm install

# expo.dev da yangi loyiha yarating
# app.json ichidagi "YOUR_EAS_PROJECT_ID" ni o'zgartiring
```

## 3. APK build qilish (EAS Cloud — eng oson)

```bash
# Preview APK (o'rnatish uchun)
eas build --platform android --profile preview

# 5-10 daqiqa kutasiz
# Tayyor bo'lgach APK havolasi keladi
# Yuklab telefonga o'rnating
```

## 4. APK ichida ishlash

```
1. APK o'rnating
2. Pincode kiriting (botdagi parol)
3. Bluetooth printer yoqing → Skanerlash → Ulash
4. Test cheki bosing
5. Tayyor — sotuv kelishi bilanoq chek chiqadi!
```

## Fayl tuzilmasi

```
app/
  _layout.tsx        ← Root (settings loader)
  index.tsx          ← Smart redirect (pin → printer → home)
  printer.tsx        ← Printer ulash
  (tabs)/
    _layout.tsx      ← Bottom nav (3 tab)
    index.tsx        ← 🏠 Bosh sahifa
    logs.tsx         ← 📋 Tarix
    settings.tsx     ← ⚙️ Sozlamalar

src/
  types/index.ts     ← TypeScript types
  store/index.ts     ← Zustand (settings + app state)
  services/
    printer.ts       ← ESC/POS BLE printer
    socket.ts        ← Socket.IO client
  screens/           ← Barcha ekranlar
  components/
    theme.ts         ← Ranglar, radius
    ui.tsx           ← Card, Btn, Toggle, Pill...
```

## Muammolar

**"eas: command not found"**
```bash
npm install -g eas-cli
```

**Bluetooth ishlamaydi (Android 12+)**
- Telefon → Sozlamalar → Ilova → BOT·POS Printer
- Ruxsatlar → Bluetooth → Ruxsat bering
- Joylashuv → Ruxsat bering (Android Bluetooth uchun talab qiladi)

**Printer topilmaydi**
- Printer yoqilganini tekshiring
- Telefon Bluetooth yoqilganini tekshiring
- Printer boshqa qurilmaga ulanmagan bo'lsin
