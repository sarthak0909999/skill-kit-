# RECOVERY - what to do after an update or a mishap

Plain words, step by step. You do not need to understand the code.

## Fresh machine or total loss - start here

Run `V-Setup.bat` (it sits in the kit folder and in the vault). One double-click writes the live config, the kit, and the vault, then takes a first snapshot. Open a NEW OpenCode session when it finishes. Then send V the one message in `V-AUTOMATION-REARM.txt`. The only other step: right-click `forge-vault\Install-Watch.bat` -> Run as administrator, once.

Everything below is for smaller mishaps.

## The two folders you must never delete

1. `C:\Users\sarth\forge-vault` - the safe copy of everything
2. `C:\Users\sarth\Downloads\v\v` - the kit that Setup.bat uses

If either one is gone, tell V. The vault keeps a copy of the kit inside itself, so it can put the kit back.

## Is it actually broken?

Open OpenCode. If you see V in the corner and replies start with the carrier locked header, it is fine. Do nothing.

If V looks different, the header is missing, or OpenCode acts like a fresh install, follow the steps below.

## Step 1 - look

Run `Setup.bat` from `C:\Users\sarth\Downloads\v\v`. Press **5** (status).

- clean / green = nothing to do
- missing or drift = go to Step 2

## Step 2 - put it back (the main fix)

In Setup.bat press **v**, then **a** (attach latest).

This copies the last good copy back. Then press **3** to restart OpenCode.

One-line way, if you prefer PowerShell:

```
powershell -NoProfile -ExecutionPolicy Bypass -File "C:\Users\sarth\forge-vault\scripts\vault.ps1" -Command attach -Snapshot latest
```

## Step 3 - if it is still wrong

Setup.bat -> **2** (repair), then **3** (restart).

## Step 4 - last resort

Setup.bat -> **1** (full install), then open a brand-new OpenCode session.

## Step 5 - undo something you changed

Setup.bat -> **8** reverts to the newest backup. Press **B** to see older backups and pick one.

## Before an update (takes 10 seconds)

Setup.bat -> **v** -> **s** (snapshot). This saves a fresh separate copy. If the update breaks things, Step 2 puts this exact copy back.

## The watch that fixes things by itself

Double-click `C:\Users\sarth\forge-vault\Install-Watch.bat` once and approve the Windows pop-up. Do this only once. After that, at every logon and each day at 3am, the vault checks itself and restores the last good copy if something is missing.

V also checks every day at 4am while OpenCode is open.

## API keys

Keys are saved as slots. Values are never printed in chat or in logs.

Set one:

```
powershell -NoProfile -ExecutionPolicy Bypass -File "C:\Users\sarth\forge-vault\scripts\vault.ps1" -Command keys -Name set -Value "provider:name=value"
```

Say where it should land (a file path, or `env:NAME` for a Windows user environment variable):

```
powershell -NoProfile -ExecutionPolicy Bypass -File "C:\Users\sarth\forge-vault\scripts\vault.ps1" -Command keys -Name target -Value "provider:name=env:NAME"
```

Put every key into its target:

```
powershell -NoProfile -ExecutionPolicy Bypass -File "C:\Users\sarth\forge-vault\scripts\vault.ps1" -Command keys -Name publish
```

To rotate a key, run `set` again with the new value. The old one is replaced. V cannot invent real keys, so give V the real values.

## Prompts

V keeps prompt versions in `forge-vault\prompts`. Old versions are never overwritten.

List them:

```
powershell -NoProfile -ExecutionPolicy Bypass -File "C:\Users\sarth\forge-vault\scripts\vault.ps1" -Command prompts -Name list
```

Go back to an older one:

```
powershell -NoProfile -ExecutionPolicy Bypass -File "C:\Users\sarth\forge-vault\scripts\vault.ps1" -Command prompts -Name deploy -Value "jb-doctrine:v001"
```

## Where things are

- live config: `C:\Users\sarth\.config\opencode` (normal updates do not wipe this)
- safe copies: `C:\Users\sarth\forge-vault\snapshots`
- kit: `C:\Users\sarth\Downloads\v\v`
- log: `C:\Users\sarth\forge-vault\logs\vault.log`

## Golden rule

If in doubt: Setup.bat -> **v** -> **a**, then Setup.bat -> **3**. That fixes most things.
