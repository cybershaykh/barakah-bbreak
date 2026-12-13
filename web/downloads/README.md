# Direct APK Downloads Folder

Place your standalone release Android APK in this folder named:

```text
BarakahBreak.apk
```

Build it from `app/` with:

```powershell
cd app
npx eas-cli@latest build -p android --profile demo
```

Once `web/downloads/BarakahBreak.apk` is committed and pushed to `main`, Vercel serves it directly from your own domain at `/downloads/BarakahBreak.apk` with `Content-Type: application/vnd.android.package-archive` so clicking Download on Android starts downloading immediately without leaving the page.
