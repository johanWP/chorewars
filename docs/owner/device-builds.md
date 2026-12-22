# Put the app on your devices (owner steps)

Linear ticket: JOH-161. These are **development builds**: the app gets its code from your Mac, so
the dev server must be running and the phone must be on the **same Wi-Fi** as the Mac.

Run every command in Terminal, from the project folder:

```sh
cd ~/Projects/personal/chorewars
npm install
```

## One-time Mac setup

1. Point the command-line tools at Xcode (asks for your Mac password):

   ```sh
   sudo xcode-select -s /Applications/Xcode.app
   ```

## A. iPhone with your free Apple ID

No paid Apple account is needed.

1. Open Xcode, then **Settings > Accounts**, click **+** and sign in with your Apple ID. It appears
   as **(Personal Team)**.
2. Connect the iPhone with a cable, unlock it and tap **Trust**.
3. On the iPhone, open **Settings > Privacy & Security > Developer Mode**, turn it on and restart.
4. In Terminal, run the command below and choose your iPhone from the list:

   ```sh
   npm run ios:device
   ```

5. The first time, the iPhone may refuse to open the app. Go to **Settings > General > VPN & Device
   Management**, tap your Apple ID and tap **Trust**. Then open the app.
6. Allow **local network** access if the iPhone asks.

**Every 7 days** the app stops opening. Connect the iPhone and run `npm run ios:device` again
(S0-FR-052). You do not need to delete the app first.

## B. Android phone

1. In Terminal, start the cloud build (it takes roughly 10 to 30 minutes, depending on the free
   plan's queue):

   ```sh
   npm run android:build
   ```

   If it asks to create an Android keystore, answer **yes**. Expo stores it for you.
2. When it finishes, scan the QR code with the phone and install the file. If Android blocks it,
   allow installing from your browser when it asks.
3. On the Mac, run `npm start`.
4. Open ChoreWars on the phone and choose your Mac's dev server from the list. If it is not listed,
   scan the QR code shown by `npm start`.

You only need a new Android build when native parts of the app change.

## C. iOS Simulator

```sh
npm run ios
```

## D. Check on each phone

1. The app opens and shows the greeting in your phone's language.
2. Tap **Español**, then **English**: the text changes at once.
3. Tap **Español**, close the app completely and open it again: it is still in Spanish.

## E. End-to-end test (Maestro)

One-time setup:

```sh
brew install openjdk@17
brew tap mobile-dev-inc/tap
brew trust --formula mobile-dev-inc/tap/maestro
brew install mobile-dev-inc/tap/maestro
echo 'export JAVA_HOME=/opt/homebrew/opt/openjdk@17' >> ~/.zshrc
```

Then open a new Terminal window. Do **not** run `brew install maestro`: that is a different app.

To run the test, start the Simulator app with `npm run ios`, leave it running, and in a second
window run:

```sh
npm run e2e
```

## Troubleshooting

- **"No signing certificate" or "requires a development team":** open `ios/ChoreWars.xcworkspace`
  in Xcode, select the **ChoreWars** target, **Signing & Capabilities**, keep **Automatically manage
  signing** on and choose your Personal Team. Then run the command again.
- **The bundle identifier is not available:** tell the agent; the identifier has to change.
- **The app cannot reach the dev server:** check both devices are on the same Wi-Fi and that no VPN
  is on, then close the app and run `npm start` again.
- **The iPhone is listed as offline:** reconnect the cable, unlock the phone and open Xcode once.
