// Deterministic local rendering only. Does not connect, install, publish, or edit advertisements.
import {writeFile,readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {paidPatch} from '../test-support/product-metrics/paid/package.mjs';
import {paidTagManifest} from '../lib/product-metrics/paid-campaign.ts';
const files={
 'supabase/operations/paid-conversion-20261128/20261128213948_paid_conversion_metrics.sql':paidPatch(),
 'test-support/product-metrics/paid/test-apply.sql':paidPatch('test'),
 'test-support/product-metrics/paid/production-restore.sql':paidPatch('production',true),
 'test-support/product-metrics/paid/test-restore.sql':paidPatch('test',true),
 'test-support/product-metrics/paid/ad-url-tag-proposal.json':JSON.stringify(paidTagManifest(),null,2)+'\n',
};
for(const [path,content] of Object.entries(files))await writeFile(path,content);
const manifest={version:'paid-conversion-20261128-v1',status:'prepared_not_installed',base:'975b9dc749862f0f8e441e934ce805eb8743184e',files:{}};
for(const path of [...Object.keys(files),'test-support/product-metrics/paid/report.sql'])manifest.files[path]=createHash('sha256').update(await readFile(path)).digest('hex');
await writeFile('test-support/product-metrics/paid/manifest.json',JSON.stringify(manifest,null,2)+'\n');
console.log(JSON.stringify(manifest));
