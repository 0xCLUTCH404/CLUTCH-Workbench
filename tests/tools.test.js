import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as t from '../src/tools.js';
test('all 21 tool IDs are unique',()=>{assert.equal(t.tools.length,21);assert.equal(new Set(t.tools.map(x=>x.id)).size,21)});
test('UTF-8 Base64 roundtrip',()=>assert.equal(t.base64Decode(t.base64Encode('Bonjour 🌍')),'Bonjour 🌍'));
test('reject invalid Base64',()=>assert.throws(()=>t.base64Decode('%%%')));
test('UTF-8 hex roundtrip',()=>assert.equal(t.hexConvert(t.hexConvert('é 🌍'),'decode'),'é 🌍'));
test('reject odd hex',()=>assert.throws(()=>t.hexConvert('a','decode')));
test('CSV multiline quoted values and escaped quotes',()=>assert.deepEqual(JSON.parse(t.csvToJson('name,note\r\nAnne,"line 1\nline ""2"""')),[{name:'Anne',note:'line 1\nline "2"'}]));
test('CSV semicolon input',()=>assert.deepEqual(JSON.parse(t.csvToJson('a;b\n1;2',';')),[{a:'1',b:'2'}]));
test('reject malformed CSV',()=>{assert.throws(()=>t.csvToJson('a,a\n1,2'));assert.throws(()=>t.csvToJson('a,b\n1'));assert.throws(()=>t.csvToJson('a\n"oops'));assert.throws(()=>t.csvToJson('a\n"a"junk'))});
test('CSV formula-like cells escaped',()=>assert.equal(t.jsonToCsv('[{"a":"=SUM(1,2)"}]'),'"a"\r\n"\'=SUM(1,2)"'));
test('CSV handles missing fields/prototype names safely',()=>assert.equal(t.jsonToCsv('[{"toString":"value"},{"b":1}]'),'"toString","b"\r\n"value",""\r\n"","1"'));
test('SHA-256 known vector',async()=>assert.equal(await t.hashText('abc'),'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'));
test('file SHA matches text hash',async()=>assert.equal(await t.hashBytes(new TextEncoder().encode('abc')),await t.hashText('abc')));
test('password length and alphabet',()=>{const p=t.password(32,'alnum');assert.match(p,/^[A-Za-z0-9]{32}$/);assert.throws(()=>t.password(4))});
test('UUID v4 format',()=>{const ids=t.generateUuids(10).split('\n');assert.equal(new Set(ids).size,10);for(const id of ids)assert.match(id,/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/)});
test('JWT explicitly unverified',()=>{const obj=JSON.parse(t.inspectJwt('eyJhbGciOiJub25lIn0.eyJzdWIiOiJkZW1vIn0.'));assert.equal(obj.payload.sub,'demo');assert.match(obj.warning,/NOT been verified/);assert.throws(()=>t.inspectJwt('invalid'))});
test('URL repeated parameters retained',()=>assert.deepEqual(JSON.parse(t.inspectUrl('https://example.com?a=1&a=2')).parameters,[['a','1'],['a','2']]));
test('URL rejects non-web protocols',()=>assert.throws(()=>t.inspectUrl('javascript:alert(1)')));
test('redacts selected data, not invalid IP',()=>assert.equal(t.redact('a@b.com 192.0.2.1 999.1.1.1 ghp_1234567890123456'),'[EMAIL] [IP] 999.1.1.1 [TOKEN]'));
test('case conversion',()=>assert.equal(t.changeCase('Hello World','snake'),'hello_world'));
test('line diff regression',()=>assert.equal(t.diffText('a\nb','a\nc'),'  a\n- b\n+ c'));
test('line deduplication',()=>assert.equal(t.uniqueLines('a\nb\na'),'a\nb'));
test('time conversion known date',()=>assert.equal(JSON.parse(t.timestamp('0')).iso,'1970-01-01T00:00:00.000Z'));
test('color conversion',()=>{assert.equal(JSON.parse(t.colorConvert('#f00')).rgb,'rgb(255, 0, 0)');assert.throws(()=>t.colorConvert('rgb(256,0,0)'))});
test('HTML entity escaping',()=>assert.equal(t.escapeHtml(t.escapeHtml('<a>&"\''),'decode'),'<a>&"\''));
test('unit conversion',()=>{assert.equal(t.units('100','c-f'),'212');assert.throws(()=>t.units('','c-f'))});
test('text counters Unicode',()=>assert.deepEqual(JSON.parse(t.textStats('a 🌍')),{characters:3,utf8_bytes:6,words:2,lines:1,reading_minutes_at_200_wpm:0.01}));
test('limits reject oversized text',()=>assert.throws(()=>t.limit('x'.repeat(250001))));
test('all synchronous/async tools execute with example inputs',async()=>{for(const tool of t.tools.filter(x=>!x.worker)){const result=await tool.run(tool.example||'',tool.option?.values[0][0]||'',tool.number?.value??tool.secondary?.example??'');assert.equal(typeof result,'string',tool.id);assert.ok(result.length,tool.id)}});

test('CSV accepts a leading UTF-8 BOM including before a quoted header',()=>{
  assert.deepEqual(JSON.parse(t.csvToJson('\uFEFF"name",role\r\nAnne,dev')),[{name:'Anne',role:'dev'}]);
  assert.deepEqual(JSON.parse(t.csvToJson('\uFEFFname\nA\uFEFFB')),[{name:'A\uFEFFB'}]);
});
test('both CSV directions reject unsupported delimiters',()=>{
  assert.throws(()=>t.csvToJson('a|b\n1|2','|'),/Invalid delimiter/);
  assert.throws(()=>t.jsonToCsv('[{"a":1}]','|'),/Invalid delimiter/);
});

test('HSL input converts to RGB and HEX, including wrapped hue',()=>{
  assert.equal(JSON.parse(t.colorConvert('hsl(240, 100%, 50%)')).hex,'#0000ff');
  assert.equal(JSON.parse(t.colorConvert('hsl(-120deg, 100%, 50%)')).rgb,'rgb(0, 0, 255)');
  assert.equal(JSON.parse(t.colorConvert('hsl(720, 0%, 50%)')).hex,'#808080');
  assert.throws(()=>t.colorConvert('hsl(0, 101%, 50%)'),/HSL/);
  assert.throws(()=>t.colorConvert('hsl(0, 100%, -1%)'));
});

test('timestamp input unit can be selected explicitly',()=>{
  assert.equal(JSON.parse(t.timestamp('1000','milliseconds')).iso,'1970-01-01T00:00:01.000Z');
  assert.equal(JSON.parse(t.timestamp('1000','seconds')).iso,'1970-01-01T00:16:40.000Z');
  assert.equal(JSON.parse(t.timestamp('-1','milliseconds')).unix_seconds,-1);
  assert.throws(()=>t.timestamp('2026-01-01','seconds'),/numeric/);
  assert.throws(()=>t.timestamp('1','invalid'),/Unknown/);
});

test('HTML entity decoder handles valid numeric Unicode and common named entities once',()=>{
  assert.equal(t.escapeHtml('&#65; &#x1F30D; &apos;&nbsp;','decode'),"A 🌍 '\u00A0");
  assert.equal(t.escapeHtml('&amp;lt;','decode'),'&lt;');
  assert.equal(t.escapeHtml('&#0; &#xD800; &#1114112; &unknown;','decode'),'&#0; &#xD800; &#1114112; &unknown;');
  assert.throws(()=>t.escapeHtml('a','invalid'));
});

test('table conversions cap expansion without changing ordinary formatting',()=>{
  assert.equal(t.csvToJson('name,note\nA,B'), '[\n  {\n    "name": "A",\n    "note": "B"\n  }\n]');
  assert.equal(t.csvToJson('name'), '[]');
  assert.throws(()=>t.csvToJson('h'.repeat(20000)+'\n'+'x\n'.repeat(100)),/Table output is limited/);
  const sparse = [...Array.from({length:650},(_,i)=>({['column'+i]:i})),...Array.from({length:650},()=>({}))];
  assert.throws(()=>t.jsonToCsv(JSON.stringify(sparse)),/Table output is limited/);
});


test('UTF-8 converters preserve leading BOM characters',()=>{
  const value='\uFEFFBonjour 🌍';
  assert.equal(t.base64Decode(t.base64Encode(value)),value);
  assert.equal(t.hexConvert(t.hexConvert(value),'decode'),value);
});
test('line utilities handle CR, CRLF and LF consistently',()=>{
  assert.equal(t.uniqueLines('a\rb\r\na\n'),'a\nb\n');
  assert.equal(t.diffText('a\rb','a\r\nc'),'  a\n- b\n+ c');
});
test('camel case capitalizes supplementary Unicode letters',()=>{
  assert.equal(t.changeCase('hello 𐐨world','camel'),'hello𐐀world');
});
