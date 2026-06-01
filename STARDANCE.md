# Submit to Hack Club Stardance

## 1. Fix Hackatime (Cursor on Windows)

Common issues:

| Problem | Fix |
|--------|-----|
| No hours showing | Install **WakaTime** extension in Cursor (not unofficial "Hackatime" extensions) |
| Hours never appear | Run setup: https://hackatime.hackclub.com/my/wakatime_setup while logged in |
| Project shows "Unknown" | This repo includes `.wakatime-project` and should be opened as a **git** folder |
| Hours excluded | Your `~/.wakatime.cfg` has `exclude_unknown_project = true` — only named projects count |
| Still stuck | Set `debug = true` in `~/.wakatime.cfg`, reload Cursor, check Output → WakaTime |

After fixing: edit a file in this project for 2+ minutes, then check https://hackatime.hackclub.com/

## 2. Push to GitHub

```powershell
cd path\to\moon-south-pole
git init
git add .
git commit -m "Moon south pole 3D explorer for Stardance"
gh repo create moon-south-pole --public --source=. --push
```

Or create a repo on github.com and:

```powershell
git remote add origin https://github.com/YOUR_USER/moon-south-pole.git
git push -u origin main
```

## 3. Enable GitHub Pages

1. Repo → **Settings** → **Pages**
2. **Build and deployment** → Source: **GitHub Actions**
3. Push to `main` — workflow deploys `dist/` automatically
4. Live URL: `https://YOUR_USER.github.io/moon-south-pole/`

## 4. Publish on Stardance

1. Sign up: https://stardance.hackclub.com/ → **Start**
2. Connect Hackatime when prompted (same Hack Club / Slack account)
3. **Publish** your project with:
   - GitHub repo URL
   - Live demo URL (GitHub Pages)
   - Short description (NASA Artemis south pole 3D map, LRO/GRAIL layers)
   - Screenshot of the 3D view

## 5. Stardust

- Hours on Hackatime → stardust when you publish
- Peer ratings after publish → more stardust
- Spend in the Stardance shop

Help: Hack Club Slack `#hackatime-help` or stardance@hackclub.com
