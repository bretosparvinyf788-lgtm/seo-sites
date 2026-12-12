import {readFile,stat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {writeStaticFallbacks} from './static-fallbacks.mjs';

async function verify() {
  const hashes=JSON.parse(await readFile('cloudflare-output/source-hashes.json','utf8'));
  for(const [file,expected] of Object.entries(hashes)){
    const actual=createHash('sha256').update(await readFile(file)).digest('hex');
    if(actual!==expected)throw new Error(`${file} changed since the Pages output was built.`);
  }
  await stat('cloudflare-output/_worker.js/index.js');
  await stat('cloudflare-output/_next/static');
  console.log(`Verified ${Object.keys(hashes).length} source files and deployment output.`);
}

let rebuilt=false;
try{
  await verify();
}catch(error){
  console.log(error.message);
  const pnpm=['exec','--yes','--package=pnpm@11.25.0','--','pnpm'];
  execFileSync('npm',[...pnpm,'install','--frozen-lockfile'],{stdio:'inherit'});
  execFileSync('npm',[...pnpm,'run','build'],{stdio:'inherit'});
  rebuilt=true;
  await verify();
}
if(!rebuilt){
  process.env.USFANS_STATIC_EXPORT='1';
  await writeStaticFallbacks({out:'cloudflare-output',worker:'cloudflare-output/_worker.js/index.js',origin:'https://usfansparcelguide.com'});
}
