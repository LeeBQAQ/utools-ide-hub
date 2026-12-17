import type { IdeInstallation, HistorySource, SettingsV1, Result, ScanDiagnostic } from "../../domain/models";
import type { HubSearch, SearchFilters } from "../../application/ide-hub";
import type { SourceReport,PreparedLaunchView } from "../../application/hub-ports";
import type { LaunchResult } from "../../application/ports";
export type { IdeInstallation, HistorySource, SettingsV1, Result, ScanDiagnostic, ProjectItem, Version } from "../../domain/models";
export type { HubSearch, SearchFilters } from "../../application/ide-hub";
export type { SourceReport } from "../../application/hub-ports";
export type FeatureCode = "openProjects" | "manageSources";
export interface RuntimeInfo {
  readonly marker:"CH04"; readonly node:string; readonly electron:string; readonly platform:string; readonly arch:string;
  readonly launchEnabled:boolean; readonly settingsWriteEnabled:boolean; readonly release:boolean;
}
export interface Lifecycle { readonly active:boolean; readonly feature:FeatureCode; readonly session:number; readonly ready:boolean; readonly error?:string }
export interface SettingsView {readonly settings:SettingsV1;readonly writable:boolean;readonly resettable:boolean;readonly revision:number;readonly diagnostic?:ScanDiagnostic}
export interface InstallationPreviewView {readonly token:number;readonly installation:IdeInstallation}
export interface ProductLabel {readonly id:string;readonly name:string}
export interface HubBridge {
  info():RuntimeInfo;
  lifecycle():Lifecycle;
  subscribe(listener:(event:Lifecycle)=>void):void;
  products():readonly ProductLabel[];
  search(query:string,filters:SearchFilters):Result<HubSearch>;
  listSources():Result<readonly SourceReport[]>;
  listInstallations():Result<readonly IdeInstallation[]>;
  listSnapshotInstallations(generation:number):Result<readonly IdeInstallation[]>;
  getSettings():Result<SettingsView>;
  refresh():Promise<Result<true>>;
  chooseHistory(productId:string):Result<HistorySource|null>;
  chooseInstallation(productId:string):Promise<Result<InstallationPreviewView|null>>;
  previewCandidate(id:string):Promise<Result<InstallationPreviewView>>;
  confirmInstallation(token:number,confirmed:boolean,revision:number):Promise<Result<true>>;
  updateSettings(payload:string,revision:number):Promise<Result<true>>;
  resetSettings(confirmed:boolean,revision:number):Promise<Result<true>>;
  prepareLaunch(generation:number,projectId:string,allCandidates?:boolean):Promise<Result<PreparedLaunchView>>;
  launchPrepared(token:number,installationId?:string):Promise<LaunchResult>;
  cancelPreparedLaunch(token:number):Result<true>;
  exit():Result<true>;
}
export interface UToolsEvents {
  getPluginLocalDataPath():string;
  onPluginEnter(callback:(event:{code:string})=>void):void;
  onPluginOut(callback:(isKill:boolean)=>void):void;
  showOpenDialog(options:{title:string;properties:readonly ("openFile"|"openDirectory")[];filters?:readonly {name:string;extensions:readonly string[]}[]}):string[]|undefined;
  hideMainWindow?():void;
  outPlugin(isKill?:boolean):void;
}
declare global {interface Window {readonly ideHub?:HubBridge;readonly utools?:UToolsEvents}}
