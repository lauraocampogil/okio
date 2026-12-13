import sys,asyncio
from playwright.async_api import async_playwright
times=[float(x) for x in sys.argv[1].split(',')] if len(sys.argv)>1 else None
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1080,'height':1920})
        await pg.goto('file://' + __import__('os').path.abspath('video.html')); await pg.wait_for_timeout(800)
        await pg.evaluate('document.fonts.ready')
        # preload every image
        await pg.evaluate("""Promise.all([...['bored','happy','sad','sarcastic','wow','scared'].flatMap(f=>[`parts/${f}-base.png`,`parts/${f}-mouth.png`].concat(f!=='happy'?[`parts/${f}-blink.png`]:[])),'parts/talk0.png','parts/talk1.png','parts/talk2.png','parts/talk3.png'].map(s=>new Promise(r=>{const i=new Image();i.onload=r;i.onerror=r;i.src=s})))""")
        if times:
            for t in times:
                await pg.evaluate(f'render({t})'); await pg.wait_for_timeout(120)
                await pg.screenshot(path=f'/tmp/v_{t}.jpg',type='jpeg',quality=85)
        else:
            import os; os.makedirs('frames',exist_ok=True)
            N=int(25*30)
            for i in range(N):
                await pg.evaluate(f'render({i/30})'); await pg.wait_for_timeout(15)
                await pg.screenshot(path=f'frames/{i:05d}.jpg',type='jpeg',quality=92)
        await b.close()
asyncio.run(main())
