import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { writeFile, mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
const base = process.env.MERIDIAN_URL ?? 'http://127.0.0.1:5174';
const output = new URL('../docs/verification/', import.meta.url);
await mkdir(output,{recursive:true});
const axePath=fileURLToPath(new URL('../node_modules/axe-core/axe.min.js',import.meta.url));
const browser = await chromium.launch({headless:true});
const context = await browser.newContext({reducedMotion:'reduce'});
const page = await context.newPage();
const errors=[];page.on('pageerror',error=>errors.push(error.message));
const results=[];
async function check(name,run){await run();results.push({name,result:'passed'});console.log(`PASS ${name}`);}
try {
  await page.goto(base);
  await page.evaluate(()=>localStorage.clear());
  await page.reload();
  await check('desktop baseline and chart alternative',async()=>{
    await page.getByRole('heading',{name:'Business overview'}).waitFor();
    assert.equal(await page.locator('.metric-value').first().textContent(),'$85,600.00');
    await page.getByText('View exact chart data').click();
    assert(await page.getByRole('region',{name:'Exact chart data',exact:true}).isVisible());
  });
  for(const theme of ['light','dark']){
    await page.evaluate(theme=>localStorage.setItem('meridian-dashboard:theme',theme),theme);
    for(const width of [320,375,768,1024,1440]){
      await page.setViewportSize({width,height:1000});await page.goto(base);
      await page.getByRole('heading',{name:'Business overview'}).waitFor();
      await check(`${theme} ${width}px reflow`,async()=>{
        assert.equal(await page.locator('.meridian-app').getAttribute('data-theme'),theme);
        assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`page overflow at ${width}`);
        assert(await page.getByRole('link',{name:'New invoice',exact:true}).isVisible());
        assert(await page.getByRole('region',{name:/Invoice register, scroll/}).isVisible());
        for(const locator of [page.locator('.sidebar nav'),page.locator('.page-header'),page.locator('.metric').first()]){
          const box=await locator.boundingBox();assert(box&&box.x>=0&&box.x+box.width<=width+1);
        }
      });
      await page.screenshot({path:fileURLToPath(new URL(`meridian-${theme}-${width}.png`,output)),fullPage:true});
      await page.addScriptTag({path:axePath});
      await check(`${theme} ${width}px axe accessibility`,async()=>{
        const violations=await page.evaluate(async()=> (await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','best-practice']}})).violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)})));
        assert.deepEqual(violations,[]);
      });
      for(const route of ['/invoices/new','/invoices/INV-806','/clients','/demo-settings']) {
        await page.goto(base+route);await page.locator('#page-title').waitFor();
        await check(`${theme} ${width}px ${route} reflow`,async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)));
      }

    }
  }
  await page.setViewportSize({width:1440,height:1000});
  await check('keyboard skip link and focus indicator',async()=>{
    await page.goto(base);await page.getByRole('heading',{name:'Business overview'}).waitFor();await page.evaluate(()=>{document.activeElement?.blur();document.body.tabIndex=-1;document.body.focus();});await page.keyboard.press('Tab');
    assert.equal(await page.locator(':focus').textContent(),'Skip to content');
    assert.equal(await page.locator(':focus').evaluate(el=>getComputedStyle(el).outlineStyle),'solid');
    await page.keyboard.press('Enter');assert.equal(await page.locator(':focus').getAttribute('id'),'main');
  });
  await check('create, persist, edit, issue and reconcile metrics',async()=>{
    await page.getByRole('link',{name:'New invoice',exact:true}).click();
    await page.getByRole('button',{name:'Save invoice'}).click();
    assert.equal(await page.locator(':focus').getAttribute('id'),'field-amount');
    await page.getByLabel('Amount AUD',{exact:true}).fill('123.45');
    await page.getByRole('button',{name:'Save invoice'}).click();
    await page.getByRole('button',{name:'Issue invoice',exact:true}).waitFor();
    const url=page.url();await page.reload();await page.getByRole('button',{name:'Issue invoice',exact:true}).waitFor();
    await page.getByRole('link',{name:'Edit invoice',exact:true}).click();
    await page.getByLabel('Amount AUD',{exact:true}).fill('150.25');
    await page.getByRole('button',{name:'Save invoice'}).click();
    await page.getByRole('button',{name:'Issue invoice',exact:true}).click();
    const dialog=page.getByRole('dialog');await dialog.getByRole('button',{name:'Confirm issue'}).click();
    assert.equal(await page.getByRole('button',{name:'Delete draft'}).count(),0);
    await page.getByRole('link',{name:'Overview',exact:true}).click();
    await page.getByRole('heading',{name:'Business overview'}).waitFor();
    assert.equal(await page.locator('.metric-value').first().textContent(),'$85,750.25');
    await page.getByText('View exact chart data').click();
    assert((await page.getByRole('region',{name:'Exact chart data',exact:true}).textContent()).includes('$15,650.25'));
    await page.goto(url);assert.equal(await page.getByRole('button',{name:'Issue invoice',exact:true}).count(),0);
  });
  await check('partial payment validation and reset confirmation',async()=>{
    await page.goto(`${base}/invoices/INV-806/edit`);await page.getByLabel('Amount AUD',{exact:true}).fill('1');await page.getByRole('button',{name:'Save invoice'}).click();
    assert(await page.getByText('Amount cannot be less than the amount already received.').isVisible());
    await page.goto(`${base}/demo-settings`);await page.getByRole('button',{name:'Reset demo data'}).click();
    const modal=page.getByRole('dialog');
    for(let i=0;i<8;i++){await page.keyboard.press('Tab');assert(await modal.evaluate(el=>el.contains(document.activeElement)));}
    assert.equal(await modal.evaluate(el=>getComputedStyle(el).getPropertyValue('--primary').trim()),await page.locator('.meridian-app').evaluate(el=>getComputedStyle(el).getPropertyValue('--primary').trim()));
    await modal.getByRole('button',{name:'Keep my changes'}).click();
    await page.waitForFunction(()=>document.activeElement?.textContent==='Reset demo data');
    await page.getByRole('button',{name:'Reset demo data'}).click();await page.getByRole('dialog').getByRole('button',{name:'Confirm reset'}).click();
    await page.reload();await page.getByRole('link',{name:'Overview',exact:true}).click();
    assert.equal(await page.locator('.metric-value').first().textContent(),'$85,600.00');
  });
  await check('search URL, history, empty state and not-found route',async()=>{
    await page.goto(`${base}/invoices?q=aster&status=Overdue&page=99`);
    await page.getByText(/1 invoice found/).waitFor();assert((await page.getByRole('table').textContent()).includes('INV-1111'));
    await page.getByRole('searchbox').fill('no-such-client');await page.getByRole('heading',{name:'No matching invoices'}).waitFor();
    await page.reload();assert(await page.getByRole('heading',{name:'No matching invoices'}).isVisible());
    await page.goto(`${base}/invoices`);await page.getByLabel('Status',{exact:true}).selectOption('Overdue');await page.getByText(/3 invoices found/).waitFor();await page.getByLabel('Status',{exact:true}).selectOption('Paid');await page.getByText(/8 invoices found/).waitFor();await page.goBack();await page.getByText(/3 invoices found/).waitFor();assert.equal(await page.getByLabel('Status',{exact:true}).inputValue(),'Overdue');await page.goForward();await page.getByText(/8 invoices found/).waitFor();assert.equal(await page.getByLabel('Status',{exact:true}).inputValue(),'Paid');
    await page.goto(`${base}/missing`);assert(await page.getByRole('heading',{name:'Page not found',level:1}).isVisible());
  });
  await check('corrupt storage remains untouched until explicit reset',async()=>{
    await page.evaluate(()=>localStorage.setItem('meridian-dashboard:data:v1','{bad'));
    await page.goto(base);assert(await page.getByRole('alert').isVisible());
    await page.getByRole('link',{name:'New invoice',exact:true}).click();await page.getByLabel('Amount AUD',{exact:true}).fill('10');await page.getByRole('button',{name:'Save invoice'}).click();
    assert.equal(await page.evaluate(()=>localStorage.getItem('meridian-dashboard:data:v1')),'{bad');
  });
  assert.deepEqual(errors,[]);
  await writeFile(new URL('browser-results.json',output),JSON.stringify({recordedAt:new Date().toISOString(),base,results,pageErrors:errors,limitations:['Chromium only; screenshots require human acceptance','No assistive technology or physical device session']},null,2));
} finally {await browser.close();}
