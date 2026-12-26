import {handler} from '../src/handler.mjs';
export default async function split(req,res){
  const body=typeof req.body==='string'?req.body:JSON.stringify(req.body);
  const result=await handler({version:'2.0',rawPath:'/api/split',requestContext:{http:{method:req.method}},body});
  res.writeHead(result.statusCode,result.headers);
  res.end(result.body);
}
