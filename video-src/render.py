# Rendu image par image de la page d'animation (Playwright + ffmpeg).
#   render.py stills <atelier> [scène@t ...]   images clés (par défaut : une par scène, au moment le plus chargé) + planche
#   render.py full <atelier> [scènes...]       une vidéo .mp4 par scène
# Variables : FT_WORK (dossier de travail), DURS (durées JSON), TIMING (repères JSON), PFX (préfixe des fichiers)
import asyncio, sys, subprocess, os, json
from playwright.async_api import async_playwright
FPS = 30; WORK = os.environ.get('FT_WORK', os.getcwd())
async def main():
    mode, name = sys.argv[1], sys.argv[2]; rest = sys.argv[3:]
    pfx = os.environ.get('PFX', f'{name}-')
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width': 1920, 'height': 1080})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        if os.environ.get('DURS'):
            await pg.add_init_script(f"window.DURS={os.environ['DURS']}; window.TIMING={os.environ.get('TIMING', '{}')};")
        await pg.goto(f'file://{WORK}/workshop.html?w={name}'); await pg.evaluate('window.ready'); await pg.wait_for_timeout(300)
        durs = await pg.evaluate('window.SCENES')
        if mode == 'stills':
            specs = rest or [f'{i}@{min(d - .6, 5.0)}' for i, d in enumerate(durs)]
            shots = []
            for spec in specs:
                i, t = spec.split('@'); await pg.evaluate(f'renderAt({i},{t})'); await pg.wait_for_timeout(50)
                f = f'{WORK}/{pfx}still-{i}-{t}.png'; await pg.screenshot(path=f); shots.append(f)
            from PIL import Image
            sheet = Image.new('RGB', (1280, 360 * ((len(shots) + 1) // 2)), 'white')
            for k, f in enumerate(shots): sheet.paste(Image.open(f).resize((640, 360)), ((k % 2) * 640, (k // 2) * 360))
            sheet.save(f'{WORK}/{pfx}planche.png'); print('planche :', f'{WORK}/{pfx}planche.png')
        else:
            only = [int(x) for x in rest] or range(len(durs))
            for i in only:
                n = round(durs[i] * FPS); tmp = f'{WORK}/{pfx}{i}.tmp.mp4'
                ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', str(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', str(FPS), tmp], stdin=subprocess.PIPE)
                for f in range(n):
                    await pg.evaluate(f'renderAt({i},{f / FPS})')
                    ff.stdin.write(await pg.screenshot(type='jpeg', quality=92))
                ff.stdin.close(); ff.wait()
                if ff.returncode == 0: os.replace(tmp, f'{WORK}/{pfx}{i}.mp4')
                print('scène', i, n, 'images', 'ok' if ff.returncode == 0 else 'ÉCHEC', flush=True)
        if errs: print('ERREURS DE PAGE :', errs)
        await b.close()
asyncio.run(main())
