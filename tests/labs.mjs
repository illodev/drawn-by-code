// Run node site/build.mjs first. Set SITE_URL to check the published Pages build.
import {strict as assert} from 'node:assert';
import {chromium} from 'playwright-core';
import {findChrome} from '../engine/browser.mjs';
import {createServer} from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

// Serve only the built site, including byte ranges for native media seeking.
async function serveBuild() {
    const root = path.resolve('_site');
    const mime = {'.html':'text/html','.css':'text/css','.js':'text/javascript','.jpg':'image/jpeg',
        '.webp':'image/webp','.mp4':'video/mp4','.svg':'image/svg+xml','.woff2':'font/woff2'};
    const server = createServer((req,res) => {
        const url = new URL(req.url,'http://127.0.0.1');
        const file = path.resolve(root,'.'+(url.pathname==='/'?'/index.html':url.pathname));
        if (!file.startsWith(root+path.sep) || !fs.statSync(file,{throwIfNoEntry:false})?.isFile()) return res.writeHead(404).end();
        const size = fs.statSync(file).size;
        const range = /^bytes=([0-9]+)-([0-9]*)$/.exec(req.headers.range);
        const start = range ? Number(range[1]) : 0;
        const end = range?.[2] ? Math.min(size-1,Number(range[2])) : size-1;
        if(start>end) return res.writeHead(416).end();
        if(range) res.setHeader('Content-Range',`bytes ${start}-${end}/${size}`);
        res.writeHead(range?206:200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream',
            'Content-Length':end-start+1,'Accept-Ranges':'bytes'});
        const stream = fs.createReadStream(file,{start,end});
        res.on('close',()=>stream.destroy());
        stream.pipe(res);
    });
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
    return server;
}

const host = process.env.SITE_URL ? null : await serveBuild();
const site = process.env.SITE_URL || `http://127.0.0.1:${host.address().port}/`;
const output = process.env.LAB_SCREENSHOTS;
const failures = [];
async function check(fallback) {
    const browser = await chromium.launch({
        executablePath:findChrome(),
        args:fallback ? ['--disable-webgl'] : ['--enable-gpu','--ignore-gpu-blocklist','--use-angle=' + (process.env.MOTION_ANGLE || 'swiftshader'),'--enable-unsafe-swiftshader']
    });
    try {
        const page = await browser.newPage({viewport:{width:1360,height:920}, reducedMotion:'reduce',
            permissions:['clipboard-read','clipboard-write']});
        const resources = [];
        page.on('pageerror', e => {console.error(e.message); failures.push(e.message);});
        page.on('request', req => resources.push(req.url()));
        page.on('response', r => {if (r.status()>=400) failures.push(r.status()+' '+r.url());});
        page.setDefaultTimeout(20000);
        const el = s => page.locator(s);
        const ready = async title => {
            await page.getByRole('heading', {name:title,exact:true}).waitFor();
            await el('.lab-inputs').waitFor();
            await page.waitForTimeout(240);
        };
        const frame = async () => {
            await page.waitForTimeout(180);
            return el('.lab-stage canvas').evaluate(c=>c.toDataURL('image/jpeg',.65));
        };
        const screenshot = async name => {
            if(output) await page.screenshot({path:output+'/'+name+'.jpg',quality:90});
        };
        const fit = async width => {
            await page.setViewportSize({width,height:870});
            assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
        };
        const go = async route => {
            await page.goto(site+route,{waitUntil:'domcontentloaded'});
        };
        await go('');
        await el('#nav [href="#labs"]').click();
        await el('.lab-grid').waitFor();
        assert.equal(await el('.lab-grid .card').count(),2);
        assert(!resources.some(url=>/\/(heart|soma|blood|retina|angio|film)\.js|\.mp4/.test(url)));
        await screenshot('catalogue');
        await el('[data-mode=list]').click();
        await el('.lab-list').waitFor();
        await el('[data-mode=grid]').click();
        await el('.lab-grid a').first().click();
        await ready('The beating heart');
        if(fallback) {
            assert.match(await el('.lab-hint').textContent(),/Six rendered views/);
            await page.getByRole('button',{name:'Section',exact:true}).click();
            await page.waitForFunction(()=>document.querySelector('.lab-poster').src.endsWith('5.webp'));
            await go('#lab/angio/retina');
            await ready('Retinal vessels');
            assert.match(await el('.lab-hint').textContent(),/2D study/);
            const first=await frame();
            await el('#lab-width').fill('140');
            assert(first!==await frame());
            console.log('Passed both non-WebGL paths');
            return;
        }
        await el('#lab-cut').fill('50');
        await el('.lab-more summary').click();
        await el('#lab-rotation').fill('20');
        await el('#lab-bpm').fill('87');
        await el('#lab-share').click();
        const link=await page.evaluate(()=>navigator.clipboard.readText());
        assert(link.startsWith(site+'#lab/soma/heart?') && link.includes('cut=50') && link.includes('rotation=20'));
        await page.reload();
        await ready('The beating heart');
        assert.equal(await el('#lab-bpm').inputValue(),'87');
        assert.equal(await el('#lab-cut').inputValue(),'50');
        await screenshot('section');
        const section=await frame();
        await el('#lab-split').fill('95');
        assert.equal(await el('#lab-cut').inputValue(),'0');
        assert(section!==await frame());
        const rect=await el('.lab-stage canvas').boundingBox();
        await page.mouse.move(rect.x+90,rect.y+100);
        await page.mouse.down();
        await page.mouse.move(rect.x+170,rect.y+140,{steps:5});
        await page.mouse.up();
        assert.notEqual(await el('#lab-rotation').inputValue(),'20');
        await el('#lab-reset').click();
        await el('#lab-play').click();
        const beat=await frame();
        assert(beat!==await frame());
        await el('#lab-play').click();
        await fit(320);
        await fit(390);
        await screenshot('mobile');
        await el('.lab-switch a').click();
        await ready('Inside a vessel');
        await screenshot('flow');
        await el('#lab-time').fill('121');
        const cells=await frame();
        await el('#lab-time').fill('287');
        assert(cells!==await frame());
        console.log('Passed heart, share, drag, motion, and vessel controls');
        await fit(1360);
        await el('.lab-tools a').click();
        await el('.lab-grid a').last().click();
        await ready('Retinal vessels');
        const amber=await frame();
        await el('.presets button').nth(1).click();
        const silver=await frame();
        assert(amber!==silver);
        await el('#lab-width').fill('155');
        assert(silver!==await frame());
        await el('.presets button').last().click();
        await el('#lab-progress').fill('76');
        await screenshot('vessels');
        await el('#lab-share').click();
        assert(page.url().includes('width=155') && page.url().includes('view=network'));
        for (const width of [320,390,767,870,1160]) await fit(width);
        await el('#lab-watch').click();
        await el('#player[open]').waitFor();
        await page.keyboard.press('Escape');
        await el('#player').waitFor({state:'hidden'});
        // The native dialog hides before the close event restores the lab URL.
        await page.waitForURL(/#lab\/angio\/retina\?.*view=network/);
        console.log('Passed retinal exposures, width, progress and film return');
        for (const [id,t,title] of [['soma',14,'The beating heart'],['soma',19,'Inside a vessel'],['angio',9,'Retinal vessels']]) {
            await go('#film/'+id);
            await el('#player[open]').waitFor();
            await page.waitForFunction(()=>document.querySelector('video').readyState>=2);
            await el('video').evaluate((v,t)=>{v.pause(); v.currentTime=t;},t);
            await page.waitForFunction(t=>document.querySelector('#film-lab').href.endsWith('?at='+t),t);
            await el('#film-lab').click();
            await ready(title);
            assert(page.url().endsWith('?at='+t));
            await screenshot('from-'+t);
            console.log('From film',id,t,page.url());
        }
        await el('#nav a[href="#styles"]').click();
        await el('#showcase').waitFor();
        assert.equal(await el('.lab-stage').count(),0);
        for (const id of ['soma','angio']) {
            await go('#style/'+id);
            await el('#live-stage.on iframe').waitFor();
            await el('#style-lab').click();
            await el('.lab-inputs').waitFor();
            assert(page.url().includes('#lab/'+id+'/'));
            assert.equal(await el('#live-stage iframe').count(),0);
        }
        await page.goBack();
        await el('#live[open]').waitFor();
        console.log('Passed style links and history');
    } finally { await browser.close(); }
}
try {
    await check(false);
    await check(true);
} finally {
    host?.close();
    if (failures.length) console.error(failures);
}
assert.deepEqual(failures, []);
