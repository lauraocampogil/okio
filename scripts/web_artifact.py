"""Turn `expo export --platform web` output (dist/) into a folder that works when served under any sub-path.

- renames _expo/ to app/ (names starting with _ are reserved by the artifact host)
- makes chunk and asset URLs relative to wherever index.html is served, computed once at start-up
- keeps only the font weights the app loads
Usage: python3 scripts/web_artifact.py dist out
"""
import os, re, shutil, sys

src, out = sys.argv[1], sys.argv[2]
shutil.rmtree(out, ignore_errors=True)
shutil.copytree(src, out)
if os.path.isdir(f"{out}/_expo"):
    os.rename(f"{out}/_expo", f"{out}/app")

BASE = '(window.__OKIO_BASE||"")+'
for root, _, files in os.walk(f"{out}/app"):
    for f in files:
        if f.endswith(".js"):
            p = os.path.join(root, f)
            s = open(p, encoding="utf-8").read()
            s = s.replace('"/_expo/static/', BASE + '"/app/static/')
            s = re.sub(r'(?<=[:=,(])"/assets/', BASE + '"/assets/', s)
            open(p, "w", encoding="utf-8").write(s)

p = f"{out}/index.html"
s = open(p, encoding="utf-8").read()
# remember where the files live; once every script tag has been read, show the router a clean "/" so it opens on the route map
boot = '<script>window.__OKIO_BASE=location.pathname.replace(/\\/[^\\/]*$/,"");</script>'
s = s.replace("<head>", "<head>\n    " + boot, 1)
s = s.replace("</body>", '<script>try{history.replaceState(null,"","/")}catch(e){}</script>\n</body>', 1)
s = s.replace('src="/_expo/', 'src="./app/').replace('href="/favicon', 'href="./favicon')
if "claude:search" not in s:
    s = s.replace("</title>", '</title><meta name="claude:search" content="Okio, a playful social-skills learning app prototype. A savanna world map with lessons, a pangolin mascot and sarcastic copy. Tap a lesson to open its card with a real-life mission. Mobile app preview in the style of a gamified course.">', 1)
open(p, "w", encoding="utf-8").write(s)

# drop font weights the app never loads
used = {"Gabarito_700Bold", "Gabarito_800ExtraBold", "Inter_500Medium", "Inter_600SemiBold", "GochiHand_400Regular"}
for root, _, files in os.walk(f"{out}/assets"):
    for f in files:
        if f.endswith(".ttf") and f.split(".")[0] not in used:
            os.remove(os.path.join(root, f))
for root, _, files in os.walk(f"{out}/assets/node_modules/expo-router"):
    pass
print("ok")
