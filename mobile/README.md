# AniLibrary Mobile

Mobile client for AniLibrary built with Expo + React Native.

## 1) Requirements

- Node.js installed
- Running AniLibrary backend on your machine/network
- Expo Go app on Android/iOS (or Android emulator)

## 2) Install

```powershell
cd C:\diplom\AniLibrary\mobile
npm.cmd install
```

## 3) Configure API URL

Set backend URL before start:

```powershell
$env:EXPO_PUBLIC_API_URL="http://192.168.0.100:5000"
```

Use the machine IP where `server` is running. Do not use `localhost` from a real phone.

### Common values

- Android emulator: `http://10.0.2.2:5000`
- iOS simulator: `http://localhost:5000`
- Real phone (Expo Go): `http://<your-pc-lan-ip>:5000`

## 4) Run

```powershell
npm.cmd run start
```

Then scan the QR code with Expo Go.

## Implemented screens

- Login
- Register
- Home (anime list + search + add to watched/planned)
- Watchlist (watched + planned + remove)
- Profile (current user + logout)
