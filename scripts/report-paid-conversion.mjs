// Offline rendering of an authorized read-only aggregate export. No tokens/DB connection.
import {readFile,writeFile} from 'node:fs/promises';
import {paidMeasurementReport} from '../lib/product-metrics/paid-report.ts';
const [source,destination]=process.argv.slice(2);
if(!source||!destination)throw Error('Usage: node --experimental-strip-types scripts/report-paid-conversion.mjs <operator-export.json> <report.json>');
const report=paidMeasurementReport(JSON.parse(await readFile(source,'utf8')));
await writeFile(destination,JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({report:destination,ads:report.ads.map(({adId,status,activeFrom,measuredArrivals,guestTasteStarts,guestTasteCompletions,accountsCreated})=>({adId,status,activeFrom,measuredArrivals,guestTasteStarts,guestTasteCompletions,accountsCreated}))}));
