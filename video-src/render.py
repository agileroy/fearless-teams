import asyncio, sys, subprocess, os
from playwright.async_api import async_playwright
FPS=30
async def main():
    mode=sys.argv[1]
    async with async_playwright() as p:
        b=await p.chromium.launch()
        pg=await b.new_page(viewport={'width':1920,'height':1080})
        errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        PAGE=os.environ.get('PAGE','index.html'); PFX=os.environ.get('PFX','scene'); DURS=os.environ.get('DURS')
        if DURS: await pg.add_init_script(f'window.DURS={DURS}; window.END_AT={os.environ.get("END_AT","3.9")};')
        await pg.goto(f'file:///home/claude/work/video/{PAGE}'); await pg.evaluate('window.ready'); await pg.wait_for_timeout(300)
        durs=await pg.evaluate('window.SCENES')
        if mode=='stills':
            for spec in sys.argv[2:]:
                i,t=spec.split('@'); await pg.evaluate(f'renderAt({i},{t})'); await pg.wait_for_timeout(60)
                await pg.screenshot(path=f'{PFX}-still-{i}-{t}.png')
        else:
            only=[int(x) for x in sys.argv[2:]] or range(len(durs))
            for i in only:
                n=round(durs[i]*FPS); tmp=f'{PFX}{i}.tmp.mp4'
                ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate',str(FPS),'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','-r',str(FPS),tmp],stdin=subprocess.PIPE)
                for f in range(n):
                    await pg.evaluate(f'renderAt({i},{f/FPS})')
                    ff.stdin.write(await pg.screenshot(type='jpeg',quality=92))
                ff.stdin.close(); ff.wait()
                if ff.returncode==0: os.replace(tmp,f'{PFX}{i}.mp4')
                print('scene',i,n,'frames',ff.returncode,flush=True)
        print(errs); await b.close()
asyncio.run(main())
