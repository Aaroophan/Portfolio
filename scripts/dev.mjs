import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const root=fileURLToPath(new URL('../',import.meta.url));
for(const [file,...args] of [['scripts/prepare-portfolio.mjs'],['node_modules/next/dist/bin/next','dev','--hostname','127.0.0.1']]){
  const result=spawnSync(process.execPath,[path.join(root,file),...args],{cwd:root,stdio:'inherit',env:{...process.env,NEXT_TELEMETRY_DISABLED:'1',PORTFOLIO_RELEASE:'preview'}});
  if(result.error){console.error(result.error.message);process.exitCode=1;break;}
  if(result.status!==0){process.exitCode=result.status??1;break;}
}
