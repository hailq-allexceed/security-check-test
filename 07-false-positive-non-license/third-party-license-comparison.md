# Dependency evaluation notes

Internal notes comparing candidate libraries before picking one. This
document does **not** declare the license of this project — it only
discusses the licenses of *other* projects we considered.

| Library | License | Verdict |
|---|---|---|
| `left-pad-alt` | MIT | rejected — unmaintained |
| `fast-json` | Apache-2.0 | shortlisted |
| `strict-parser` | GPL-3.0 | rejected — copyleft incompatible with our distribution model |
| `data-utils` | BSD-3-Clause | shortlisted |

We ultimately went with `fast-json` (Apache-2.0) as a dependency. See the
`manifests/` fixtures elsewhere in this repo for how *our own* license is
actually declared — this file is just meeting notes.
