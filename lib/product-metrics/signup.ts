import {isMetricReceipt,parseMetricContext,type MetricContext} from './contract.ts';
/** Server-only signup channel, stripped by the Auth trigger. Never a success event from a browser. */
export function signupMeasurement(raw:FormDataEntryValue|null,grant:string|null,traffic:MetricContext['traffic']|undefined):Record<string,unknown>{
  if(!traffic||!isMetricReceipt(grant)||typeof raw!=='string'||raw.length>512)return {};
  try {
    const context=parseMetricContext(JSON.parse(raw));
    if(!context||context.traffic!==traffic||context.source!=='meta')return {};
    return {lumiscore_measurement_v1:{grant,context}};
  }catch{return {};}
}
