import { spawnSync } from 'node:child_process';
import { readFile, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT=fileURLToPath(new URL('../',import.meta.url));
try {
  if(process.env.VERCEL_ENV && process.env.VERCEL_ENV!=="production")throw new Error("Audited release cannot run in a non-production Vercel environment.");
  await rm(path.join(ROOT,'out'),{recursive:true,force:true});
  await rm(path.join(ROOT,'.release'),{recursive:true,force:true});
  const content=JSON.parse(await readFile(path.join(ROOT,'portfolio.json'),'utf8'));
  if(content.Site.OriginApproved!==true)throw new Error('Approve Site.Origin and the publication decisions in portfolio.json before an indexable release. Use npm run build for a preview.');
  // npm supplies its own CLI path in scripts; avoid platform-specific shell quoting.
  if(!process.env.npm_execpath)throw new Error('Use npm run release');
  const audit=spawnSync(process.execPath,[process.env.npm_execpath,'audit','--audit-level=high'],{cwd:ROOT,stdio:'inherit'});
  if(audit.error||audit.status!==0)throw new Error('Dependency audit failed or reports high/critical findings. Review npm audit and update the lockfile before publication.');
  const build=spawnSync(process.execPath,[path.join(ROOT,'scripts/build.mjs'),'--production'],{cwd:ROOT,stdio:'inherit',env:{...process.env,PORTFOLIO_RELEASE:'production'}});
  if(build.error||build.status!==0)throw new Error('Release build failed');
}catch(error){console.error(error.message);process.exitCode=1;}
