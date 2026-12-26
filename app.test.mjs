import test from 'node:test';
import assert from 'node:assert/strict';
import {handler} from './src/handler.mjs';

const event=(method,path,body)=>({version:'2.0',rawPath:path,requestContext:{http:{method}},body});
const split=(amount,people)=>handler(event('POST','/api/split',JSON.stringify({amount,people})));
test('the AWS root route serves the form',async()=>{
  const r=await handler(event('GET','/'));
  assert.equal(r.statusCode,200);assert.match(r.body,/<form>/);assert.match(r.body,/\/api\/split/);
});
test('Rs 100 between three people preserves all paise',async()=>{
  assert.deepEqual(JSON.parse((await split('100',3)).body).sharesPaise,[3334,3333,3333]);
});
test('the largest and smallest shares differ by at most one paisa',async()=>{
  for(let n=2;n<=20;n++) for(const value of [n,99,123450,999999999]){
    const price=Math.floor(value/100)+'.'+String(value%100).padStart(2,'0');
    const r=await split(price,n);
    const {sharesPaise:a}=JSON.parse(r.body);
    assert.equal(a.length,n);
    assert.equal(a.reduce((x,y)=>x+y),value);
    assert.ok(Math.max(...a)-Math.min(...a)<=1);
  }
});
test('rejects extra decimals, invalid amounts and invalid headcounts',async()=>{
  for(const [amount,n] of [['0.01',2],['10.002',3],['500',1],['500',21],['100',2.5],['-1',2],['1e3',4],[null,2]]){
    assert.equal((await split(amount,n)).statusCode,400);
  }
});
test('handles bad requests without echoing contents',async()=>{
  const bad=await handler(event('POST','/api/split','private'));
  assert.equal(bad.statusCode,400);assert.doesNotMatch(bad.body,/private/);
  assert.equal((await handler(event('GET','/api/split'))).statusCode,405);
  assert.equal((await handler(event('GET','/other'))).statusCode,404);
});
