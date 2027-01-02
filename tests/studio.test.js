import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {parseStudioReport,inspectStudioReport,compareStudioReports,compareStudioTimeline,describeStudioChange,searchStudioRows,verifyStudioDigest,STUDIO_MAX_BYTES} from '../src/studio.js';

const encode=s=>new TextEncoder().encode(s);
const fixture=(rows=[],extra={})=>({schema:'clutch-report/v1',title:'Studio report 🌍',columns:['id','value'],rows,metrics:{total:rows.length},chart:{},notes:[],edges:[],metadata:{},...extra});
const parse=(rows,extra)=>parseStudioReport(encode(JSON.stringify(fixture(rows,extra))));
test('detail resolves original row indexes, typed values and absent fields',()=>{
  const before=parse([{id:1,value:null},{id:2,value:'removed'},{id:4,value:'same'}]);
  const after=parse([{id:4,value:'same'},{id:1},{id:3,value:{nested:['new',false,0]}}]);
  const {changes}=compareStudioReports(before,after,['id']);
  const by=status=>changes.find(x=>x.status===status);
  assert.deepEqual(describeStudioChange(before,after,by('Modified')),[{column:'value',before:{present:true,value:null},after:{present:false}}]);
  assert.deepEqual(describeStudioChange(before,after,by('Removed')),[{column:'id',before:{present:true,value:2},after:{present:false}},{column:'value',before:{present:true,value:'removed'},after:{present:false}}]);
  const added=describeStudioChange(before,after,by('Added'));
  assert.equal(added[0].after.value,3);assert.deepEqual(added[1].after.value.nested,['new',false,0]);
  assert.deepEqual(describeStudioChange(before,after,by('Unchanged')),[]);
  assert.throws(()=>describeStudioChange(before,after,{...by('Modified'),before:99}),/row/);
});
test('valid report preserves typed values and hashes exact UTF-8 bytes including BOM and CRLF',async()=>{
  const text='\ufeff'+JSON.stringify(fixture([{id:'α',value:{nested:['🌍',true,null,0]}}]),null,2).replaceAll('\n','\r\n');
  const bytes=encode(text),result=await inspectStudioReport(bytes);
  assert.equal(result.sha256,createHash('sha256').update(bytes).digest('hex'));
  assert.equal(result.bytes,bytes.length);assert.equal(result.report.title,'Studio report 🌍');
  assert.deepEqual(result.report.rows[0].value.nested,['🌍',true,null,0]);
});
test('reject duplicate keys, malformed UTF-8, surrogate and numeric precision loss',()=>{
  const base=JSON.stringify(fixture([{id:'one',value:1}]));
  for(const [text,pattern] of [
    [base.replace('"value":1','"value":1,"value":2'),/Duplicate/],
    [base.replace('"value":1','"value":{"a":1,"a":2}'),/Duplicate/],
    [base.replace('"value":1','"value":9007199254740993'),/range/],
    [base.replace('"value":1','"value":1e999'),/range/],
    [base.replace('"value":1','"value":"\\ud800"'),/Unicode/],
    [base+' {}',/trailing/],
  ]) assert.throws(()=>parseStudioReport(encode(text)),pattern);
  assert.throws(()=>parseStudioReport(Uint8Array.of(0xff)),/UTF-8/);
  assert.throws(()=>parseStudioReport(new Uint8Array(STUDIO_MAX_BYTES+1)),/8 MiB/);
});
test('strict schema, columns, caps, nesting, chart and edges',()=>{
  for(const [rows,extra,pattern] of [
    [[],{schema:'clutch-lab/v1'},/format/],
    [[],{extra:1},/format/],
    [[],{columns:[]},/Columns/],
    [[],{columns:['id','id']},/unique/],
    [[{unexpected:1}],{},/Undeclared/],
    [[{id:'one',value:{a:{b:{c:{d:1}}}}}],{},/nesting/],
    [[],{chart:{bad:-1}},/Chart/],
    [[],{edges:[['source','target']]},/edge/],
    [Array.from({length:20001},()=>({id:1})),{},/rows/],
  ]) assert.throws(()=>parse(rows,extra),pattern);
});
test('dangerous property names are only inert own data',()=>{
  const doc=parse([], {columns:['__proto__']});
  assert.equal(Object.getPrototypeOf(doc),null);
  const p=parseStudioReport(encode(JSON.stringify(fixture([],{columns:['__proto__']})).replace('"rows":[]','"rows":[{"__proto__":{"polluted":true}}]')));
  assert.equal(p.rows[0].__proto__.polluted,true);
  assert.equal({}.polluted,undefined);
});
test('row matching detects additions, removals, changes and unchanged despite ordering',()=>{
  const before=parse([{id:1,value:{b:2,a:1}},{id:2,value:null},{id:3,value:'old'},{id:'4',value:'text'}]);
  const after=parse([{id:3,value:'new'},{id:1,value:{a:1,b:2}},{id:4,value:'numeric'},{id:'4',value:'text'}],{columns:['value','id']});
  const result=compareStudioReports(before,after,['id']);
  assert.deepEqual(result.counts,{Added:1,Removed:1,Modified:1,Unchanged:2});
  assert.deepEqual(result.changes.find(x=>x.key==='[3]'),{key:'[3]',status:'Modified',before:3,after:1,changed_columns:['value']});
  assert.equal(result.changes.find(x=>x.key==='[1]').after,2);
});
test('match composite keys, distinguish missing from null, require unique nonempty scalar keys',()=>{
  const extra={columns:['id','group','value']};
  const a=parse([{id:1,group:'a'},{id:1,group:'b',value:0}],extra);
  const b=parse([{id:1,group:'b',value:0},{id:1,group:'a',value:null}],extra);
  assert.throws(()=>compareStudioReports(a,b,['id']),/Duplicate/);
  const result=compareStudioReports(a,b,['id','group']);
  assert.equal(result.counts.Modified,1);assert.equal(result.counts.Unchanged,1);
  assert.deepEqual(result.changes[0].changed_columns,['value']);
  for(const row of [{value:1},{id:' '},{id:null},{id:{a:1}}]) assert.throws(()=>compareStudioReports(parse([row]),parse([]),['id']),/nonempty scalar/);
  assert.throws(()=>compareStudioReports(a,b,['id','id']),/distinct/);
  assert.throws(()=>compareStudioReports(a,parse([]),['id']),/column sets/);
});

test('three snapshots distinguish interim changes, reversals and cumulative changes',()=>{
  const a=parse([{id:1,value:'original'},{id:2,value:'removed'},{id:3,value:'stable'}],{metadata:{scan:'a'}});
  const b=parse([{id:1,value:'changed'},{id:3,value:'stable'},{id:4,value:'added'}],{metadata:{scan:'b'}});
  const c=parse([{id:1,value:'original'},{id:2,value:'removed'},{id:4,value:'edited'}],{metadata:{scan:'c'}});
  const result=compareStudioTimeline([a,b,c],['id']);
  assert.deepEqual(result.map(x=>[x.from,x.to]),[[0,1],[1,2],[0,2]]);
  assert.deepEqual(result.map(x=>x.counts),[
    {Added:1,Removed:1,Modified:1,Unchanged:1},
    {Added:1,Removed:1,Modified:2,Unchanged:0},
    {Added:1,Removed:1,Modified:0,Unchanged:2}
  ]);
  assert.equal(result[2].changes.find(x=>x.key==='[1]').status,'Unchanged');
  assert.deepEqual(result[0].changed_sections,['metadata']);
  assert.throws(()=>compareStudioTimeline([a,b,parse([{id:1},{id:1}])],['id']),/Duplicate/);
  assert.throws(()=>compareStudioTimeline([a],['id']),/two or three/);
  assert.equal(compareStudioTimeline([a,a],['id'])[0].counts.Unchanged,3);
});
test('search retains original row references and matches full untruncated values',()=>{
  const report=parse([{id:1,value:'a'},{id:2,value:{nested:'MATCH'}},{id:3,value:'prefix'+ 'x'.repeat(300)+'TAIL'}]);
  assert.deepEqual(searchStudioRows(report,'match').map(x=>x.number),[2]);
  assert.deepEqual(searchStudioRows(report,'tail').map(x=>x.number),[3]);
  assert.deepEqual(searchStudioRows(report,'2').map(x=>x.number),[2]);
  assert.equal(searchStudioRows(report,'absent').length,0);
});
test('expected SHA-256 checks exact hex and accepts case-normalized values',()=>{
  const hash='ab'.repeat(32);
  assert.equal(verifyStudioDigest(hash,hash.toUpperCase()),true);
  assert.equal(verifyStudioDigest(hash,'0'.repeat(64)),false);
  assert.throws(()=>verifyStudioDigest(hash,'wrong'),/64 hexadecimal/);
});
test('reject silent decimal rounding and underflow; accept equivalent notation',()=>{
  const base=JSON.stringify(fixture([{id:'one',value:1}]));
  for(const token of ['1.0000000000000001','1e-999','0.10000000000000001','2.22507385850720140001e-308']){
    assert.throws(()=>parseStudioReport(encode(base.replace('"value":1','"value":'+token))),/range/);
  }
  for(const token of ['1.0000','1e0','0.10','1.25e-2','-0']){
    assert.equal(parseStudioReport(encode(base.replace('"value":1','"value":'+token))).rows[0].value===Number(token),true);
  }
});

test('matches Studio Unicode code-point length limits for non-BMP text',()=>{
  const title='🌍'.repeat(240);
  const value='🌍'.repeat(16384);
  assert.equal(parse([{id:'one',value}],{title}).title,title);
  assert.throws(()=>parse([],{title:title+'🌍'}),/Invalid title/);
  assert.throws(()=>parse([{id:'one',value:value+'🌍'}]),/Invalid cell value/);
});
