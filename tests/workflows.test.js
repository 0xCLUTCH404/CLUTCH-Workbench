import { test } from 'node:test';
import assert from 'node:assert/strict';
import { defaultStep, exportRecipe, importRecipe, MAX_RECIPE_BYTES, MAX_STEPS, MAX_SAVED, presets, readSavedWorkflows, runWorkflow, validateWorkflow, workflowTools } from '../src/workflows.js';
import { hashText } from '../src/tools.js';

test('workflow supports deterministic text-only tools and SHA text hashing',()=>{
  assert.equal(workflowTools.length,17);
  for(const id of ['regex','diff','password','uuid']) assert.throws(()=>defaultStep(id),/Unsupported/);
  assert.deepEqual(defaultStep('sha'),{tool:'sha',option:'SHA-256'});
});
test('workflow minifies JSON before hashing and reports each step',async()=>{
  const steps=[];
  const result=await runWorkflow('{ "demo": true }',presets[0].steps,{onStep:(i,name)=>steps.push([i,name])});
  assert.equal(result,await hashText('{"demo":true}'));
  assert.deepEqual(steps,[[0,'JSON formatter'],[1,'Hash generator']]);
});
test('workflow accepts Unicode and multiple uses of the same tool',async()=>{
  assert.equal(await runWorkflow('é 🌍', [{tool:'base64',option:'encode'},{tool:'base64',option:'decode'}]),'é 🌍');
  assert.equal(await runWorkflow('b\na\nb\n',presets[2].steps),'a\nb');
});
test('every preset produces output',async()=>{
  const samples=['{"a":1}','name,age\nSam,21','b\na\nb'];
  for (let i=0;i<presets.length;i++) assert.ok(await runWorkflow(samples[i],presets[i].steps));
});
test('validate configuration, reject unknown options, strip arbitrary data and cap saved recipes',()=>{
  assert.throws(()=>validateWorkflow([]));
  assert.throws(()=>validateWorkflow(Array(MAX_STEPS+1).fill(defaultStep())));
  assert.throws(()=>validateWorkflow([{tool:'base64',option:'arbitrary secret'}]));
  assert.throws(()=>validateWorkflow([{tool:'stats',option:'arbitrary secret'}]));
  assert.deepEqual(validateWorkflow([{...defaultStep(),input:'secret',output:'secret',extra:'secret'}]),[defaultStep()]);
  assert.deepEqual(readSavedWorkflows([null,[{tool:'unknown',option:''}],[defaultStep()]]),[[defaultStep()]]);
  assert.equal(readSavedWorkflows(Array(MAX_SAVED+1).fill([defaultStep()])).length,MAX_SAVED);
});
test('failed steps expose no input excerpts and do not run later steps',async()=>{
  const started=[];
  await assert.rejects(runWorkflow('PRIVATE DEMO INVALID JSON',presets[0].steps,{onStep:i=>started.push(i)}),e=>/Step 1 \(JSON formatter\)/.test(e.message)&&!e.message.includes('PRIVATE'));
  assert.deepEqual(started,[0]);
});
test('workflow enforces intermediate and final text limits',async()=>{
  const steps=[{tool:'base64',option:'encode'}];
  await assert.rejects(runWorkflow('x'.repeat(200000),steps),/250,000-character limit/);
  await assert.rejects(runWorkflow('x'.repeat(250001),steps),/250,000/);
});
test('workflow stops a cancelled sequence',async()=>{
  let stop=false;
  await assert.rejects(runWorkflow('a',presets[2].steps,{onStep:()=>{stop=true},cancelled:()=>stop}),/cancelled/);
});

test('portable recipes round trip each preset and export only allowed fields',()=>{
  for(const preset of presets) assert.deepEqual(importRecipe(exportRecipe(preset.steps)),preset.steps);
  const text=exportRecipe([{...defaultStep(),input:'PRIVATE',output:'PRIVATE'}]);
  assert.ok(!text.includes('PRIVATE'));
  assert.deepEqual(JSON.parse(text),{format:'clutch-workbench-workflow',version:1,steps:[defaultStep()]});
});
test('recipe imports reject malformed schemas without leaking data',()=>{
  const valid=JSON.parse(exportRecipe([defaultStep()]));
  for(const bad of [null, [], {...valid,version:'1'}, {...valid,version:2}, {...valid,format:'other'}, {...valid,input:'PRIVATE'}, {...valid,steps:[{...defaultStep(),input:'PRIVATE'}]}, {...valid,steps:[]}, {...valid,steps:[{tool:'unknown',option:''}]}, {...valid,steps:[{tool:'json',option:'PRIVATE'}]}]) {
    assert.throws(()=>importRecipe(JSON.stringify(bad)), e=>!e.message.includes('PRIVATE'));
  }
  assert.throws(()=>importRecipe('PRIVATE invalid JSON'),/Invalid recipe JSON/);
  assert.throws(()=>importRecipe('é'.repeat(MAX_RECIPE_BYTES/2+1)),/16 KiB/);
});


test('workflow Base64 roundtrip preserves a leading BOM',async()=>{
  const value='\uFEFFBonjour 🌍';
  assert.equal(await runWorkflow(value,[{tool:'base64',option:'encode'},{tool:'base64',option:'decode'}]),value);
});
