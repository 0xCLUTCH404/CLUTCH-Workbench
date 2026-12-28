import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { tools, categories } from '../src/tools.js';
import { toolIconIds,categoryIconIds,iconFiles,iconPath } from '../src/icons.js';

test('every tool and category has exactly one local artwork asset', () => {
  assert.deepEqual(new Set(toolIconIds),new Set(tools.map(t=>t.id)));
  assert.deepEqual(new Set(categoryIconIds),new Set(categories.map(c=>'category-'+c.id)));
  assert.equal(new Set(iconFiles).size,25);
  assert.throws(()=>iconPath('../private'));
});

test('each custom icon is a distinct valid WebP asset and is precached', async () => {
  const sw = await readFile(new URL('../sw.js',import.meta.url),'utf8');
  const bytes = await Promise.all(iconFiles.map(async path=>{
    const data=await readFile(new URL('../'+path,import.meta.url));
    assert.equal(data.toString('ascii',0,4),'RIFF',path);
    assert.equal(data.toString('ascii',8,12),'WEBP',path);
    assert.ok(data.length>100,path);
    assert.ok(sw.includes("'./"+path+"'"),path);
    return data.toString('base64');
  }));
  assert.equal(new Set(bytes).size,25);
  assert.ok(sw.includes("'./src/icons.js'"));
});

test('both app icon sizes contain valid PNG data',async()=>{
  for(const [path,size] of [['icon.png',512],['icon-192.png',192]]){
    const data=await readFile(new URL('../'+path,import.meta.url));
    assert.equal(data.toString('hex',0,8),'89504e470d0a1a0a');
    assert.equal(data.readUInt32BE(16),size);
    assert.equal(data.readUInt32BE(20),size);
  }
});
