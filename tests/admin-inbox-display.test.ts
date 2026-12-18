import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { renderToStaticMarkup } from 'react-dom/server';
import { createElement } from 'react';
import { inboxResult, leadContacts, safeLead } from '../lib/admin-inbox-display';

test('unavailable and malformed stores do not appear empty', ()=>{
  assert.deepEqual(inboxResult(null),{ok:false,leads:[],dropped:0});
  assert.deepEqual(inboxResult([]),{ok:true,leads:[],dropped:0});
  assert.equal(inboxResult([{id:42}]).dropped,1);
});
test('lead values are bounded plain text; React escapes markup delimiters', ()=>{
  const lead=safeLead({id:'test-1',name:'<Example> & "team"',message:'x'.repeat(5010),status:{},sourcePath:'//other.test/path'});
  assert.ok(lead); assert.equal(lead.message.length,5000); assert.equal(lead.sourcePath,''); assert.equal(lead.status,'unknown');
  assert.equal(renderToStaticMarkup(createElement('p',{},lead.name)),'<p>&lt;Example&gt; &amp; &quot;team&quot;</p>');
  assert.equal(safeLead({id:'path/segment'}),null);
});
test('contact links are restricted to normalized phone and simple e-mail addresses', ()=>{
  assert.deepEqual(leadContacts('+٩٦٦ ٥٤١ ٨٠٧ ٥٨٦','test+tag@example.test'),{
    call:'tel:+966541807586',whatsApp:'https://wa.me/966541807586',email:'mailto:test%2Btag@example.test',
  });
  assert.deepEqual(leadContacts('054 100 1000',''),{call:'tel:0541001000',whatsApp:'',email:''});
  assert.deepEqual(leadContacts('unexpected text','x@example.test?header=value'),{call:'',whatsApp:'',email:''});
});

import { isSameOriginMutation } from '../lib/browser-origin';
test('cookie mutations require the same browser origin', ()=>{
  const req=(origin?:string,site?:string)=>new Request('https://www.example.test/api/auth/login',{method:'DELETE',headers:{...(origin?{origin}:{}),...(site?{'sec-fetch-site':site}:{})}});
  assert.equal(isSameOriginMutation(req('https://www.example.test','same-origin')),true);
  assert.equal(isSameOriginMutation(req('https://portal.example.test','same-site')),false);
  assert.equal(isSameOriginMutation(req('https://www.example.test','cross-site')),false);
  assert.equal(isSameOriginMutation(req()),false);
});
