import path from 'node:path';
import { readJson, ROOT } from './media-files.mjs';
import { parsePortfolio } from '../src/content/schema.ts';
import { normalizePortfolio, collectMediaRequests } from '../src/content/normalize.ts';
import { resolvePreparedMedia } from '../src/content/media.ts';
import { prepareMedia } from './prepare-media.mjs';
import { prepareSocialCard } from './social-card.mjs';

try {
  const input=parsePortfolio(await readJson(path.join(ROOT,'portfolio.json')));
  const requests=collectMediaRequests(input);
  const {manifest,converted,reused,warnings}=await prepareMedia(requests);
  const portfolio=normalizePortfolio(input,request=>resolvePreparedMedia(manifest,request));
  const social = await prepareSocialCard(portfolio);
  console.log(`Social preview: ${social.width}x${social.height}, ${social.bytes} bytes.`);
  console.log(`Prepared ${portfolio.navigation.length} sections, ${portfolio.projects.projects.length} projects, ${portfolio.skills.lanes.reduce((sum,lane)=>sum+lane.skills.length,0)} skills.`);
  console.log(`Media: ${Object.keys(manifest.entries).length} distinct source/role entries; ${converted} converted, ${reused} reused. ${warnings.length} media notices.`);
  for(const warning of warnings) console.warn(warning);
} catch(error) {
  console.error(`Portfolio preparation failed: ${error instanceof Error?error.message:String(error)}`);
  process.exitCode=1;
}
