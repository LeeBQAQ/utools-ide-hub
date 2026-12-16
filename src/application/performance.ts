// Engineering diagnostics: console only, opt-in from trusted composition.
let enabled=false, count=0;
export function enablePerformanceDiagnostics(value:boolean):void{enabled=value;}
export function perf(stage:string,start:number,metrics:Readonly<Record<string,number|boolean>>={}):void{
  if(!enabled||count>=400)return;
  count++;
  // Call sites use fixed stage names and numeric/boolean metadata only.
  try{console.info("[IDEHub:perf] "+JSON.stringify({stage,ms:Math.round(Math.max(0,performance.now()-start)*100)/100,...metrics}));}catch{/* diagnostics must not affect behavior */}
}
