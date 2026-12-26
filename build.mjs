import {mkdirSync,copyFileSync} from 'node:fs';
mkdirSync('public',{recursive:true});
copyFileSync('src/index.html','public/index.html');
