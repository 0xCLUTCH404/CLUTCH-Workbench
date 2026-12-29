const encoder = new TextEncoder();
const decoder = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });
const max = 250_000;
export const limit = input => { if (typeof input !== 'string' || input.length > max) throw new Error('Text is limited to 250,000 characters.'); return input; };
const pretty = value => JSON.stringify(value, null, 2);
export function base64Encode(text) { const bytes=encoder.encode(limit(text)); let binary=''; for(let i=0;i<bytes.length;i+=8192) binary+=String.fromCharCode(...bytes.subarray(i,i+8192)); return btoa(binary); }
export function base64Decode(text) { return decoder.decode(Uint8Array.from(atob(limit(text).replace(/\s/g,'')), c=>c.charCodeAt(0))); }
function b64url(text) { if(!/^[A-Za-z0-9_-]+$/.test(text)) throw new Error('Invalid Base64URL segment.'); return base64Decode(text.replace(/-/g,'+').replace(/_/g,'/').padEnd(Math.ceil(text.length/4)*4,'=')); }
export function inspectJwt(text) {const parts=limit(text).trim().split('.'); if(parts.length!==3)throw new Error('Expected three JWT segments.'); const header=JSON.parse(b64url(parts[0])), payload=JSON.parse(b64url(parts[1])); if(!header||typeof header!=='object'||Array.isArray(header)||!payload||typeof payload!=='object'||Array.isArray(payload))throw new Error('JWT header and payload must be JSON objects.'); return pretty({warning:'Decoded only. Signature, issuer and validity have NOT been verified.',header,payload});}
function validateDelimiter(delimiter){if(![',',';','\t'].includes(delimiter))throw new Error('Invalid delimiter.');}
export function parseCsv(text, delimiter=',') {
  limit(text); validateDelimiter(delimiter);
  if(text.startsWith('\uFEFF'))text=text.slice(1);
  const rows=[]; let row=[], field='', quoted=false, closed=false;
  const push=()=>{row.push(field);field='';closed=false;};const end=()=>{push();rows.push(row);row=[];};
  for(let i=0;i<text.length;i++){const c=text[i];if(quoted){if(c==='"'){if(text[i+1]==='"'){field+='"';i++;}else{quoted=false;closed=true;}}else field+=c;continue;}
    if(c===delimiter){push();continue;} if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;end();continue;} if(closed)throw new Error('Unexpected text after a closing quote.');
    if(c==='"'){if(field)throw new Error('Unexpected quote in an unquoted field.');quoted=true;}else field+=c;
  }
  if(quoted)throw new Error('Unclosed quoted field.'); if(row.length||field||closed)end(); return rows;
}
// Prevent a small sparse CSV/JSON input from expanding into an enormous table.
const maxTableOutput = 1_000_000;
function tableWriter() {
  const parts=[]; let size=0;
  return { add(part) { size+=part.length; if(size>maxTableOutput)throw new Error('Table output is limited to 1,000,000 characters.');parts.push(part); }, result:()=>parts.join('') };
}
export function csvToJson(text,delimiter=',') {
  const [heads,...rows]=parseCsv(text,delimiter);
  if(!heads?.length||heads.some(x=>!x.trim())||new Set(heads).size!==heads.length)throw new Error('CSV needs unique, nonempty column headers.');
  if(!rows.length)return '[]';
  const out=tableWriter();out.add('[\n');
  for(const [i,row] of rows.entries()) {
    if(row.length!==heads.length)throw new Error(`Row ${i+2} has ${row.length} fields; expected ${heads.length}.`);
    if(i)out.add(',\n');
    out.add(pretty(Object.fromEntries(heads.map((h,j)=>[h,row[j]]))).replace(/^/gm,'  '));
  }
  out.add('\n]');return out.result();
}
export function jsonToCsv(text,delimiter=',') {
  validateDelimiter(delimiter);const rows=JSON.parse(limit(text));
  if(!Array.isArray(rows)||!rows.every(r=>r&&typeof r==='object'&&!Array.isArray(r)))throw new Error('Expected a JSON array of objects.');
  const headings=[...new Set(rows.flatMap(r=>Object.keys(r)))];
  const cell=x=>{let s=x===null||x===undefined?'':typeof x==='object'?JSON.stringify(x):String(x);if(/^[\s]*[=+@-]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';};
  const out=tableWriter();
  out.add(headings.map(cell).join(delimiter));
  for(const row of rows) {
    out.add('\r\n');
    for(const [i,h] of headings.entries()){if(i)out.add(delimiter);out.add(cell(Object.hasOwn(row,h)?row[h]:null));}
  }
  return out.result();
}
export async function hashText(text,algorithm='SHA-256'){const bytes=await crypto.subtle.digest(algorithm,encoder.encode(limit(text)));return Array.from(new Uint8Array(bytes), x=>x.toString(16).padStart(2,'0')).join('');}
export async function hashBytes(bytes,algorithm='SHA-256'){if(bytes.byteLength>50*1024*1024)throw new Error('File limit is 50 MiB.');return Array.from(new Uint8Array(await crypto.subtle.digest(algorithm,bytes)),x=>x.toString(16).padStart(2,'0')).join('');}
function randomIndex(n){const range=2**32-(2**32%n), arr=new Uint32Array(1);do{crypto.getRandomValues(arr);}while(arr[0]>=range);return arr[0]%n;}
export function password(length=24,mode='all'){length=Number(length);if(!Number.isInteger(length)||length<12||length>128)throw new Error('Choose a length from 12 to 128.');const sets={all:'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*_-+=?',alnum:'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'};const alphabet=sets[mode];if(!alphabet)throw new Error('Unknown character set.');return Array.from({length},()=>alphabet[randomIndex(alphabet.length)]).join('');}
export function generateUuids(n=5){n=Number(n);if(!Number.isInteger(n)||n<1||n>100)throw new Error('Choose 1–100 UUIDs.');return Array.from({length:n},()=>crypto.randomUUID()).join('\n');}
export function timestamp(text,mode='auto'){
  const raw=limit(text).trim();
  if(!raw)throw new Error('Enter an ISO date or Unix timestamp.');
  const numeric=/^-?\d+(?:\.\d+)?$/.test(raw);
  if(!['auto','seconds','milliseconds'].includes(mode))throw new Error('Unknown timestamp mode.');
  if(mode!=='auto'&&!numeric)throw new Error('Enter a numeric Unix timestamp.');
  const v=numeric?Number(raw):0;
  const seconds=mode==='seconds'||(mode==='auto'&&Math.abs(v)<1e11);
  const date=numeric?new Date(seconds?v*1000:v):new Date(raw);
  if(!Number.isFinite(date.getTime()))throw new Error('Invalid date or timestamp.');
  return pretty({iso:date.toISOString(),unix_seconds:Math.floor(date.getTime()/1000),unix_milliseconds:date.getTime(),utc:date.toUTCString()});
}
export function inspectUrl(text){const u=new URL(limit(text).trim());if(!['http:','https:'].includes(u.protocol))throw new Error('Enter an HTTP or HTTPS URL.');const pairs=[...u.searchParams.entries()];return pretty({origin:u.origin,scheme:u.protocol,hostname:u.hostname,port:u.port||'(default)',pathname:u.pathname,parameters:pairs,fragment:u.hash,credentials_present:!!(u.username||u.password),note:'Parsed locally; no network request was performed.'});}
export function redact(text){return limit(text).replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi,'[EMAIL]').replace(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g,m=>m.split('.').every(x=>Number(x)<=255)?'[IP]':m).replace(/\b(?:ghp_|github_pat_|sk-)[A-Za-z0-9_-]{12,}\b/g,'[TOKEN]').replace(/(?:\+\d{1,3}[ .-]?)?(?:\(\d{2,4}\)|\d{2,4})(?:[ .-]\d{2,4}){2,4}\b/g,'[PHONE?]');}
export function textStats(text){limit(text);return pretty({characters:[...text].length,utf8_bytes:encoder.encode(text).length,words:text.trim()?text.trim().split(/\s+/u).length:0,lines:text?text.split(/\r\n|\r|\n/).length:0,reading_minutes_at_200_wpm:Number(((text.trim()?text.trim().split(/\s+/u).length:0)/200).toFixed(2))});}
export function changeCase(text,mode='lower'){limit(text);if(mode==='lower')return text.toLowerCase();if(mode==='upper')return text.toUpperCase();const words=text.replace(/([a-z0-9])([A-Z])/g,'$1 $2').trim().split(/[^\p{L}\p{N}]+/u).filter(Boolean).map(w=>w.toLowerCase());if(mode==='snake')return words.join('_');if(mode==='kebab')return words.join('-');if(mode==='camel')return words.map((w,i)=>i?w.replace(/^./u, first=>first.toUpperCase()):w).join('');throw new Error('Unknown case.');}
export function diffText(a,b){const x=limit(a).split(/\r\n|\r|\n/),y=limit(b).split(/\r\n|\r|\n/);if(x.length*y.length>250_000)throw new Error('Diff limited to 250,000 line pairs.');const dp=Array.from({length:x.length+1},()=>new Uint32Array(y.length+1));for(let i=x.length-1;i>=0;i--)for(let j=y.length-1;j>=0;j--)dp[i][j]=x[i]===y[j]?1+dp[i+1][j+1]:Math.max(dp[i+1][j],dp[i][j+1]);let i=0,j=0;const out=[];while(i<x.length||j<y.length){if(i<x.length&&j<y.length&&x[i]===y[j]){out.push('  '+x[i]);i++;j++;}else if(j===y.length||(i<x.length&&dp[i+1][j]>=dp[i][j+1]))out.push('- '+x[i++]);else out.push('+ '+y[j++]);}return out.join('\n');}
export function colorConvert(text){
  const t=limit(text).trim();
  let r,g,b;
  const hex=t.match(/^#?([\da-f]{3}|[\da-f]{6})$/i);
  const rgb=t.match(/^rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/i);
  const hsl=t.match(/^hsl\(\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))(?:deg)?\s*,\s*(\d+(?:\.\d+)?)%\s*,\s*(\d+(?:\.\d+)?)%\s*\)$/i);
  if(hex){
    let h=hex[1];if(h.length===3)h=[...h].map(c=>c+c).join('');
    [r,g,b]=h.match(/../g).map(x=>parseInt(x,16));
  }else if(rgb){
    [r,g,b]=rgb.slice(1).map(Number);
    if([r,g,b].some(x=>x>255))throw new Error('RGB values must be 0–255.');
  }else if(hsl){
    const [h,s,l]=hsl.slice(1).map(Number);
    if(!Number.isFinite(h)||s>100||l>100)throw new Error('HSL saturation and lightness must be 0–100%.');
    const hue=((h%360)+360)%360; const sat=s/100, light=l/100;
    const a=sat*Math.min(light,1-light);
    const channel=n=>{const k=(n+hue/30)%12;return Math.round(255*(light-a*Math.max(-1,Math.min(k-3,9-k,1))));};
    [r,g,b]=[channel(0),channel(8),channel(4)];
  }else throw new Error('Enter #RGB, #RRGGBB, rgb(r, g, b) or hsl(h, s%, l%).');
  const [R,G,B]=[r,g,b].map(x=>x/255);
  const hi=Math.max(R,G,B),lo=Math.min(R,G,B),d=hi-lo,l=(hi+lo)/2;
  let h=0,s=0;
  if(d){s=d/(1-Math.abs(2*l-1));h=hi===R?((G-B)/d+6)%6:hi===G?(B-R)/d+2:(R-G)/d+4;h*=60;}
  return pretty({hex:'#'+[r,g,b].map(x=>x.toString(16).padStart(2,'0')).join(''),rgb:`rgb(${r}, ${g}, ${b})`,hsl:`hsl(${Math.round(h)}, ${Math.round(s*100)}%, ${Math.round(l*100)}%)`});
}
export function escapeHtml(text,mode='encode'){
  limit(text);
  const chars={'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'};
  if(mode==='encode')return text.replace(/[&<>"']/g,c=>chars[c]);
  if(mode!=='decode')throw new Error('Unknown HTML entity mode.');
  const named={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:'\u00A0'};
  return text.replace(/&(amp|lt|gt|quot|apos|nbsp|#\d+|#[xX][0-9a-fA-F]+);/g,(entity,name)=>{
    if(!name.startsWith('#'))return named[name];
    const hex=/^#[xX]/.test(name);
    const code=Number.parseInt(name.slice(hex?2:1),hex?16:10);
    if(!Number.isInteger(code)||code===0||code>0x10FFFF||(code>=0xD800&&code<=0xDFFF))return entity;
    return String.fromCodePoint(code);
  });
}
export function hexConvert(text,mode='encode'){limit(text);if(mode==='encode')return Array.from(encoder.encode(text),b=>b.toString(16).padStart(2,'0')).join(' ');const h=text.replace(/\s+/g,'');if(h.length%2||!/^[a-f0-9]*$/i.test(h))throw new Error('Enter complete hexadecimal bytes.');return decoder.decode(Uint8Array.from(h.match(/../g)||[],x=>parseInt(x,16)));}
export function uniqueLines(text,mode='unique'){const a=limit(text).split(/\r\n|\r|\n/);if(mode==='sort')return a.sort((x,y)=>x.localeCompare(y)).join('\n');if(mode==='nonempty')return a.filter(x=>x.trim()).join('\n');return [...new Set(a)].join('\n');}
export function units(text,conversion='m-km'){const raw=limit(text).trim();const n=Number(raw);if(!raw||!Number.isFinite(n))throw new Error('Enter a finite number.');const f={'m-km':x=>x/1000,'km-mi':x=>x/1.609344,'mi-km':x=>x*1.609344,'c-f':x=>x*9/5+32,'f-c':x=>(x-32)*5/9,'mb-mib':x=>x*1e6/1048576,'mib-mb':x=>x*1048576/1e6,'kg-lb':x=>x/0.45359237,'lb-kg':x=>x*0.45359237};if(!f[conversion])throw new Error('Unknown unit conversion.');const result=f[conversion](n);if(!Number.isFinite(result))throw new Error('Result is outside the supported range.');return String(Number(result.toPrecision(12)));}
export const categories=[{id:'data',label:'Data & formatting'},{id:'security',label:'Privacy & security'},{id:'text',label:'Text utilities'},{id:'convert',label:'Converters'}];
const opt=(label,values)=>({label,values});
export const tools=[
{id:'json',name:'JSON formatter',category:'data',description:'Format, validate or compact structured JSON.',example:'{"project":"CLUTCH","local":true,"tools":["JSON","Hash"]}',option:opt('Mode',[['pretty','Format'],['minify','Minify']]),run:(x,o)=>o==='minify'?JSON.stringify(JSON.parse(limit(x))):pretty(JSON.parse(limit(x)))},
{id:'csv',name:'CSV → JSON',category:'data',description:'Turn spreadsheets into structured JSON.',example:'name,role\nAlex,developer\nSam,designer',option:opt('Delimiter',[[',','Comma'],[';','Semicolon'],['\t','Tab']]),run:csvToJson},
{id:'jsoncsv',name:'JSON → CSV',category:'data',description:'Export arrays of objects into spreadsheet-ready CSV.',example:'[{"name":"Alex","role":"developer"},{"name":"Sam","role":"designer"}]',option:opt('Delimiter',[[',','Comma'],[';','Semicolon'],['\t','Tab']]),run:jsonToCsv},
{id:'urlinspect',name:'URL inspector',category:'data',description:'Break a link into its components without visiting it.',example:'https://example.com/search?q=hello&lang=en#results',run:inspectUrl},
{id:'regex',name:'Regex tester',category:'data',description:'Test regular expressions in an isolated worker.',example:'Contact: hello@example.com or support@example.org',secondary:{label:'Pattern',example:'[\\w.-]+@[\\w.-]+\\.[a-z]+'},option:opt('Flags',[['g','Global'],['gi','Global, ignore case'],['gm','Global, multiline'],['gim','Global, ignore case, multiline']]),worker:true},
{id:'sha',name:'Hash generator',category:'security',description:'Compute SHA digests of text or local files.',example:'Hello Workbench',option:opt('Algorithm',[['SHA-256','SHA-256'],['SHA-384','SHA-384'],['SHA-512','SHA-512']]),file:true,run:hashText},
{id:'password',name:'Password generator',category:'security',description:'Create random passwords with browser cryptography.',noInput:true,number:{label:'Length',value:24,min:12,max:128},option:opt('Characters',[['all','Letters, digits & symbols'],['alnum','Letters & digits']]),run:(_,o,n)=>password(n,o)},
{id:'jwt',name:'JWT inspector',category:'security',description:'Decode token claims locally; never verifies signatures.',example:'eyJhbGciOiJub25lIn0.eyJzdWIiOiJkZW1vIiwiaWF0IjowfQ.',warning:'Inspection only. Never treat decoded claims as trusted or authenticated.',run:inspectJwt},
{id:'redact',name:'Sensitive data masker',category:'security',description:'Mask common email, IP, token and phone patterns.',example:'Email hello@example.com; IP 192.0.2.1; phone +33 1 23 45 67 89',warning:'Heuristic only. Review output manually before sharing. Not a complete anonymizer.',run:redact},
{id:'uuid',name:'UUID generator',category:'security',description:'Generate batches of random v4 identifiers.',noInput:true,number:{label:'Count',value:5,min:1,max:100},run:(_,__,n)=>generateUuids(n)},
{id:'stats',name:'Text statistics',category:'text',description:'Count words, characters, bytes and reading time.',example:'Stay curious. Build something useful.',run:textStats},
{id:'case',name:'Case converter',category:'text',description:'Transform text into snake, kebab, camel and more.',example:'Hello Workbench',option:opt('Style',[['lower','lowercase'],['upper','UPPERCASE'],['snake','snake_case'],['kebab','kebab-case'],['camel','camelCase']]),run:changeCase},
{id:'diff',name:'Text comparison',category:'text',description:'Find added and removed lines across two texts.',example:'One\nTwo\nThree',secondary:{label:'Modified text',example:'One\nTwo updated\nThree\nFour'},run:(x,o,y)=>diffText(x,y)},
{id:'lines',name:'Line organizer',category:'text',description:'Deduplicate, sort or remove empty lines.',example:'banana\napple\nbanana\n\npear',option:opt('Mode',[['unique','Remove duplicates'],['sort','Sort lines'],['nonempty','Remove empty lines']]),run:uniqueLines},
{id:'base64',name:'Base64 converter',category:'convert',description:'Encode and decode UTF-8 text.',example:'Bonjour, monde! 🌍',option:opt('Mode',[['encode','Encode'],['decode','Decode']]),run:(x,o)=>o==='encode'?base64Encode(x):base64Decode(x)},
{id:'urlcode',name:'URL encoder',category:'convert',description:'Escape and unescape URI components.',example:'hello world + café',option:opt('Mode',[['encode','Encode component'],['decode','Decode component']]),run:(x,o)=>o==='encode'?encodeURIComponent(limit(x)):decodeURIComponent(limit(x))},
{id:'hex',name:'Hex converter',category:'convert',description:'Convert UTF-8 strings to hex bytes and back.',example:'CLUTCH',option:opt('Mode',[['encode','Encode'],['decode','Decode']]),run:hexConvert},
{id:'timestamp',name:'Timestamp converter',category:'convert',description:'Convert ISO dates and Unix seconds or milliseconds.',example:'2026-01-01T00:00:00Z',examples:{seconds:'1767225600',milliseconds:'1767225600000'},option:opt('Input unit',[['auto','Auto / ISO date'],['seconds','Unix seconds'],['milliseconds','Unix milliseconds']]),run:timestamp},
{id:'color',name:'Color converter',category:'convert',description:'Translate colors between HEX, RGB and HSL.',example:'#ff3e47',run:colorConvert},
{id:'html',name:'HTML entities',category:'convert',description:'Escape or decode common HTML entities.',example:'<h1>Hello & welcome</h1>',option:opt('Mode',[['encode','Escape'],['decode','Unescape']]),run:escapeHtml},
{id:'units',name:'Unit converter',category:'convert',description:'Convert distances, temperatures, data sizes and weight.',example:'100',option:opt('Conversion',[['m-km','Meters → kilometers'],['km-mi','Kilometers → miles'],['mi-km','Miles → kilometers'],['c-f','Celsius → Fahrenheit'],['f-c','Fahrenheit → Celsius'],['mb-mib','MB → MiB'],['mib-mb','MiB → MB'],['kg-lb','Kilograms → pounds'],['lb-kg','Pounds → kilograms']]),run:units},
];
