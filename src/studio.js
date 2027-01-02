/** Local-only Studio report inspection and explicit-key comparison. No persistence or I/O except digest. */
export const STUDIO_MAX_BYTES=8*1024*1024;
const MAX_ROWS=20000,MAX_EDGES=20000;
const FIELDS=['schema','title','columns','rows','metrics','chart','notes','edges','metadata'];
const own=(o,k)=>Object.hasOwn(o,k);
const plain=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const fail=(message)=>{throw new Error(message)};
const validUnicode=s=>!/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/u.test(s);

// Compare normalized decimal literals before allowing browser numeric conversion.
// This rejects silently rounded fractions and underflow as well as unsafe integers.
function decimalIdentity(literal){
  const m=/^(-?)([0-9]+)(?:\.([0-9]+))?(?:[eE]([+-]?[0-9]+))?$/.exec(literal);
  if(!m)return null;
  let digits=(m[2]+(m[3]||'')).replace(/^0+/,'');
  if(!digits)return '0';
  const power=Number(m[4]||0)-(m[3]?.length||0);
  if(!Number.isSafeInteger(power))return null;
  const trimmed=digits.replace(/0+$/,'');
  return m[1]+trimmed+'e'+(power+digits.length-trimmed.length);
}

// JSON.parse alone silently accepts duplicate object properties. This parser checks
// every object, uses null-prototype records, and bounds nesting and total values.
function strictJSON(input){
  let i=0,nodes=0;
  const number=/-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/y;
  const skip=()=>{while(i<input.length&&/[ \n\r\t]/.test(input[i]))i++};
  function string(){
    if(input[i++]!=='"')fail('Invalid JSON string.');
    const start=i-1;
    while(i<input.length){
      const ch=input[i++];
      if(ch==='\\'){i++;continue}
      if(ch==='"'){
        let result;try{result=JSON.parse(input.slice(start,i))}catch{fail('Invalid JSON string.')}
        if(!validUnicode(result))fail('Invalid Unicode in JSON.');
        return result;
      }
    }
    fail('Unterminated JSON string.');
  }
  function value(depth=0){
    if(depth>12||++nodes>1000000)fail('JSON complexity limit exceeded.');
    skip();const ch=input[i];
    if(ch==='"')return string();
    if(ch==='{'||ch==='['){
      i++;skip();const object=ch==='{',end=object?'}':']',result=object?Object.create(null):[];
      if(input[i]===end){i++;return result}
      for(;;){
        skip();
        if(object){const key=string();if(own(result,key))fail('Duplicate JSON object key.');skip();if(input[i++]!==':')fail('Expected JSON colon.');result[key]=value(depth+1);}
        else result.push(value(depth+1));
        skip();if(input[i]===end){i++;return result}if(input[i++]!==',')fail('Expected JSON separator.');
      }
    }
    for(const [literal,v] of [['true',true],['false',false],['null',null]]){
      if(input.startsWith(literal,i)){i+=literal.length;return v;}
    }
    number.lastIndex=i;const match=number.exec(input);
    if(match){i=number.lastIndex;const token=match[0],v=Number(token);if(token.length>128||!Number.isFinite(v)||(Number.isInteger(v)&&!Number.isSafeInteger(v))||decimalIdentity(token)!==decimalIdentity(String(v)))fail('Numeric value exceeds exact browser range.');return v}
    fail('Invalid JSON value.');
  }
  const doc=value();skip();if(i!==input.length)fail('Unexpected trailing JSON data.');return doc;
}
// Studio's Python validator counts Unicode code points, not UTF-16 code units.
function exceedsCodePoints(value,max){
  if(value.length<=max)return false;
  let count=0;for(const _ of value){if(++count>max)return true;}
  return false;
}
function text(value,label,max,{empty=false,control=true}={}){
  if(typeof value!=='string'||exceedsCodePoints(value,max)||(!empty&&!value.trim())||!validUnicode(value)||(!control&&/[\x00-\x1f\x7f]/.test(value)))fail('Invalid '+label+'.');
}
function list(value,label,max){if(!Array.isArray(value)||value.length>max)fail('Invalid '+label+' (limit '+max+').');return value}
function object(value,label,max){if(!plain(value)||Object.keys(value).length>max)fail('Invalid '+label+'.');return value}
function content(value,depth=0){
  if(value===null||typeof value==='boolean'||typeof value==='number')return;
  if(typeof value==='string'){text(value,'cell value',16384,{empty:true});return;}
  if(depth>=3)fail('Report value nesting limit exceeded.');
  if(Array.isArray(value)){for(const item of list(value,'nested array',128))content(item,depth+1);return;}
  for(const [k,v] of Object.entries(object(value,'nested object',128))){text(k,'property',160,{control:false});content(v,depth+1);}
}
export function parseStudioReport(bytes){
  if(!(bytes instanceof Uint8Array)||!bytes.length||bytes.length>STUDIO_MAX_BYTES)fail('Choose a UTF-8 JSON report of at most 8 MiB.');
  let raw;try{raw=new TextDecoder('utf-8',{fatal:true}).decode(bytes)}catch{fail('Invalid UTF-8.')}
  const doc=strictJSON(raw);
  if(!plain(doc)||Object.keys(doc).length!==FIELDS.length||!FIELDS.every(k=>own(doc,k))||doc.schema!=='clutch-report/v1')fail('Expected the complete clutch-report/v1 format.');
  text(doc.title,'title',240,{control:false});
  const columns=list(doc.columns,'columns',40);
  if(!columns.length||new Set(columns).size!==columns.length)fail('Columns must be nonempty and unique.');
  columns.forEach(c=>text(c,'column',160,{control:false}));
  const names=new Set(columns);
  for(const row of list(doc.rows,'rows',MAX_ROWS)){
    for(const [k,v] of Object.entries(object(row,'row',40))){if(!names.has(k))fail('Undeclared row column.');content(v)}
  }
  for(const [k,v] of Object.entries(object(doc.metrics,'metrics',128))){text(k,'metric key',160,{control:false});content(v);}
  for(const [k,v] of Object.entries(object(doc.chart,'chart',128))){text(k,'chart label',512,{empty:true});if(!Number.isSafeInteger(v)||v<0)fail('Chart counts must be nonnegative integers.');}
  for(const n of list(doc.notes,'notes',128))text(n,'note',4096,{empty:true});
  for(const edge of list(doc.edges,'edges',MAX_EDGES)){
    if(!Array.isArray(edge)||edge.length!==3)fail('Invalid relationship edge.');
    edge.forEach(v=>text(v,'relationship field',1000,{control:false}));
  }
  content(object(doc.metadata,'metadata',128));
  return doc;
}

export async function inspectStudioReport(bytes){
  const report=parseStudioReport(bytes);
  if(!globalThis.crypto?.subtle)fail('SHA-256 requires a secure browser context.');
  const digest=await globalThis.crypto.subtle.digest('SHA-256',bytes);
  return {report,sha256:Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join(''),bytes:bytes.byteLength};
}
function canonical(value){
  if(Array.isArray(value))return '['+value.map(canonical).join(',')+']';
  if(plain(value))return '{'+Object.keys(value).sort().map(k=>JSON.stringify(k)+':'+canonical(value[k])).join(',')+'}';
  return JSON.stringify(value);
}
function rowIndex(report,keys){
  const index=new Map();
  report.rows.forEach((row,i)=>{
    const parts=keys.map(k=>{
      if(!own(row,k)||row[k]===null||typeof row[k]==='object'||(typeof row[k]==='string'&&!row[k].trim()))fail('Every selected key must be a nonempty scalar in every row.');
      return row[k];
    });
    const key=canonical(parts);
    if(index.has(key))fail('Duplicate selected key; choose a different key or more columns.');
    index.set(key,{row,number:i+1});
  });
  return index;
}
export function compareStudioReports(before,after,keys){
  if(!Array.isArray(keys)||keys.length<1||keys.length>3||new Set(keys).size!==keys.length||
     keys.some(k=>!before.columns.includes(k)||!after.columns.includes(k)))fail('Select one to three distinct shared key columns.');
  if(before.columns.length!==after.columns.length||before.columns.some(c=>!after.columns.includes(c)))fail('Report column sets differ; comparison requires the same columns.');
  const old=rowIndex(before,keys),fresh=rowIndex(after,keys),changes=[],counts={Added:0,Removed:0,Modified:0,Unchanged:0};
  for(const key of new Set([...old.keys(),...fresh.keys()])){
    const a=old.get(key),b=fresh.get(key);
    const changed=a&&b?before.columns.filter(c=>own(a.row,c)!==own(b.row,c)||(own(a.row,c)&&canonical(a.row[c])!==canonical(b.row[c]))):[];
    const status=!a?'Added':!b?'Removed':changed.length?'Modified':'Unchanged';
    counts[status]++;
    changes.push({key,status,before:a?.number??null,after:b?.number??null,changed_columns:changed});
  }
  return {counts,changes};
}

/** Resolve one comparison result on demand, retaining absence and JSON types. */
export function describeStudioChange(before,after,change){
  function resolve(report,number){
    if(number===null)return null;
    if(!Number.isInteger(number)||number<1||number>report.rows.length)fail('Invalid comparison row number.');
    return report.rows[number-1];
  }
  const a=resolve(before,change.before),b=resolve(after,change.after);
  const cell=(row,column)=>row&&own(row,column)?{present:true,value:row[column]}:{present:false};
  const columns=a&&b?change.changed_columns:(a?before.columns:after.columns).filter(c=>(a&&own(a,c))||(b&&own(b,c)));
  return columns.map(column=>({column,before:cell(a,column),after:cell(b,column)}));
}

/** Optional expected digest is independently supplied by the operator. */
export function verifyStudioDigest(actual,expected){
  if(typeof actual!=='string'||!/^[a-f0-9]{64}$/i.test(actual))fail('Invalid computed SHA-256.');
  if(typeof expected!=='string'||!/^[a-f0-9]{64}$/i.test(expected.trim()))fail('Expected SHA-256 must contain exactly 64 hexadecimal characters.');
  return actual.toLowerCase()===expected.trim().toLowerCase();
}

/** Original one-based row numbers survive filtering. */
export function searchStudioRows(report,query=''){
  const q=query.trim().toLowerCase();
  return report.rows.map((row,i)=>({row,number:i+1})).filter(({row,number})=>
    !q||String(number)===q||Object.entries(row).some(([k,v])=>k.toLowerCase().includes(q)||String(typeof v==='string'?v:JSON.stringify(v)).toLowerCase().includes(q)));
}

/** Compare 2 or 3 ordered snapshots without silently conflating distinct intervals. */
export function compareStudioTimeline(reports,keys){
  if(!Array.isArray(reports)||reports.length<2||reports.length>3)fail('Choose two or three reports.');
  const pairs=reports.length===2?[[0,1]]:[[0,1],[1,2],[0,2]];
  return pairs.map(([from,to])=>({
    from,to,...compareStudioReports(reports[from],reports[to],keys),
    changed_sections:['title','metrics','chart','notes','edges','metadata'].filter(k=>canonical(reports[from][k])!==canonical(reports[to][k]))
  }));
}
