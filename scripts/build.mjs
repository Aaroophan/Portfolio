import { spawnSync } from 'node:child_process';
import { rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { finalizeExport } from './finalize-export.mjs';
import { buildPublicationMode } from '../src/content/publication.ts';
const ROOT=fileURLToPath(new URL('../',import.meta.url));
process.env.PORTFOLIO_RELEASE=buildPublicationMode(process.env.VERCEL_ENV,process.argv.includes('--production'));
console.log('Portfolio publication mode: '+process.env.PORTFOLIO_RELEASE);
const run=(script,args=[])=>{const result=spawnSync(process.execPath,[path.join(ROOT,script),...args],{cwd:ROOT,stdio:'inherit',env:{...process.env,NEXT_TELEMETRY_DISABLED:'1'}});if(result.error)throw result.error;if(result.status!==0)throw new Error(`${script} failed (${result.status??result.signal})`);};
try{
  await rm(path.join(ROOT,'out'),{force:true,recursive:true});
  await rm(path.join(ROOT,'.release'),{force:true,recursive:true});
  run('scripts/prepare-portfolio.mjs');
  run('node_modules/next/dist/bin/next',['build']);
  await finalizeExport();
}catch(error){await rm(path.join(ROOT,'out'),{force:true,recursive:true});console.error('Production export failed:',error.message);process.exitCode=1;}
