const assert = require('node:assert/strict');
const test = require('node:test');
const path = require('node:path');
const fs = require('node:fs');
const {build, services, serviceHints, whatsappBase} = require(process.env.MW_ENQUIRY_PATH || (fs.existsSync(path.resolve(__dirname,'../dist/enquiry.js')) ? path.resolve(__dirname,'../dist/enquiry.js') : path.resolve(__dirname,'../enquiry.js')));
const valid = {name:'  Harika  ',business:'  Magic & Workx  ',service:'Websites & Technology',message:'  Design + branding? Café ✨\nNew line.  '};
test('valid form round-trips special characters, line breaks and exact WhatsApp number',()=>{
 const m=build(valid); const url=new URL(m.href);
 assert.equal(url.origin+url.pathname,whatsappBase);
 assert.equal(url.searchParams.get('text'),m.text);
 assert.equal(m.text,'Hi Magic Workx! I would like to make an enquiry.\nName: Harika\nBusiness: Magic & Workx\nService: Websites & Technology\nDetails: Design + branding? Café ✨\nNew line.');
});
test('optional business omitted when absent or whitespace',()=>{
 for(const business of [' ',undefined,''])assert.ok(!build({...valid,business}).text.includes('Business:'));
});
test('blank and whitespace name or message are rejected',()=>{
 for(const field of ['name','message'])for(const value of ['','   ','\n \t'])assert.equal(build({...valid,[field]:value}),null);
});
test('invalid service is rejected, including unexpected text or case changes',()=>{
 for(const service of ['','digital marketing','Unknown','<script>'])assert.equal(build({...valid,service}),null);
});
for(const service of services)test('supported service and service-specific hint: '+service,()=>{
 assert.ok(build({...valid,service}).text.includes('Service: '+service));
 assert.ok(serviceHints[service].length>20);
});
test('HTML-like input remains literal text and URL encoded',()=>{
 const m=build({...valid,message:'<img src=x onerror=alert(1)>'});
 assert.equal(new URL(m.href).searchParams.get('text'),m.text);
 assert.ok(m.href.includes('%3Cimg'));
});
