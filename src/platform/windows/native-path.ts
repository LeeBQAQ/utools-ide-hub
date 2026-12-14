// Fixed project-authored Windows helper.
export const WINDOWS_NATIVE_SOURCE =
"using System;\n" +
"using System.Collections.Generic;\n" +
"using System.IO;\n" +
"using System.Runtime.InteropServices;\n" +
"using System.Text;\n" +
"using Microsoft.Win32.SafeHandles;\n" +
"\n" +
"// Read-only, handle-relative access. No input is used as code.\n" +
"public sealed class IdeHubPathException : Exception {\n" +
"    public readonly string Code;\n" +
"    public IdeHubPathException(string code) : base(code) { Code = code; }\n" +
"}\n" +
"public sealed class IdeHubNativePath : IDisposable {\n" +
"    const uint ReadAttributes = 0x80, ReadData = 1, Traverse = 0x20, Sync = 0x100000;\n" +
"    const uint ShareRead = 1, OpenExisting = 3, BackupSemantics = 0x02000000, OpenReparse = 0x00200000;\n" +
"    const uint ObjCaseInsensitive = 0x40, ObjDontReparse = 0x1000, FileOpen = 1, SynchronousNonAlert = 0x20;\n" +
"    const int AttrDirectory = 0x10, AttrReparse = 0x400;\n" +
"    [StructLayout(LayoutKind.Sequential)]\n" +
"    struct UnicodeString { public ushort Length, MaximumLength; public IntPtr Buffer; }\n" +
"    [StructLayout(LayoutKind.Sequential)]\n" +
"    struct ObjectAttributes { public int Length; public IntPtr RootDirectory, ObjectName; public uint Attributes; public IntPtr SecurityDescriptor, SecurityQualityOfService; }\n" +
"    [StructLayout(LayoutKind.Sequential)]\n" +
"    struct IoStatus { public IntPtr Status, Information; }\n" +
"    [DllImport(\"kernel32.dll\", CharSet=CharSet.Unicode, SetLastError=true)]\n" +
"    static extern uint QueryDosDevice(string name, StringBuilder target, int max);\n" +
"    [DllImport(\"kernel32.dll\", CharSet=CharSet.Unicode)]\n" +
"    static extern uint GetDriveType(string root);\n" +
"    [DllImport(\"kernel32.dll\", CharSet=CharSet.Unicode, SetLastError=true)]\n" +
"    [return: MarshalAs(UnmanagedType.Bool)]\n" +
"    static extern bool GetVolumeInformationByHandleW(SafeFileHandle handle,IntPtr volumeName,uint volumeNameSize,out uint serial,out uint maxComponent,out uint flags,StringBuilder fsName,uint fsNameSize);\n" +
"    [DllImport(\"kernel32.dll\", CharSet=CharSet.Unicode, SetLastError=true)]\n" +
"    static extern SafeFileHandle CreateFile(string path, uint access, uint share, IntPtr security, uint disposition, uint flags, IntPtr template);\n" +
"    [DllImport(\"kernel32.dll\", CharSet=CharSet.Unicode, SetLastError=true)]\n" +
"    static extern uint GetFinalPathNameByHandle(SafeFileHandle h, StringBuilder value, uint size, uint flags);\n" +
"    [DllImport(\"kernel32.dll\", SetLastError=true)]\n" +
"    [return: MarshalAs(UnmanagedType.Bool)]\n" +
"    static extern bool GetFileInformationByHandleEx(SafeFileHandle h, int infoClass, byte[] buffer, uint size);\n" +
"    [DllImport(\"ntdll.dll\")]\n" +
"    static extern int NtCreateFile(out IntPtr handle, uint access, ref ObjectAttributes attributes, out IoStatus io, IntPtr allocationSize, uint fileAttributes, uint share, uint disposition, uint options, IntPtr ea, uint eaLength);\n" +
"    [DllImport(\"ntdll.dll\")]\n" +
"    static extern uint RtlNtStatusToDosError(int status);\n" +
"    [DllImport(\"ntdll.dll\")]\n" +
"    static extern int NtSetInformationFile(SafeFileHandle file,out IoStatus io,IntPtr buffer,uint size,int cls);\n" +
"    [DllImport(\"kernel32.dll\", SetLastError=true)]\n" +
"    [return: MarshalAs(UnmanagedType.Bool)]\n" +
"    static extern bool SetFileInformationByHandle(SafeFileHandle h,int cls,IntPtr buffer,uint size);\n" +
"\n" +
"    readonly List<SafeFileHandle> held = new List<SafeFileHandle>();\n" +
"    readonly List<string> identities = new List<string>();\n" +
"    SafeFileHandle final;\n" +
"    string device;\n" +
"    bool disposed;\n" +
"    public string Identity { get { return identities[identities.Count-1]; } }\n" +
"    public string[] Ancestors { get { return identities.GetRange(0,identities.Count-1).ToArray(); } }\n" +
"    public string Device { get { return device; } }\n" +
"    static IdeHubPathException Error(string code) { return new IdeHubPathException(code); }\n" +
"    static string DriveDevice(string drive) {\n" +
"        uint type=GetDriveType(drive+\"\\\\\");\n" +
"        if(type!=2 && type!=3) throw Error(\"NON_LOCAL_VOLUME\");\n" +
"        var target=new StringBuilder(32768);\n" +
"        if(QueryDosDevice(drive,target,target.Capacity)==0) throw Error(\"UNVERIFIED_VOLUME_DEVICE\");\n" +
"        string value=target.ToString().Split('\\0')[0];\n" +
"        if(!System.Text.RegularExpressions.Regex.IsMatch(value,@\"^\\\\Device\\\\HarddiskVolume[0-9]+$\",System.Text.RegularExpressions.RegexOptions.IgnoreCase)) throw Error(\"UNVERIFIED_VOLUME_DEVICE\");\n" +
"        return value;\n" +
"    }\n" +
"    static void Segment(string name) {\n" +
"        if(String.IsNullOrEmpty(name)||name==\".\"||name==\"..\"||name.Length>255||name.EndsWith(\".\")||name.EndsWith(\" \")||\n" +
"          name.IndexOfAny(new char[]{'\\\\','/',':','*','?','\"','<','>','|'})>=0 ||\n" +
"          System.Text.RegularExpressions.Regex.IsMatch(name,@\"[\\x00-\\x1f]|^(CON|PRN|AUX|NUL|COM[1-9¹²³]|LPT[1-9¹²³]|CONIN\\$|CONOUT\\$)(\\.|$)\",System.Text.RegularExpressions.RegexOptions.IgnoreCase)) throw Error(\"UNSUPPORTED_PATH\");\n" +
"    }\n" +
"    static byte[] Info(SafeFileHandle h,int cls,int size,string error) {\n" +
"        var b=new byte[size];\n" +
"        if(!GetFileInformationByHandleEx(h,cls,b,(uint)b.Length)) throw Error(error);\n" +
"        return b;\n" +
"    }\n" +
"    static string CheckHandle(SafeFileHandle h,bool directory) {\n" +
"        int attrs=BitConverter.ToInt32(Info(h,9,8,\"ATTRIBUTE_UNAVAILABLE\"),0);\n" +
"        if((attrs&AttrReparse)!=0) throw Error(\"REPARSE_POINT\");\n" +
"        if(((attrs&AttrDirectory)!=0)!=directory) throw Error(\"WRONG_PATH_KIND\");\n" +
"        if(directory && BitConverter.ToUInt32(Info(h,23,4,\"CASE_SEMANTICS_UNKNOWN\"),0)!=0) throw Error(\"CASE_SENSITIVE_DIRECTORY\");\n" +
"        var id=Info(h,18,24,\"FILE_ID_UNAVAILABLE\");\n" +
"        bool hasId=false;\n" +
"        for(int i=8;i<24;i++) if(id[i]!=0) hasId=true;\n" +
"        if(!hasId) throw Error(\"FILE_ID_UNAVAILABLE\");\n" +
"        return BitConverter.ToString(id).Replace(\"-\",\"\").ToLowerInvariant();\n" +
"    }\n" +
"    static SafeFileHandle OpenRelative(SafeFileHandle parent,string name,uint access,uint share=ShareRead,uint disposition=FileOpen,uint extraOptions=0) {\n" +
"        Segment(name);\n" +
"        IntPtr text=IntPtr.Zero, unicode=IntPtr.Zero;\n" +
"        try {\n" +
"            text=Marshal.StringToHGlobalUni(name);\n" +
"            var str=new UnicodeString{Length=(ushort)(name.Length*2),MaximumLength=(ushort)((name.Length+1)*2),Buffer=text};\n" +
"            unicode=Marshal.AllocHGlobal(Marshal.SizeOf(typeof(UnicodeString)));\n" +
"            Marshal.StructureToPtr(str,unicode,false);\n" +
"            var oa=new ObjectAttributes{Length=Marshal.SizeOf(typeof(ObjectAttributes)),RootDirectory=parent.DangerousGetHandle(),ObjectName=unicode,Attributes=ObjCaseInsensitive|ObjDontReparse};\n" +
"            IoStatus io; IntPtr handle;\n" +
"            int status=NtCreateFile(out handle,access|ReadAttributes|Sync,ref oa,out io,IntPtr.Zero,0,share,disposition,OpenReparse|SynchronousNonAlert|extraOptions,IntPtr.Zero,0);\n" +
"            GC.KeepAlive(parent);\n" +
"            if(status!=0) {\n" +
"                uint error=RtlNtStatusToDosError(status);\n" +
"                if(status==unchecked((int)0xC000050B)) throw Error(\"REPARSE_POINT\");\n" +
"                if(error==2||error==3) throw Error(\"PATH_MISSING\");\n" +
"                if(error==32||error==33) throw Error(\"PATH_BUSY\");\n" +
"                if(error==80||error==183) throw Error(\"PATH_ALREADY_EXISTS\");\n" +
"                throw Error(\"HANDLE_OPEN_FAILED\");\n" +
"            }\n" +
"            if(handle==IntPtr.Zero||handle==new IntPtr(-1)) throw Error(\"HANDLE_OPEN_FAILED\");\n" +
"            return new SafeFileHandle(handle,true);\n" +
"        } finally {if(unicode!=IntPtr.Zero) Marshal.FreeHGlobal(unicode);if(text!=IntPtr.Zero) Marshal.FreeHGlobal(text);}\n" +
"    }\n" +
"    void Keep(SafeFileHandle h,bool directory) {\n" +
"        held.Add(h);\n" +
"        if(h.IsInvalid) throw Error(\"HANDLE_OPEN_FAILED\");\n" +
"        string id=CheckHandle(h,directory);\n" +
"        if(identities.Count>0 && id.Substring(0,16)!=identities[0].Substring(0,16)) throw Error(\"VOLUME_CHANGED\");\n" +
"        identities.Add(id); final=h;\n" +
"    }\n" +
"    public static IdeHubNativePath Open(string path,bool directory,bool data) {\n" +
"        if(path==null||path.Length>1024||!System.Text.RegularExpressions.Regex.IsMatch(path,@\"^[A-Za-z]:\\\\\")||path.IndexOf('/')>=0) throw Error(\"UNSUPPORTED_PATH\");\n" +
"        var result=new IdeHubNativePath();\n" +
"        try {\n" +
"            string drive=path.Substring(0,2);\n" +
"            string[] parts=path.Length==3?new string[0]:path.Substring(3).Split('\\\\');\n" +
"            foreach(string part in parts) Segment(part);\n" +
"            result.device=DriveDevice(drive);\n" +
"            // Anchor to the actual local device root, never resolve the DOS path again.\n" +
"            uint access=ReadAttributes|Traverse|Sync;\n" +
"            if(parts.Length==0 && data) access|=ReadData;\n" +
"            var root=CreateFile(@\"\\\\?\\GLOBALROOT\"+result.device+\"\\\\\",access,ShareRead,IntPtr.Zero,OpenExisting,BackupSemantics|OpenReparse,IntPtr.Zero);\n" +
"            result.Keep(root,true);\n" +
"            var actual=new StringBuilder(32768);\n" +
"            uint n=GetFinalPathNameByHandle(root,actual,(uint)actual.Capacity,2); // VOLUME_NAME_NT\n" +
"            if(n==0||n>=actual.Capacity||!String.Equals(actual.ToString().TrimEnd('\\\\'),result.device,StringComparison.OrdinalIgnoreCase)||!String.Equals(DriveDevice(drive),result.device,StringComparison.OrdinalIgnoreCase)) throw Error(\"VOLUME_CHANGED\");\n" +
"            if(parts.Length==0&&!directory) throw Error(\"WRONG_PATH_KIND\");\n" +
"            for(int i=0;i<parts.Length;i++){\n" +
"                bool last=i==parts.Length-1, isDir=!last||directory;\n" +
"                uint childAccess=isDir?Traverse:ReadData; // Read access participates in the share lock even for check-only files.\n" +
"                if(last&&data) childAccess|=ReadData;\n" +
"                result.Keep(OpenRelative(result.final,parts[i],childAccess),isDir);\n" +
"            }\n" +
"            return result;\n" +
"        } catch { result.Dispose(); throw; }\n" +
"    }\n" +
"    // Child operations use the retained installation root, not a rebuilt path.\n" +
"    public IdeHubNativePath Child(string relative,bool directory,bool data) {\n" +
"        if(disposed) throw Error(\"HANDLE_CLOSED\");\n" +
"        var result=new IdeHubNativePath(); result.device=device;\n" +
"        result.identities.AddRange(identities);\n" +
"        SafeFileHandle parent=final;\n" +
"        try {\n" +
"            string[] parts=relative.Split('\\\\');\n" +
"            for(int i=0;i<parts.Length;i++){\n" +
"                bool last=i==parts.Length-1,isDir=!last||directory;\n" +
"                uint access=isDir?Traverse:ReadData;\n" +
"                if(last&&data) access|=ReadData;\n" +
"                result.Keep(OpenRelative(parent,parts[i],access),isDir);\n" +
"                parent=result.final;\n" +
"            }\n" +
"            return result;\n" +
"        } catch {result.Dispose();throw;}\n" +
"    }\n" +
"    public string Read(int limit) {\n" +
"        if(limit<1||limit>8388608) throw Error(\"INVALID_LIMIT\");\n" +
"        // Read directly from the checked handle; share mode excludes data writers/deletion.\n" +
"        var before=Info(final,0,40,\"ATTRIBUTE_UNAVAILABLE\");\n" +
"        long length=BitConverter.ToInt64(Info(final,1,24,\"ATTRIBUTE_UNAVAILABLE\"),8);\n" +
"        if(length<0||length>limit) throw Error(\"FILE_TOO_LARGE\");\n" +
"        var bytes=new byte[limit+1];\n" +
"        int used=0;\n" +
"        // Non-owning wrapper keeps the checked handle alive for post-read inspection.\n" +
"        using(var stream=new FileStream(new SafeFileHandle(final.DangerousGetHandle(),false),FileAccess.Read,4096,false)){\n" +
"            while(used<bytes.Length){int n=stream.Read(bytes,used,bytes.Length-used);if(n==0)break;used+=n;}\n" +
"        }\n" +
"        GC.KeepAlive(final);\n" +
"        if(used>limit)throw Error(\"FILE_TOO_LARGE\");\n" +
"        var after=Info(final,0,40,\"ATTRIBUTE_UNAVAILABLE\");\n" +
"        long end=BitConverter.ToInt64(Info(final,1,24,\"ATTRIBUTE_UNAVAILABLE\"),8);\n" +
"        if(used!=length||end!=length||BitConverter.ToInt64(before,16)!=BitConverter.ToInt64(after,16)||BitConverter.ToInt64(before,24)!=BitConverter.ToInt64(after,24)) throw Error(\"FILE_CHANGED\");\n" +
"        return Convert.ToBase64String(bytes,0,used);\n" +
"    }\n" +
"    public sealed class Listing {public string[] names; public bool truncated;}\n" +
"    public Listing List(int limit) {\n" +
"        if(limit<1||limit>200)throw Error(\"INVALID_LIMIT\");\n" +
"        var names=new List<string>();\n" +
"        byte[] buffer=new byte[65536];\n" +
"        int infoClass=11, visited=0; bool skipped=false;\n" +
"        while(true){\n" +
"            Array.Clear(buffer,0,buffer.Length);\n" +
"            if(!GetFileInformationByHandleEx(final,infoClass,buffer,(uint)buffer.Length)){\n" +
"                if(Marshal.GetLastWin32Error()==18) return new Listing{names=names.ToArray(),truncated=skipped};\n" +
"                throw Error(\"DIRECTORY_ENUM_FAILED\");\n" +
"            }\n" +
"            infoClass=10;\n" +
"            int offset=0;\n" +
"            while(true){\n" +
"                if(offset<0||offset>buffer.Length-104)throw Error(\"DIRECTORY_RESPONSE_INVALID\");\n" +
"                int next=BitConverter.ToInt32(buffer,offset),attrs=BitConverter.ToInt32(buffer,offset+56),length=BitConverter.ToInt32(buffer,offset+60);\n" +
"                if(length<=0||(length&1)!=0||length>buffer.Length-offset-104||(next!=0&&(next<104+length||next>buffer.Length-offset-104||(next&7)!=0)))throw Error(\"DIRECTORY_RESPONSE_INVALID\");\n" +
"                string name=Encoding.Unicode.GetString(buffer,offset+104,length);\n" +
"                if(name!=\".\"&&name!=\"..\"){\n" +
"                    if(++visited>5000||names.Count>=limit)return new Listing{names=names.ToArray(),truncated=true};\n" +
"                    if((attrs&AttrDirectory)!=0){\n" +
"                        // Do not return reparse-point names for traversal.\n" +
"                        if((attrs&AttrReparse)==0) names.Add(name);\n" +
"                        else skipped=true;\n" +
"                    }\n" +
"                }\n" +
"                if(next==0)break;\n" +
"                offset+=next;\n" +
"            }\n" +
"        }\n" +
"    }\n" +
"    // These fixed-name operations are used only by the plugin's own SettingsFile port.\n" +
"    const string SettingsName=\"ide-hub-settings-v1.json\", SettingsLock=\"ide-hub-settings.lock\", CacheName=\"ide-hub-project-cache-v1.json\", CacheLock=\"ide-hub-project-cache.lock\";\n" +
"    const int SettingsLimit=1048576;\n" +
"    const uint DeleteAccess=0x10000, WriteData=2, FileCreate=2, NonDirectory=0x40, DeleteOnClose=0x1000;\n" +
"    // Launch support is intentionally narrower than discovery.\n" +
"    public void VerifyFixedNtfs(string path) {\n" +
"        if(disposed||held.Count==0||path==null||path.Length<3)throw Error(\"UNSUPPORTED_LAUNCH_VOLUME\");\n" +
"        string drive=path.Substring(0,2);\n" +
"        if(GetDriveType(drive+\"\\\\\")!=3||!String.Equals(DriveDevice(drive),device,StringComparison.OrdinalIgnoreCase))throw Error(\"UNSUPPORTED_LAUNCH_VOLUME\");\n" +
"        var fs=new StringBuilder(64);uint serial,maxComponent,flags;\n" +
"        if(!GetVolumeInformationByHandleW(held[0],IntPtr.Zero,0,out serial,out maxComponent,out flags,fs,(uint)fs.Capacity)||!String.Equals(fs.ToString(),\"NTFS\",StringComparison.OrdinalIgnoreCase))throw Error(\"UNSUPPORTED_LAUNCH_VOLUME\");\n" +
"        Recheck();\n" +
"    }\n" +
"    public void Recheck() {\n" +
"        if(disposed)throw Error(\"HANDLE_CLOSED\");\n" +
"        int start=identities.Count-held.Count;\n" +
"        for(int i=0;i<held.Count;i++){\n" +
"            int attrs=BitConverter.ToInt32(Info(held[i],9,8,\"ATTRIBUTE_UNAVAILABLE\"),0);\n" +
"            if(CheckHandle(held[i],(attrs&AttrDirectory)!=0)!=identities[start+i])throw Error(\"OBJECT_CHANGED\");\n" +
"        }\n" +
"    }\n" +
"    public string ReadSettings(bool cache) {\n" +
"        if(disposed)throw Error(\"HANDLE_CLOSED\");\n" +
"        try{using(var file=Child(cache?CacheName:SettingsName,false,true)){return file.Read(SettingsLimit);}}\n" +
"        catch(IdeHubPathException e){if(e.Code==\"PATH_MISSING\")return null;throw;}\n" +
"    }\n" +
"    static void MarkDelete(SafeFileHandle file) {\n" +
"        IntPtr b=Marshal.AllocHGlobal(1);\n" +
"        try{Marshal.WriteByte(b,1);if(!SetFileInformationByHandle(file,4,b,1))throw Error(\"SETTINGS_TEMP_CLEANUP_FAILED\");}\n" +
"        finally{Marshal.FreeHGlobal(b);}\n" +
"    }\n" +
"    void RenameSettings(SafeFileHandle file,bool replace,bool cache) {\n" +
"        byte[] name=Encoding.Unicode.GetBytes(cache?CacheName:SettingsName);\n" +
"        int rootOffset=IntPtr.Size==8?8:4, lenOffset=rootOffset+IntPtr.Size, nameOffset=lenOffset+4;\n" +
"        // FILE_RENAME_INFORMATION: allocate the native struct plus the UTF-16 name bytes.\n" +
"        int size=(IntPtr.Size==8?24:16)+name.Length;\n" +
"        IntPtr b=Marshal.AllocHGlobal(size);\n" +
"        try{\n" +
"            for(int i=0;i<size;i++)Marshal.WriteByte(b,i,0);\n" +
"            Marshal.WriteByte(b,replace?(byte)1:(byte)0);\n" +
"            // Native same-directory rename: NULL RootDirectory + a fixed simple name\n" +
"            // is relative to the source file parent, not the process working directory.\n" +
"            // The temp was opened relative to the retained, checked settings directory.\n" +
"            Marshal.WriteIntPtr(b,rootOffset,IntPtr.Zero);\n" +
"            Marshal.WriteInt32(b,lenOffset,name.Length);\n" +
"            Marshal.Copy(name,0,IntPtr.Add(b,nameOffset),name.Length);\n" +
"            IoStatus io;\n" +
"            const int FileRenameInformation=10;\n" +
"            int status=NtSetInformationFile(file,out io,b,(uint)size,FileRenameInformation);\n" +
"            if(status!=0)throw Error(\"SETTINGS_RENAME_FAILED\");\n" +
"            GC.KeepAlive(final);\n" +
"        }finally{Marshal.FreeHGlobal(b);}\n" +
"    }\n" +
"    public void ReplaceSettings(bool expectedExists,string expected,string content,bool cache) {\n" +
"        if(disposed)throw Error(\"HANDLE_CLOSED\");\n" +
"        if(String.IsNullOrEmpty(content)||content.Length>1398104|| (expected==null||expected.Length>1398104||(!expectedExists&&expected.Length!=0)))throw Error(\"SETTINGS_TOO_LARGE\");\n" +
"        byte[] bytes=Convert.FromBase64String(content);\n" +
"        if(bytes.Length>SettingsLimit)throw Error(\"SETTINGS_TOO_LARGE\");\n" +
"        // Create-only lock with delete-on-close coordinates all cooperating writers.\n" +
"        // A pre-existing lock (including a link) never gets opened or overwritten.\n" +
"        using(var gate=OpenRelative(final,cache?CacheLock:SettingsLock,WriteData|DeleteAccess,0,FileCreate,NonDirectory|DeleteOnClose)){\n" +
"            CheckHandle(gate,false);\n" +
"            if(!String.Equals(ReadSettings(cache),expectedExists?expected:null,StringComparison.Ordinal))throw Error(\"SETTINGS_CONFLICT\");\n" +
"            string name=(cache?\"ide-hub-project-cache-\":\"ide-hub-settings-\")+Guid.NewGuid().ToString(\"N\")+\".tmp\";\n" +
"            using(var temp=OpenRelative(final,name,WriteData|DeleteAccess,0,FileCreate,NonDirectory)){\n" +
"                bool renamed=false;\n" +
"                try{\n" +
"                    CheckHandle(temp,false);\n" +
"                    using(var stream=new FileStream(new SafeFileHandle(temp.DangerousGetHandle(),false),FileAccess.Write,4096,false)){\n" +
"                        stream.Write(bytes,0,bytes.Length);stream.Flush(true);\n" +
"                    }\n" +
"                    GC.KeepAlive(temp);\n" +
"                    // Re-read the current fixed file under the cooperative lock.\n" +
"                    // Rename is relative to the same retained directory, never follows\n" +
"                    // the destination name as a file to be written.\n" +
"                    if(!String.Equals(ReadSettings(cache),expectedExists?expected:null,StringComparison.Ordinal))throw Error(\"SETTINGS_CONFLICT\");\n" +
"                    Recheck();\n" +
"                    RenameSettings(temp,expectedExists,cache);\n" +
"                    renamed=true;\n" +
"                }catch{if(!renamed){try{MarkDelete(temp);}catch{Console.Error.WriteLine(\"SETTINGS_TEMP_CLEANUP_FAILED\");}}throw;}\n" +
"            }\n" +
"        }\n" +
"    }\n" +
"    public void Dispose(){\n" +
"        if(disposed)return;disposed=true;\n" +
"        for(int i=held.Count-1;i>=0;i--)held[i].Dispose();\n" +
"        held.Clear();\n" +
"    }\n" +
"}\n";
