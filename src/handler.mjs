import {readFile} from 'node:fs/promises';

const headers = {
  'cache-control':'no-store',
  'x-content-type-options':'nosniff',
  'referrer-policy':'no-referrer'
};
const json=(statusCode,data)=>({statusCode,headers:{...headers,'content-type':'application/json; charset=utf-8'},body:JSON.stringify(data)});
export async function handler(event){
  const method=event.requestContext?.http?.method;
  if(method==='GET' && event.rawPath==='/'){
    return {statusCode:200,headers:{...headers,'content-type':'text/html; charset=utf-8'},
      body:await readFile(new URL('index.html',import.meta.url),'utf8')};
  }
  if(event.rawPath!=='/api/split')return json(404,{error:'Route not found.'});
  if(method!=='POST')return json(405,{error:'Use POST.'});
  if(typeof event.body!=='string' || event.body.length>1024)return json(400,{error:'Send a small JSON bill.'});
  let input;
  try{input=JSON.parse(event.isBase64Encoded?Buffer.from(event.body,'base64').toString('utf8'):event.body)}
  catch{return json(400,{error:'Invalid JSON.'})}
  const {amount,people}=input??{};
  if(typeof amount!=='string'||!/^\d{1,7}(\.\d{1,2})?$/.test(amount))
    return json(400,{error:'Enter an amount with up to two decimal places.'});
  if(!Number.isInteger(people)||people<2||people>20)
    return json(400,{error:'Choose 2 to 20 people.'});
  const [rupees,paise='']=amount.split('.');
  const total=Number(rupees)*100+Number(paise.padEnd(2,'0'));
  if(total<people)return json(400,{error:'Allow at least one paisa per person.'});
  const base=Math.floor(total/people),extra=total%people;
  // Integer amounts prevent the rounded shares from losing a paisa.
  const shares=Array.from({length:people},(_,i)=>base+Number(i<extra));
  return json(200,{currency:'INR',totalPaise:total,sharesPaise:shares});
}
