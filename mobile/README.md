# DineLoop Mobile Applications (Android & iOS)

## Locations
- **Android (Jetpack Compose / Material 3)**: `mobile/android/`
- **iOS (SwiftUI)**: `mobile/ios/`

## Android Build & Run
Requirements: JDK 17+, Android SDK (`compileSdk = 36`, already configured on this machine).

```bash
cd mobile/android
./gradlew testDebugUnitTest assembleDebug
```

Debug APK output:
`mobile/android/app/build/outputs/apk/debug/app-debug.apk`

To install & launch on an Android emulator or device:
```bash
android run --project_dir=mobile/android
```

## iOS Build & Run
Requirements: Xcode 16+ on macOS (note: full Xcode.app is needed to compile and launch on the iOS Simulator).

Generate the `.xcodeproj` with XcodeGen (or drag `mobile/ios/DineLoop` into a new Xcode App target):
```bash
cd mobile/ios
xcodegen generate
open DineLoop.xcodeproj
```
