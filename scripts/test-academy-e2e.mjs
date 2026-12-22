import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';

// Run against an isolated disposable MySQL/MariaDB and API stack. Never use production credentials.
const origin = new URL(process.env.TEST_API_ORIGIN ?? 'http://127.0.0.1:3000');
if (!['127.0.0.1','localhost','::1'].includes(origin.hostname) || process.env.TIMOTHEUS_E2E_DISPOSABLE_DB !== 'true') throw new Error('Use a loopback API connected to a disposable database and set TIMOTHEUS_E2E_DISPOSABLE_DB=true.');
const email=process.env.TEST_ADMIN_EMAIL, password=process.env.TEST_ADMIN_PASSWORD;
if(!email||!password)throw new Error('Set TEST_ADMIN_EMAIL and TEST_ADMIN_PASSWORD to the isolated test admin.');
const id=randomUUID().slice(0,8);
const testEmail=`student-${id}@example.invalid`, testPassword='SyntheticTest1234';
let checks=0;
async function call(path,{method='GET',token,body,expected=200}={}) {
  const response=await fetch(new URL(path,origin),{method,headers:{...(token?{Authorization:`Bearer ${token}`}:{ }),...(body!==undefined?{'Content-Type':'application/json'}:{})},body:body===undefined?undefined:JSON.stringify(body)});
  const data=await response.json().catch(()=>null);
  const expectedStatuses=Array.isArray(expected)?expected:[expected];
  assert.ok(expectedStatuses.includes(response.status),`${method} ${path}: expected ${expectedStatuses}; received ${response.status} (${JSON.stringify(data?.message??data?.error??null)})`);
  checks++;return data;
}
const api='/api/v1';
await call('/health/ready');
const admin=(await call(`${api}/admin/auth/login`,{method:'POST',body:{email,password}})).data.tokens.accessToken;
const login=(await call(`${api}/auth/register`,{method:'POST',body:{email:testEmail,password:testPassword,fullName:'Synthetic student'},expected:201})).data;
const student=login.tokens.accessToken;
await call(`${api}/admin/academy/students`,{token:student,expected:403});
assert.equal((await call(`${api}/academy/admission-requests/me`,{token:student})).data,null);
const programs=(await call(`${api}/admin/academy/courses/programs`,{token:admin})).data;
const program=programs.find(p=>p.type==='language_school');assert.ok(program);
const course={programId:program.id,slug:`course-${id}`,displayOrder:0,status:'draft',translations:[{locale:'en',title:'Synthetic course'},{locale:'ar',title:'دورة تجريبية'},{locale:'de',title:'Testkurs'}]};
const created=(await call(`${api}/admin/academy/courses`,{method:'POST',token:admin,body:course,expected:201})).data[0];
await call(`${api}/courses/${created.id}`,{expected:404});
await call(`${api}/admin/academy/courses/${created.id}`,{method:'PATCH',token:admin,body:{...course,status:'published'}});
assert.ok((await call(`${api}/programs/language-school/courses?channel=website`)).data.some(c=>c.id===created.id));
const lesson={slug:`lesson-${id}`,displayOrder:0,status:'published',translations:[{locale:'en',title:'Synthetic lesson',supportingText:'Synthetic lesson text'},{locale:'ar',title:'درس'},{locale:'de',title:'Lektion'}],attachments:[]};
const lessonId=(await call(`${api}/admin/academy/courses/${created.id}/lessons`,{method:'POST',token:admin,body:lesson,expected:201})).data[0].id;
await call(`${api}/lessons/${lessonId}`,{expected:401});
await call(`${api}/lessons/${lessonId}`,{token:student,expected:403});
const admission=(await call(`${api}/academy/admission-requests`,{method:'POST',token:student,body:{applicantNote:'Synthetic application'},expected:201})).data;
assert.equal(admission.status,'pending');
await call(`${api}/admin/academy/admission-requests/${admission.id}/approve`,{method:'POST',token:admin,body:{reviewNote:'Synthetic review'},expected:201});
const studentProfile=(await call(`${api}/academy/students/me`,{token:student})).data;assert.ok(studentProfile.studentNumber);
await call(`${api}/admin/academy/admission-requests/${admission.id}/approve`,{method:'POST',token:admin,body:{},expected:201});assert.equal((await call(`${api}/academy/students/me`,{token:student})).data.studentNumber,studentProfile.studentNumber);
assert.ok((await call(`${api}/courses/${created.id}/lessons?channel=website`,{token:student})).data.some(l=>l.id===lessonId));
assert.equal((await call(`${api}/lessons/${lessonId}`,{token:student})).data.translations[0].supportingText,'Synthetic lesson text');
await call(`${api}/admin/academy/students/${studentProfile.id}/status`,{method:'PATCH',token:admin,body:{status:'deactivated'}});await call(`${api}/lessons/${lessonId}`,{token:student,expected:403});
await call(`${api}/admin/academy/students/${studentProfile.id}/status`,{method:'PATCH',token:admin,body:{status:'active'}});
try {await call(`${api}/admin/academy/courses/programs/${program.id}/visibility`,{method:'PATCH',token:admin,body:{visibleOnWebsite:false,visibleOnMobile:true}});await call(`${api}/courses/${created.id}?channel=website`,{expected:404});await call(`${api}/courses/${created.id}?channel=mobile`);}finally{await call(`${api}/admin/academy/courses/programs/${program.id}/visibility`,{method:'PATCH',token:admin,body:{visibleOnWebsite:program.visibleOnWebsite,visibleOnMobile:program.visibleOnMobile}})}
const event=(await call(`${api}/admin/events`,{method:'POST',token:admin,body:{title:{en:`Synthetic event ${id}`,ar:'فعالية تجريبية',de:'Testveranstaltung'},shortDescription:{en:'Test',ar:'اختبار',de:'Test'},description:{en:'Test',ar:'اختبار',de:'Test'},coverImage:'https://example.invalid/cover.jpg',startAt:'2027-01-01T10:00:00Z',endAt:'2027-01-01T12:00:00Z',visibleOnWebsite:true,visibleOnMobile:false},expected:201})).data;
await call(`${api}/admin/events/${event.id}/publish`,{method:'PATCH',token:admin,body:{},expected:[200,201]});
assert.ok((await call(`${api}/academy/website/shared-content?channel=website`)).data.events.some(e=>e.id===event.id));
assert.ok(!(await call(`${api}/academy/website/shared-content?channel=mobile`)).data.events.some(e=>e.id===event.id));
const image=new FormData();image.set('file',new Blob([Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aG0QAAAAASUVORK5CYII=','base64')],{type:'image/png'}),'synthetic.png');
const uploaded=await fetch(new URL(`${api}/admin/academy/website/media`,origin),{method:'POST',headers:{Authorization:`Bearer ${admin}`},body:image});assert.equal(uploaded.status,201);const mediaUrl=(await uploaded.json()).data.mediaUrl;const mediaResponse=await fetch(mediaUrl);assert.equal(mediaResponse.status,200);assert.match(mediaResponse.headers.get('content-type'),/image\/png/);checks+=2;
const previous=(await call(`${api}/admin/academy/website/content`,{token:admin})).data;
const draft={...previous.draft,heroVideo:{...previous.draft.heroVideo,headline:`Synthetic preview ${id}`},visibility:{...previous.draft.visibility,dailyDevotional:{website:true,mobile:false}}};
const preview=(await call(`${api}/admin/academy/website/content/preview`,{method:'POST',token:admin,body:{content:draft},expected:201})).data;
const previewToken=new URL(preview.url).searchParams.get('preview');assert.ok(previewToken);
assert.equal((await call(`${api}/academy/website/preview/${previewToken}`)).data.heroVideo.headline,draft.heroVideo.headline);
await call(`${api}/admin/academy/website/content`,{method:'PUT',token:admin,body:{content:draft}});
assert.notEqual((await call(`${api}/academy/website/content`)).data.heroVideo.headline,draft.heroVideo.headline);
try {await call(`${api}/admin/academy/website/content/publish`,{method:'POST',token:admin,expected:201});assert.equal((await call(`${api}/academy/website/content`)).data.heroVideo.headline,draft.heroVideo.headline);assert.equal((await call(`${api}/academy/website/shared-content?channel=mobile`)).data.dailyDevotional,undefined);await call(`${api}/admin/academy/website/content/unpublish`,{method:'POST',token:admin,expected:201});assert.equal((await call(`${api}/academy/website/content`)).data,null);} finally {await call(`${api}/admin/academy/website/content`,{method:'PUT',token:admin,body:{content:previous.published??previous.draft}});if(previous.published)await call(`${api}/admin/academy/website/content/publish`,{method:'POST',token:admin,expected:201});if(previous.draft)await call(`${api}/admin/academy/website/content`,{method:'PUT',token:admin,body:{content:previous.draft}})}
const proof='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aG0QAAAAASUVORK5CYII=';
for(const body of [{type:'contact',name:`Synthetic ${id}`,email:testEmail,language:'en'},{type:'prayer',name:`Synthetic ${id}`,prayerRequest:'Synthetic prayer',language:'ar'},{type:'donation',name:`Synthetic ${id}`,email:testEmail,phone:'01234567890',donationProof:proof,language:'de'}]) await call(`${api}/academy/website/submissions`,{method:'POST',body,expected:201});
const inbox=await call(`${api}/admin/academy/website/inbox?type=donation&status=new&page=1&limit=100`,{token:admin});const item=inbox.data.find(item=>item.payload.email===testEmail);assert.ok(item?.hasDonationProof);assert.equal(item.payload.donationProof,undefined);assert.ok(inbox.pagination.total>=1);
assert.equal((await call(`${api}/admin/academy/website/inbox/${item.id}/proof`,{token:admin})).data,proof);
const assignees=(await call(`${api}/admin/academy/website/inbox/assignees`,{token:admin})).data;assert.ok(assignees.length);
await call(`${api}/admin/academy/website/inbox/${item.id}`,{method:'PATCH',token:admin,body:{status:'resolved',assignedTo:assignees[0].id,internalNotes:'Synthetic review'}});
assert.ok((await call(`${api}/admin/academy/website/inbox?status=resolved&limit=100`,{token:admin})).data.some(m=>m.id===item.id));
const refresh=(await call(`${api}/auth/refresh`,{method:'POST',body:{refreshToken:login.tokens.refreshToken}})).data.tokens;await call(`${api}/auth/me`,{token:refresh.accessToken});await call(`${api}/auth/logout`,{method:'POST',token:refresh.accessToken});await call(`${api}/auth/me`,{token:refresh.accessToken,expected:401});
if(process.env.TEST_SMTP_CAPTURE_FILE){
  await call(`${api}/auth/forgot-password`,{method:'POST',body:{email:testEmail}});
  const mail=(await readFile(process.env.TEST_SMTP_CAPTURE_FILE,'utf8')).replace(/=\r?\n/g,'').replace(/=3D/gi,'=');
  const resetToken=mail.match(/reset=([a-f0-9]{64})/)?.[1];assert.ok(resetToken,'Recovery mail contains a reset token');
  await call(`${api}/auth/reset-password`,{method:'POST',body:{token:resetToken,newPassword:'SyntheticReset1234'}});
  await call(`${api}/auth/reset-password`,{method:'POST',body:{token:resetToken,newPassword:'SyntheticReset1234'},expected:400});
  await call(`${api}/auth/login`,{method:'POST',body:{email:testEmail,password:testPassword},expected:401});
  const resetLogin=(await call(`${api}/auth/login`,{method:'POST',body:{email:testEmail,password:'SyntheticReset1234'}})).data.tokens.accessToken;
  assert.ok((await call(`${api}/auth/me`,{token:resetLogin})).data.emailVerifiedAt);
}
console.log(`Passed ${checks} real HTTP checks across authentication, admissions, channel visibility, learning, events, CMS preview and publishing, and submissions.`);
