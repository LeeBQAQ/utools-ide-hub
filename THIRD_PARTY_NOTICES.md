# Third-party notices — CH04 engineering integration

MIT is the approved design direction; the actual copyright holder and grant are pending confirmation. The project remains private and UNLICENSED. Do not distribute this engineering build.

| Dependency | Locked version | Declared license | Use |
|---|---|---|---|
| typescript | 5.9.3 | Apache-2.0 | development |
| esbuild | 0.25.12 | MIT | build |
| @esbuild/win32-x64 | 0.25.12 | MIT | platform build binary |
| @types/node | 20.19.43 | MIT | development |
| undici-types | 6.21.0 | MIT | transitive types |
| saxes | 6.0.0 | ISC (retain upstream notices) | CH02 history parser |
| xmlchars | 2.2.0 | MIT | saxes transitive dependency |

Package versions and lockfile are unchanged from CH01. Installed saxes and platform esbuild packages have no standalone license file. The following texts have been retained in the source tree:
- docs/third-party/saxes-6.0.0-LICENSE.txt: exact upstream tagged LICENSE retrieved from https://raw.githubusercontent.com/lddubeau/saxes/v6.0.0/LICENSE (including ISC and historical notices).
- docs/third-party/xmlchars-2.2.0-LICENSE.txt: copied from the locked installed package's LICENSE.
- docs/third-party/esbuild-0.25.12-LICENSE.md: copied from the locked installed esbuild package's LICENSE.md; the platform binary is from the same esbuild release. Recheck its applicable notices before distributing that binary.

CH04 bundles saxes and xmlchars into the preload. The complete archived license texts are copied byte-for-byte into the engineering dist as LICENSE-saxes.txt and LICENSE-xmlchars.txt. The TypeScript compiler, esbuild binary, type declarations and their licenses remain development-only and are not bundled into the plugin. The two bundled libraries and the exact runtime source list are checked by scripts/build.mjs. No dependency versions changed. Final release requires fresh dependency, source, asset, ownership and license review; this is not a release approval.
