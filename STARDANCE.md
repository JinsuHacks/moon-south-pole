# Submit to Hack Club Stardance

## 1. Hackatime (already configured)

Your machine is set up with:

- `~/.wakatime.cfg` → Hackatime API, `exclude_unknown_project = false`
- `[projectmap]` → maps this folder to **moon-south-pole**
- WakaTime extension in Cursor + `wakatime.apiUrl` in Cursor settings
- `.wakatime-project` in this repo

**Reload Cursor** (`Ctrl+Shift+P` → “Developer: Reload Window”), then edit files here for 2+ minutes.

Check: https://hackatime.hackclub.com/ — project should be **moon-south-pole**.

Optional: open `moon-south-pole.code-workspace` in the parent folder for a clean workspace root.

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
