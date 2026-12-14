import { IdeHub } from "../../application/ide-hub";
import type { ScanBudget } from "../../application/hub-ports";
import { defaultSettings } from "../../domain/settings";
import { LocalProjectCache } from "../../infrastructure/project-cache";
import { LocalSettingsStore } from "../../infrastructure/settings-store";
import { WindowsDiscoveryIO } from "../../platform/windows/local-access";
import { WindowsProjectLauncher, spawnVerifiedProcess } from "../../platform/windows/launcher";
import { JetBrainsDiscovery } from "../../providers/jetbrains/discovery";
import { PRODUCTS } from "../../providers/jetbrains/products";
import { JetBrainsApplicationScanner } from "./application-scan";

// One composition-owned physical queue; scan, probe, settings and launch share it.
// CH04 must obtain pluginLocalDataPath exclusively from the trusted host and
// provide the approved total scan budget. This factory is not exposed by preload.
const io=new WindowsDiscoveryIO();
/** Only preload-owned, fixed authorization requests may invoke this helper. */
export const requestNativeConsent=(request:Parameters<WindowsDiscoveryIO["consent"]>[0],signal:AbortSignal)=>io.consent(request,signal);
export function createIdeHub(pluginLocalDataPath:string,budget:ScanBudget,enableLaunch=false,enableProjectCache=false):IdeHub{
  const scanner=new JetBrainsApplicationScanner(io,budget);
  const store=new LocalSettingsStore(io.settingsFile(pluginLocalDataPath));
  const launcher=new WindowsProjectLauncher(io,{
    async revalidate(installation,settings,signal){
      const roots=await io.roots(signal);
      return new JetBrainsDiscovery(io,settings,roots).revalidateInstallation(installation,signal);
    }
  },enableLaunch?spawnVerifiedProcess:undefined);
  return new IdeHub(scanner,io,store,launcher,{
    async inspect(productId,root,signal){
      const roots=await io.roots(signal);
      const inspected=await new JetBrainsDiscovery(io,defaultSettings(),roots).inspectManualInstallation(productId,root,signal);
      return inspected.ok?{ok:true,value:inspected.value.installation}:inspected;
    }
  },Object.fromEntries(PRODUCTS.map(p=>[p.id,p.displayName])),value=>io.normalizeLocalPath(value),enableProjectCache?new LocalProjectCache(io.settingsFile(pluginLocalDataPath,"projectCache")):undefined);
}
