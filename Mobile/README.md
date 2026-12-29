# MyGenie mobile

The iOS and Android app (Expo SDK 58, Expo Router). It uses the API of the Next.js app in the parent folder.

## Run it

1. In the repository root, start the server: `npm run dev`.
   The app and the website both use this server, so they share the same data.
2. In this folder: `npm install`, then `npm start`.
3. Scan the QR code with Expo Go (the phone must be on the same Wi-Fi as the computer), or press `a` for an Android emulator.

The app looks for the server on port 4000 of the computer running Expo. To point it elsewhere,
copy `.env.example` to `.env.local` and set `EXPO_PUBLIC_API_URL`, then restart Expo.

If the phone cannot connect on Windows, allow Node.js through the firewall on private networks.

## Before releasing

- Set `EXPO_PUBLIC_API_URL` to an HTTPS address. Release builds do not allow plain HTTP.
- Change the bundle identifier and package name in `app.json` to ones you own.
- Replace the placeholder icons in `assets/`.

## Notes

- Sign-in uses a bearer token kept in the device's secure storage.
- `src/types.ts` is a copy of `../src/types/index.ts`; keep them in step.
