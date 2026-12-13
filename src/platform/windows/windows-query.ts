// Fixed project-authored Windows helper.
export const WINDOWS_QUERY =
"$ErrorActionPreference = 'Stop'\n" +
"[Console]::InputEncoding = New-Object System.Text.UTF8Encoding($false)\n" +
"[Console]::OutputEncoding = New-Object System.Text.UTF8Encoding($false)\n" +
"function Reply($value) { @{ok=$true;value=$value} }\n" +
"function Failed([string]$code) { @{ok=$false;error=@{code=$code;message='Local discovery operation failed.'}} }\n" +
"function Run($req) {\n" +
"  if($req.op -eq 'consent'){\n" +
"    # Fixed OS-owned dialog, never an arbitrary renderer-supplied message.\n" +
"    if($req.kind -eq 'reset'){\n" +
"      $message='清理 IDE Hub 本地设置？此操作移除已保存来源、安装确认和偏好，不修改 IDE 历史文件。'\n" +
"    } elseif($req.kind -eq 'installation'){\n" +
"      if($req.product -isnot [string] -or $req.product -notmatch '^[a-z][a-z0-9-]{0,63}$'){return (Failed 'INVALID_OPERATION')}\n" +
"      foreach($value in @($req.root,$req.launcher)){\n" +
"        if($value -isnot [string] -or $value.Length -gt 1024 -or $value -match '[\\p{Cc}\\p{Cf}]'){return (Failed 'INVALID_OPERATION')}\n" +
"      }\n" +
"      $message=\"仅在信任此 IDE 安装时选择是。`n`n产品：$($req.product)`n目录：$($req.root)`n启动器：$($req.launcher)\"\n" +
"    } else {return (Failed 'INVALID_OPERATION')}\n" +
"    Add-Type -AssemblyName System.Windows.Forms\n" +
"    $answer=[System.Windows.Forms.MessageBox]::Show($message,'IDE Hub - 用户确认',[System.Windows.Forms.MessageBoxButtons]::YesNo,[System.Windows.Forms.MessageBoxIcon]::Warning,[System.Windows.Forms.MessageBoxDefaultButton]::Button2)\n" +
"    return (Reply ($answer -eq [System.Windows.Forms.DialogResult]::Yes))\n" +
"  }\n" +
"  if ($req.op -eq 'roots') {\n" +
"    $opt=[Environment+SpecialFolderOption]::DoNotVerify\n" +
"    return (Reply @{\n" +
"      home=[Environment]::GetFolderPath([Environment+SpecialFolder]::UserProfile,$opt)\n" +
"      roaming=[Environment]::GetFolderPath([Environment+SpecialFolder]::ApplicationData,$opt)\n" +
"      local=[Environment]::GetFolderPath([Environment+SpecialFolder]::LocalApplicationData,$opt)\n" +
"      programFiles=@([Environment]::GetFolderPath([Environment+SpecialFolder]::ProgramFiles,$opt),[Environment]::GetFolderPath([Environment+SpecialFolder]::ProgramFilesX86,$opt) | Where-Object {$_} | Select-Object -Unique)\n" +
"    })\n" +
"  }\n" +
"  if ($req.op -eq 'registry') {\n" +
"    $entries=New-Object 'System.Collections.Generic.List[object]'\n" +
"    $truncated=$false; $incomplete=$false; $successfulViews=0; $failedViews=0\n" +
"    foreach ($scope in @('hklm','hkcu')) {\n" +
"      foreach ($view in @([Microsoft.Win32.RegistryView]::Registry64,[Microsoft.Win32.RegistryView]::Registry32)) {\n" +
"        $base=$null; $uninstall=$null\n" +
"        try {\n" +
"          $hive=if($scope -eq 'hklm'){[Microsoft.Win32.RegistryHive]::LocalMachine}else{[Microsoft.Win32.RegistryHive]::CurrentUser}\n" +
"          $base=[Microsoft.Win32.RegistryKey]::OpenBaseKey($hive,$view)\n" +
"          $uninstall=$base.OpenSubKey('SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall',$false)\n" +
"          if ($null -eq $uninstall) { $successfulViews++; continue }\n" +
"          $visited=0\n" +
"          foreach ($keyName in $uninstall.GetSubKeyNames()) {\n" +
"            if (++$visited -gt 5000) { $truncated=$true; break }\n" +
"            $key=$null\n" +
"            try {\n" +
"              $key=$uninstall.OpenSubKey($keyName,$false)\n" +
"              if ($null -eq $key) {continue}\n" +
"              $name=$key.GetValue('DisplayName',$null,[Microsoft.Win32.RegistryValueOptions]::DoNotExpandEnvironmentNames)\n" +
"              if ($name -isnot [string] -or $name -notmatch '^(IntelliJ IDEA|IntelliJIdea|PyCharm|CLion|GoLand|WebStorm|PhpStorm|JetBrains Rider|Rider|DataGrip|RubyMine|Android Studio)(\\s|-|\\d|$)') {continue}\n" +
"              $publisher=$key.GetValue('Publisher',$null,[Microsoft.Win32.RegistryValueOptions]::DoNotExpandEnvironmentNames)\n" +
"              if ($publisher -isnot [string] -or $publisher -notmatch '^(JetBrains|Google)(\\s|$)') {continue}\n" +
"              $location=$key.GetValue('InstallLocation',$null,[Microsoft.Win32.RegistryValueOptions]::DoNotExpandEnvironmentNames)\n" +
"              if ($location -isnot [string] -or $location.Length -gt 1024 -or [string]::IsNullOrWhiteSpace($location)) {continue}\n" +
"              if ($entries.Count -ge 200) {$truncated=$true;break}\n" +
"              $entries.Add(@{scope=$scope;displayName=$name;installRoot=$location})\n" +
"            } catch {$incomplete=$true} finally {if($key){$key.Dispose()}}\n" +
"          }\n" +
"          $successfulViews++\n" +
"        } catch {$incomplete=$true;$failedViews++} finally {if($uninstall){$uninstall.Dispose()};if($base){$base.Dispose()}}\n" +
"      }\n" +
"    }\n" +
"    return (Reply @{entries=$entries.ToArray();truncated=$truncated;incomplete=$incomplete;successfulViews=$successfulViews;failedViews=$failedViews})\n" +
"  }\n" +
"  if ($req.op -notin @('check','list','read','inspect','settingsRead','settingsReplace','launchCheck')) {return (Failed 'INVALID_OPERATION')}\n" +
"  $kind=if($req.op -in @('list','inspect','settingsRead','settingsReplace','launchCheck')){'directory'}elseif($req.op -eq 'read'){'file'}else{[string]$req.kind}\n" +
"  if($kind -notin @('file','directory')){return (Failed 'INVALID_OPERATION')}\n" +
"  $opened=$null; $meta=$null; $exe=$null; $project=$null\n" +
"  try {\n" +
"    Add-Type -TypeDefinition $env:IDEHUB_NATIVE_SOURCE\n" +
"    $opened=[IdeHubNativePath]::Open([string]$req.path,($kind -eq 'directory'),($req.op -in @('read','list')))\n" +
"    if($req.op -eq 'check'){\n" +
"      return (Reply @{availability='exists';path=[string]$req.path;kind=$kind;identity=$opened.Identity;ancestors=$opened.Ancestors;volumeDevice=$opened.Device})\n" +
"    }\n" +
"    if($req.op -eq 'list'){\n" +
"      $listing=$opened.List([int]$req.limit)\n" +
"      return (Reply @{names=$listing.names;truncated=$listing.truncated})\n" +
"    }\n" +
"    if($req.op -eq 'read'){return (Reply ($opened.Read([int]$req.limit)))}\n" +
"    if($req.op -eq 'settingsRead'){return (Reply @{content=$opened.ReadSettings();rootIdentity=$opened.Identity;volumeDevice=$opened.Device})}\n" +
"    if($req.op -eq 'settingsReplace'){\n" +
"      if($opened.Identity -cne [string]$req.rootIdentity -or $opened.Device -ine [string]$req.volumeDevice){return (Failed 'SETTINGS_CONFLICT')}\n" +
"      if($req.expectedExists -isnot [bool] -or $req.expected -isnot [string] -or $req.content -isnot [string]){return (Failed 'INVALID_OPERATION')}\n" +
"      $opened.ReplaceSettings($req.expectedExists,[string]$req.expected,[string]$req.content)\n" +
"      return (Reply $true)\n" +
"    }\n" +
"    # Both metadata and launcher are opened relative to the same held installation root.\n" +
"    if ([string]$req.launcher -notmatch '^bin\\\\(?:idea|pycharm|clion|goland|webstorm|phpstorm|rider|datagrip|rubymine|studio)64\\.exe$'){return (Failed 'INSTALL_LAUNCHER_INVALID')}\n" +
"    $meta=$opened.Child('product-info.json',$false,$true)\n" +
"    $exe=$opened.Child([string]$req.launcher,$false,$false)\n" +
"    $data=$meta.Read([int]$req.limit)\n" +
"    if($req.op -eq 'launchCheck'){\n" +
"      $project=[IdeHubNativePath]::Open([string]$req.project,$true,$false)\n" +
"      $opened.VerifyFixedNtfs([string]$req.path);$project.VerifyFixedNtfs([string]$req.project);$meta.Recheck();$exe.Recheck()\n" +
"      return (Reply @{metadata=$data;rootIdentity=$opened.Identity;launcherIdentity=$exe.Identity;projectIdentity=$project.Identity;ancestors=$opened.Ancestors;volumeDevice=$opened.Device})\n" +
"    }\n" +
"    return (Reply @{metadata=$data;rootIdentity=$opened.Identity;ancestors=$opened.Ancestors;launcherIdentity=$exe.Identity;volumeDevice=$opened.Device})\n" +
"  } catch {\n" +
"    $e=$_.Exception\n" +
"    while($e.InnerException){$e=$e.InnerException}\n" +
"    $code=if($e -is [IdeHubPathException]){$e.Code}else{'WINDOWS_IO_UNAVAILABLE'}\n" +
"    if($req.op -eq 'check'){\n" +
"      $availability=if($code -eq 'PATH_MISSING'){'missing'}else{'unknown'}\n" +
"      return (Reply @{availability=$availability;reason=$code})\n" +
"    }\n" +
"    return (Failed $code)\n" +
"  } finally {\n" +
"    if($project){$project.Dispose()};if($exe){$exe.Dispose()};if($meta){$meta.Dispose()};if($opened){$opened.Dispose()}\n" +
"  }\n" +
"}\n" +
"try {\n" +
"  $req=[Console]::In.ReadLine() | ConvertFrom-Json\n" +
"  $result=Run $req\n" +
"} catch { $result=Failed 'WINDOWS_IO_UNAVAILABLE' }\n" +
"if($null -ne $result){[Console]::Out.WriteLine(($result | ConvertTo-Json -Compress -Depth 6))}\n";
