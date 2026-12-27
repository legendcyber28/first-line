# First Line

Citrix and Windows/AD error lookup, in the order a first-line engineer runs the checks.

**Live:** https://firstline-three.vercel.app/

![First Line](screenshot.png)

## What it does

- 40 error codes across Citrix Workspace and Windows/Active Directory
- Each entry is a short cause plus the checks in the order they should be run
- Search by code or by pasting the whole error message
- Filter by Citrix or Windows/AD
- One page per error, so the fixes are linkable and indexable

## Run

Open `index.html` in a browser. Nothing to install. It is a static site, one folder, no build.

## Deploy

It is a static folder, so any static host works. On Vercel:

```
vercel --prod
```

## Data

- Static HTML plus one CSS and one JS file. Error pages live under `e/`.

## Keys

- No keys, no accounts.

## License

No license file is included yet. Ask the owner before you redistribute it.
