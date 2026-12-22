import net from 'node:net';
import fs from 'node:fs';

const output=process.env.TEST_SMTP_CAPTURE_FILE;
if(!output||process.env.TIMOTHEUS_E2E_DISPOSABLE_DB!=='true')throw new Error('Configure disposable test mail capture.');
const server=net.createServer(socket=>{
  socket.setEncoding('utf8');socket.write('220 local-test SMTP\r\n');let buffer='',data=false,message='';
  socket.on('data',chunk=>{buffer+=chunk;let index;while((index=buffer.indexOf('\r\n'))>=0){const line=buffer.slice(0,index);buffer=buffer.slice(index+2);if(data){if(line==='.') {fs.writeFileSync(output,message,{mode:0o600});data=false;socket.write('250 captured\r\n')}else message+=line+'\r\n';continue}if(/^EHLO|^HELO/i.test(line))socket.write('250 localhost\r\n');else if(/^MAIL FROM:|^RCPT TO:/i.test(line))socket.write('250 accepted\r\n');else if(line==='DATA'){data=true;message='';socket.write('354 end with dot\r\n')}else if(line==='QUIT'){socket.end('221 bye\r\n')}else socket.write('250 ok\r\n')}});
});
server.listen(25252,'127.0.0.1',()=>console.log('Local test mail sink ready.'));
