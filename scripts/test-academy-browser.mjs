import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { chromium } from 'playwright-core';

const publicOrigin=process.env.TEST_ACADEMY_ORIGIN??'http://localhost:3001';
const dashboardOrigin=process.env.TEST_DASHBOARD_ORIGIN??'http://localhost:5173';
const apiOrigin=process.env.TEST_API_ORIGIN??'http://localhost:3000';
if(process.env.TIMOTHEUS_E2E_DISPOSABLE_DB!=='true'||[publicOrigin,dashboardOrigin,apiOrigin].some(origin=>!['localhost','127.0.0.1','::1'].includes(new URL(origin).hostname)))throw new Error('Use the isolated local test stack only.');
const adminEmail=process.env.TEST_ADMIN_EMAIL, adminPassword=process.env.TEST_ADMIN_PASSWORD;
const testEmail=`browser-${randomUUID().slice(0,8)}@example.invalid`, password='BrowserTest1234';
async function call(path,options={}){const response=await fetch(apiOrigin+path,options);if(!response.ok)throw Error(`${path} ${response.status}`);return response.json()}
const admin=(await call('/api/v1/admin/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:adminEmail,password:adminPassword})})).data.tokens.accessToken;
const auth={Authorization:`Bearer ${admin}`,'Content-Type':'application/json'};
const browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE}:{}),args:['--no-sandbox']});
const failures=[];
try {
 const context=await browser.newContext({viewport:{width:1440,height:900}});
 const page=await context.newPage(); page.on('pageerror',e=>failures.push(e.message));
 await page.goto(publicOrigin+'/?lang=en'); await page.getByRole('heading',{level:1}).first().waitFor();
 await page.getByRole('button',{name:'Apply to the Academy'}).click();
 const dialog=page.getByRole('dialog'); await dialog.getByRole('button',{name:'Sign in',exact:true}).click();
 await dialog.getByRole('button',{name:'Create account',exact:true}).first().click();
 await dialog.getByLabel('Full name').fill('Browser Test Student'); await dialog.getByLabel('Email address').fill(testEmail);await dialog.getByLabel('Password',{exact:true}).fill(password);await dialog.getByRole('button',{name:'Create account',exact:true}).last().click();
 await dialog.getByLabel('Phone or WhatsApp').fill('01234567890'); await dialog.getByLabel('Church and city').fill('Test City');await dialog.getByRole('button',{name:'Submit application'}).click();await dialog.getByText('Your application is being reviewed.').waitFor();
 const requests=(await call('/api/v1/admin/academy/admission-requests?status=pending',{headers:auth})).data.items;
 const request=requests.find(item=>item.applicant.email===testEmail);assert.ok(request);
 await call(`/api/v1/admin/academy/admission-requests/${request.id}/approve`,{method:'POST',headers:auth,body:JSON.stringify({reviewNote:'Browser test approval'})});
 await dialog.getByRole('button',{name:'Close'}).click();await page.reload();await page.getByRole('link',{name:'Explore courses',exact:true}).click();
 await page.getByRole('button',{name:/Language School/}).click();await page.getByRole('button',{name:/Synthetic course/}).first().click();await page.getByRole('button',{name:/Synthetic lesson/}).first().click();await page.getByText('Synthetic lesson text',{exact:true}).waitFor();
 for(const [width,height,locale] of [[390,844,'ar'],[1024,900,'de'],[1440,900,'en']]){await page.setViewportSize({width,height});await page.goto(`${publicOrigin}/?lang=${locale}`);await page.getByRole('heading',{level:1}).first().waitFor();const [lang,overflow]=await page.evaluate(()=>[document.documentElement.lang,document.documentElement.scrollWidth>innerWidth]);assert.equal(lang,locale);assert.equal(overflow,false);if(width===390){await page.getByRole('button',{name:'القائمة',exact:true}).click();await page.getByRole('navigation',{name:'القائمة'}).last().waitFor();await page.getByRole('button',{name:'القائمة',exact:true}).click();}}
 for(const hash of ['#articles','#daily-devotional','#new-heavens','#events','#contact','#donations']){await page.goto(`${publicOrigin}/?lang=en${hash}`);await page.waitForFunction(()=>document.querySelector('main')?.textContent?.length>100);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);}
 const visitor=`Visitor ${randomUUID().slice(0,8)}`;
 await page.goto(publicOrigin+'/?lang=en#new-heavens');await page.reload();await page.getByPlaceholder('Name',{exact:true}).fill(visitor);await page.getByPlaceholder('Prayer request').fill('Synthetic prayer request');await page.getByRole('button',{name:'Send request'}).click();await page.getByText('Your prayer request was sent.').waitFor();
 await page.goto(publicOrigin+'/?lang=en#donations');await page.reload();const donation=page.locator('form',{has:page.locator('input[name=type][value=donation]')});await donation.locator('input[name=name]').fill(visitor);await donation.locator('input[name=phone]').fill('01234567890');await donation.locator('input[name=email]').fill(testEmail);await donation.locator('button[type=submit]').click();await page.getByText('Your donation details have been received.').waitFor();
 await context.addInitScript(()=>localStorage.setItem('friends-of-timothy-admin-language','en'));
 const dashboard=await context.newPage();dashboard.on('pageerror',e=>failures.push(e.message));await dashboard.goto(dashboardOrigin+'/login');await dashboard.locator('input[type=email]').fill(adminEmail);await dashboard.locator('input[type=password]').fill(adminPassword);await dashboard.locator('button[type=submit]').click();await dashboard.waitForURL(url=>!url.pathname.includes('/login'));await dashboard.goto(dashboardOrigin+'/academy');await dashboard.getByRole('button',{name:/Website & inbox/i}).click();await dashboard.getByRole('button',{name:'Preview website',exact:true}).first().click();const preview=dashboard.getByRole('link',{name:/Preview website/});await preview.waitFor();const link=await preview.getAttribute('href');assert.ok(link?.includes('preview='));const previewPage=await context.newPage();await previewPage.goto(link);await previewPage.getByText('Draft preview',{exact:true}).waitFor();
 await dashboard.getByRole('button',{name:'Inbox',exact:true}).click();const messages=dashboard.locator('section.card',{hasText:visitor});await messages.nth(1).waitFor();assert.equal(await messages.count(),2);await messages.first().locator('select').first().selectOption('resolved');await messages.first().getByRole('button',{name:'Save review'}).click();await dashboard.getByText('Changes saved').first().waitFor();
 assert.deepEqual(failures,[]);console.log('Browser verification passed: registration, admission, approved course/lesson access, Arabic RTL, German/English, public navigation, dashboard login and actual draft preview.');
 await context.close();
} finally { await browser.close(); }
