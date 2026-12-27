# SAFETY KIT - simple setup instructions

This folder is on D: so it stays safe if something on C: goes wrong.

## Nothing broken?

Do nothing. Close this file.

## OpenCode feels wrong after an update

1. Open File Explorer and go to `C:\Users\sarth\Downloads\v\v`
2. Double-click `Setup.bat`
3. Press **5** (status).
   - If it says clean, you are fine. Close it.
   - If it says missing or drift, press **v**, then **a**, then **3**.

## Computer is fresh, or everything on C: is gone

1. In THIS folder, double-click `V-Setup.bat`
2. Wait until you see `V SETUP COMPLETE`
3. Open a brand new OpenCode session
4. Right-click `Install-Watch.bat` in THIS folder and choose **Run as administrator**. Approve the Windows pop-up. Do this once only.
5. Open OpenCode and send V the one message written in `V-AUTOMATION-REARM.txt`

## Before any update (10 seconds)

Go to `C:\Users\sarth\Downloads\v\v`, open `Setup.bat`, press **v**, then **s**. This saves a fresh separate copy.

## Never delete these two folders

- `C:\Users\sarth\forge-vault`
- `C:\Users\sarth\Downloads\v\v`

## What is in this folder

- `V-Setup.bat` - one-click full restore
- `RECOVERY.md` - longer step-by-step guide
- `V-AUTOMATION-REARM.txt` - message to send V after a fresh setup
- `Install-Watch.bat` - one-time admin step for automatic repair
- `tools\vault.ps1` - the vault command tool
- `tools\register-watch.ps1` - the watch task installer
- `VAULT-README.md` - the longer vault guide

## API keys

V stores keys in slots and never prints them. Give V the real key and tell V where it must land. Do not paste real keys into shared places.

## Golden rule

If you are not sure: run `V-Setup.bat` from this folder, then open a new OpenCode session. That fixes most things.
