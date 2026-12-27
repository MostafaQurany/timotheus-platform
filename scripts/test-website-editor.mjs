// Changes every picture and text of the website through the dashboard's own editor, publishes, and checks the public pages.
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const site=process.env.TEST_ACADEMY_ORIGIN??'http://localhost:3001';
const dashboardUrl=process.env.TEST_DASHBOARD_ORIGIN??'http://localhost:5173';
const api=(process.env.TEST_API_ORIGIN??'http://localhost:3000')+'/api/v1';
if(process.env.TIMOTHEUS_E2E_DISPOSABLE_DB!=='true'||[site,dashboardUrl,api].some(url=>!['localhost','127.0.0.1','::1'].includes(new URL(url).hostname)))throw new Error('Use the isolated local test stack only.');
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==','base64');
const mp4=Buffer.from('0000001c6674797069736f6d0000020069736f6d69736f326d703431','hex');
const partNames=['Logo, menu and footer','Header video and picture','Introduction and resource pictures','The journey steps','About us','Study program','Articles','Daily devotional','Open Heavens','Contact us','Donations'];
const browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE}:{}),args:['--no-sandbox']});
const failures=[];
const json=async(path,options={})=>{const response=await fetch(api+path,options);assert.ok(response.ok,`${path} ${response.status}`);return (await response.json()).data};
let headers,original;
try {
 const token=(await json('/admin/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:process.env.TEST_ADMIN_EMAIL,password:process.env.TEST_ADMIN_PASSWORD})})).tokens.accessToken;
 headers={Authorization:`Bearer ${token}`,'Content-Type':'application/json'};
 original=(await json('/admin/academy/website/content',{headers})).draft;
 const context=await browser.newContext({viewport:{width:1440,height:900}});
 await context.addInitScript(()=>localStorage.setItem('friends-of-timothy-admin-language','en'));
 const page=await context.newPage();page.on('pageerror',error=>failures.push(error.message));
 page.on('dialog',dialog=>dialog.accept());
 await page.goto(dashboardUrl+'/login');await page.locator('input[type=email]').fill(process.env.TEST_ADMIN_EMAIL);await page.locator('input[type=password]').fill(process.env.TEST_ADMIN_PASSWORD);await page.locator('button[type=submit]').click();await page.waitForURL(url=>!url.pathname.includes('/login'));
 await page.goto(dashboardUrl+'/app/home-promo');await page.locator('.home-promo-form').waitFor();
 await page.getByRole('link',{name:'Website',exact:true}).click();await page.locator('.site-part').nth(12).waitFor();
 let pictures=0,texts=0;
 const marks=[]; // text typed in each English field
 const uploadPictures=async(scope='')=>{
  await page.evaluate(scope=>document.querySelectorAll(`${scope||".site-fields"} details.site-item`).forEach(item=>{item.open=true}),scope);
  const inputs=page.locator(`${scope} .site-media:not(:has(video)) input[type=file][accept^="image"]`);
  for(let index=0;index<await inputs.count();index++){
   const before=await page.locator(`${scope} .site-media:has(input[accept^="image"]) .site-link`).nth(index).inputValue();
   await inputs.nth(index).setInputFiles({name:`p${pictures}.png`,mimeType:'image/png',buffer:png});
   await page.waitForFunction(([at,old,scope])=>{const link=document.querySelectorAll(`${scope} .site-media:has(input[accept^="image"]) .site-link`)[at];return link.value!==old&&!document.querySelector('.site-upload.is-busy')},[index,before,scope]);
   pictures++;
  }
 };
 const typeTexts=async(name,scope='')=>{
  const areas=page.locator(`${scope} .site-fields textarea`);
  for(let index=0;index<await areas.count();index++){const area=areas.nth(index);const value=await area.inputValue();if(!value||/^(https?:|\+|[A-Z]{2}\d\d )|@/.test(value))continue;const mark=`Zq${texts++}x`;await area.fill(mark);marks.push([name,await area.evaluate(node=>node.closest('label').firstChild.textContent),mark]);}
 };
 for(const name of partNames){
  await page.locator('.site-part',{has:page.locator('strong',{hasText:new RegExp(`^${name}$`)})}).click();
  await page.locator('.site-part-head').waitFor();
  await uploadPictures();
  if(name==='Articles'){
   // Articles are edited topic by topic: open each topic, and the articles without one.
   const topics=await page.locator('.site-topic').count();
   for(let index=0;index<=topics;index++){
    const card=index<topics?page.locator('.site-topic').nth(index):page.getByRole('button',{name:/^Articles without a topic/});
    if(!await card.count())continue;
    await card.click();await page.getByRole('button',{name:'All topics',exact:true}).waitFor();await uploadPictures('.site-articles');await typeTexts(name,'.site-articles');await page.getByRole('button',{name:'All topics',exact:true}).click();await page.locator('.site-topic').first().waitFor();
   }
   await page.locator('.site-topic').first().click();await page.getByRole('button',{name:/^New article in /}).click();
   const added=page.locator('.site-list .site-item').last();await added.getByLabel('Title',{exact:true}).fill('Added article');await added.locator('input[type=file]').first().setInputFiles({name:'n.png',mimeType:'image/png',buffer:png});await page.waitForFunction(()=>document.querySelector('.site-list .site-item:last-of-type .site-media-frame img'));
   await page.getByRole('button',{name:'All topics',exact:true}).click();
  }
  if(name==='Header video and picture'){await page.getByLabel('Video source').selectOption('mp4');await page.getByLabel('How the main picture is shown').selectOption('contain');const video=page.locator('.site-media:has(input[accept^="video"])');await video.locator('input[type=file]').setInputFiles({name:'v.mp4',mimeType:'video/mp4',buffer:mp4});await page.waitForFunction(()=>document.querySelector('.site-media:has(input[accept^="video"]) .site-link').value.endsWith('.mp4')&&!document.querySelector('.site-upload.is-busy'))}
  await typeTexts(name);
  await page.getByRole('link',{name:'All parts of the website'}).click();
 }
 await page.getByRole('link',{name:'Events',exact:true}).click();await page.getByRole('link',{name:'Page texts and visibility'}).click();
 await page.getByLabel('Page heading').fill('Events heading mark');await page.getByRole('link',{name:'Contact us',exact:true}).click();
 assert.ok(await page.getByText('Unsaved',{exact:false}).count(),'edits survive moving between sections');
 await page.getByRole('link',{name:'All pictures',exact:true}).click();await page.locator('.site-pictures').first().waitFor();const shown=await page.locator('.site-pictures .site-media').count();assert.ok(shown>=pictures-1,`one page has every picture: ${shown} of ${pictures}`);
 await page.getByRole('link',{name:'Daily devotional',exact:true}).click();const planned=page.locator('.site-list').first();
 for(let day=0;day<2;day++){await planned.getByRole('button',{name:/Add item/}).last().click();const item=planned.locator('.site-item').nth(day);await item.evaluate(node=>{node.open=true});await item.getByLabel('Title',{exact:true}).fill(`Dated devotional ${day}`);}
 assert.equal((await json('/academy/website/content')).heroVideo.translations.en.headline,original.heroVideo.translations.en.headline,'nothing is public before publishing');
 await page.getByRole('button',{name:'Publish to website',exact:true}).click();await page.getByText('Everything is published').waitFor();

 const visitor=await context.newPage();visitor.on('pageerror',error=>failures.push(error.message));
 const seenText=[],bad=new Map();
 const note=async()=>{const found=await visitor.evaluate(()=>{const copy=document.body.cloneNode(true);copy.querySelectorAll('script,template').forEach(node=>node.remove());return {text:[copy.textContent,...[...document.querySelectorAll('[placeholder],[alt],[aria-label]')].flatMap(node=>['placeholder','alt','aria-label'].map(name=>node.getAttribute(name)??''))].join('\n'),images:[...document.images].map(image=>image.getAttribute('src'))}});seenText.push(found.text);for(const src of found.images)if(!src.includes('/academy/website/files/'))bad.set(src,visitor.url())};
 await visitor.goto(site+'/?lang=en');await visitor.getByRole('heading',{level:1}).first().waitFor();await note();
 for(let step=0;step<3;step++){await visitor.locator('.academy-journey ol button').nth(step+1).click();await note()}
 for(let tab=0;tab<3;tab++){await visitor.locator('#pillars button.rounded-full.px-5').nth(tab).click();await note()}
 for(const hash of ['#articles','#daily-devotional','#new-heavens','#contact','#donations']){await visitor.goto(site+'/?lang=en'+hash);await visitor.reload();await visitor.locator('main img').first().waitFor();await note();}
 await visitor.goto(site+'/?lang=en');const icon=await visitor.locator('link[rel=icon]').first().getAttribute('href');assert.match(icon,/website\/files/,'tab icon follows the logo');
 const all=seenText.join('\n');
 assert.equal(await visitor.locator('.academy-hero-image-whole').count(),1,'whole picture option');
 const published=await json('/academy/website/content');
 assert.equal((await fetch(published.heroVideo.mp4Url)).status,200);
 assert.equal(published.articleContent.en.articles.length,original.articleContent.en.articles.length+1);
 assert.equal((await fetch(published.articleContent.en.articles.at(-1).image)).status,200,'new article picture');
 assert.equal(published.dailyDevotional.translations.en.title,'Dated devotional 0','the devotional of today');assert.ok(!JSON.stringify(published).includes('Dated devotional 1'),'the one of tomorrow stays private');
 const unseen=marks.filter(([, ,mark])=>!new RegExp(`${mark}`).test(all));
 console.log(`Changed ${pictures} pictures and ${texts} texts. Pictures still fixed:`,[...bad],'\nTexts not found on the checked pages:',unseen);
 assert.deepEqual([...bad.keys()].filter(src=>!src.includes('events')),[]);
 assert.deepEqual(failures,[]);
 const eventTitle=`Event ${Date.now()}`;
 await page.goto(dashboardUrl+'/website/events');await page.getByRole('button',{name:'Add event',exact:true}).click();
 const form=page.locator('form.events-form');for(let group=0;group<3;group++){const inputs=form.locator('fieldset').nth(group).locator('input,textarea');for(let index=0;index<await inputs.count();index++)await inputs.nth(index).fill(eventTitle);}
 await form.locator('input[type=datetime-local]').nth(0).fill('2027-05-01T10:00');await form.locator('input[type=datetime-local]').nth(1).fill('2027-05-01T12:00');
 await form.locator('input[type=file]').first().setInputFiles({name:'e.png',mimeType:'image/png',buffer:png});await form.locator('.site-media-frame img').waitFor();
 await form.locator('.events-form-actions button').last().click();await form.waitFor({state:'detached'});
 await visitor.goto(site+'/?lang=en#events');await visitor.reload();await visitor.getByRole('heading',{name:eventTitle}).waitFor();
 const event=(await json('/academy/website/content')).events.find(item=>item.title===eventTitle);assert.equal((await fetch(event.image)).status,200,'event picture');assert.equal(event.date,'2027-05-01');assert.ok(await visitor.getByText('Events heading mark').count(),'events page heading');
 await page.goto(dashboardUrl+'/website/content/donations');await page.getByRole('checkbox',{name:'Website'}).uncheck();await page.getByRole('button',{name:'Publish to website',exact:true}).click();await page.getByText('Everything is published').waitFor();
 await visitor.goto(site+'/?lang=en');await visitor.reload();await visitor.waitForTimeout(800);assert.equal(await visitor.locator('a[href="#donations"]').count(),0,'a hidden section has no link');
 for(const locale of ['ar','de']){const html=await (await fetch(`${site}/?lang=${locale}`)).text();assert.ok(html.includes(original.heroVideo.translations[locale].headline.replace(/\.{3}/g,'…')),`${locale} text is untouched`)}
 console.log('Website editor verification passed.');
} finally {
 await browser.close();
 if(original){await fetch(api+'/admin/academy/website/content',{method:'PUT',headers,body:JSON.stringify({content:original})});await fetch(api+'/admin/academy/website/content/publish',{method:'POST',headers});}
}
