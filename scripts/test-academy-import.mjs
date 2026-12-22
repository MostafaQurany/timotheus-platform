import 'dotenv/config';
import assert from 'node:assert/strict';
import { randomUUID, randomBytes, pbkdf2Sync } from 'node:crypto';
import { mkdtemp, mkdir, writeFile, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import mysql from 'mysql2/promise';

if(process.env.TIMOTHEUS_E2E_DISPOSABLE_DB!=='true'||!['127.0.0.1','localhost','::1'].includes(process.env.DB_HOST??''))throw new Error('Importer test requires an isolated disposable loopback database.');
const {academyDefaultContent}=createRequire(import.meta.url)('../dist/database/seeds/academy-default-content.js');
const dir=await mkdtemp(join(tmpdir(),'timotheus-import-'));
const id=randomUUID().slice(0,8), now=new Date().toISOString(),salt=randomBytes(16).toString('base64');
const passwordHash=pbkdf2Sync('SyntheticLegacy1234',salt,120000,32,'sha256').toString('base64');
const email=`import-${id}@example.invalid`, conflict=process.env.TEST_ADMIN_EMAIL;
assert.ok(conflict);
const content=structuredClone(academyDefaultContent);content.events=[{id:`event-${id}`,title:`Synthetic imported event ${id}`,description:'Synthetic content',date:'2027-01-01',location:'Test city',image:'/images/events-hall.jpg'}];
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aG0QAAAAASUVORK5CYII=','base64');content.events[0].image=`data:image/png;base64,${png.toString('base64')}`;
const env={...process.env,PUBLIC_API_URL:process.env.PUBLIC_API_URL??'http://localhost:3000',EVENTS_UPLOADS_DIR:join(dir,'stored-media')};
const filename=`import-${id}.mp4`, mediaBytes=Buffer.from('synthetic media bytes');
try {
 await mkdir(join(dir,'uploads'));
 await writeFile(join(dir,'content.json'),JSON.stringify(content));
 await writeFile(join(dir,'users.json'),JSON.stringify([{id:`user-${id}`,name:'Synthetic imported student',email,salt,passwordHash,createdAt:now},{id:`conflict-${id}`,name:'Synthetic conflict',email:conflict,salt,passwordHash,createdAt:now}]));
 await writeFile(join(dir,'messages.json'),JSON.stringify([{id:`message-${id}`,name:'Synthetic guest',type:'prayer',createdAt:now,language:'en',prayerRequest:'Synthetic request'}]));
 await writeFile(join(dir,'uploads',filename),mediaBytes);
 for(const args of [[],['--apply'],['--apply']]) {const result=spawnSync(process.execPath,['dist/database/import-academy.js',dir,...args],{encoding:'utf8',env});assert.equal(result.status,0,result.stderr||result.stdout)}
 const client=await mysql.createConnection({host:process.env.DB_HOST,port:Number(process.env.DB_PORT??3306),user:process.env.DB_USERNAME,password:process.env.DB_PASSWORD,database:process.env.DB_NAME,charset:'utf8mb4',timezone:'Z'});
 const rows=async(sql,params)=>(await client.query(sql,params))[0];
 try {
 const accounts=(await rows('SELECT status,legacy_id FROM academy_legacy_accounts WHERE legacy_id IN (?,?) ORDER BY legacy_id',[`user-${id}`,`conflict-${id}`]));
 assert.equal(accounts.length,2);assert.equal(accounts.find(a=>a.legacy_id.startsWith('conflict-')).status,'needs_review');assert.equal(accounts.find(a=>a.legacy_id.startsWith('user-')).status,'imported');
 assert.equal(Number((await rows('SELECT COUNT(*) AS count FROM users WHERE email=?',[email]))[0].count),1);
 assert.equal(Number((await rows('SELECT COUNT(*) AS count FROM academy_inbox WHERE legacy_id=?',[`message-${id}`]))[0].count),1);
 assert.equal(Number((await rows('SELECT COUNT(*) AS count FROM academy_legacy_events WHERE legacy_id=?',[`event-${id}`]))[0].count),1);
 const bytes=(await rows('SELECT bytes FROM academy_legacy_media WHERE filename=?',[filename]))[0].bytes;assert.ok(bytes.equals(mediaBytes));
 const cover=(await rows('SELECT e.cover_image FROM events e JOIN academy_legacy_events l ON l.event_id=e.id WHERE l.legacy_id=?',[`event-${id}`]))[0].cover_image;const stored=cover.split('/').pop();
 assert.ok(cover.startsWith(`${env.PUBLIC_API_URL}/api/v1/academy/website/files/`));assert.ok((await readFile(join(env.EVENTS_UPLOADS_DIR,stored))).equals(png));
 assert.equal(Number((await rows('SELECT COUNT(*) AS count FROM academy_website_files WHERE filename=?',[stored]))[0].count),1);
 }finally{await client.end()}
 console.log('Import verification passed: validation, import, idempotent replay, email collision, event mapping, inbox, binary media and embedded media.');
}finally{await rm(dir,{recursive:true,force:true});}
