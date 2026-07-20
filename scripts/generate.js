'use strict';
/**
 * Generates the license-detection benchmark fixtures under license-test/packages/
 * and license-test/app/. Each package is a self-contained fake npm module that
 * exercises one license-metadata edge case (SPDX id, deprecated fields, missing
 * fields, conflicting sources, non-standard strings, dual licensing, etc.).
 *
 * Re-run with `node scripts/generate.js` any time you edit the PACKAGES list
 * below; it always regenerates packages/ and app/package.json from scratch.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const TEXT_DIR = path.join(__dirname, 'license-texts');
const PACKAGES_DIR = path.join(ROOT, 'packages');
const APP_DIR = path.join(ROOT, 'app');

function licenseText(id) {
  return fs.readFileSync(path.join(TEXT_DIR, `${id}.txt`), 'utf8');
}

const MIT_TEXT = licenseText('MIT');
const APACHE_TEXT = licenseText('Apache-2.0');
const BSD2_TEXT = licenseText('BSD-2-Clause');
const BSD3_TEXT = licenseText('BSD-3-Clause');
const ISC_TEXT = licenseText('ISC');
const GPL3_TEXT = licenseText('GPL-3.0-only');
const LGPL3_TEXT = licenseText('LGPL-3.0-only');
const AGPL3_TEXT = licenseText('AGPL-3.0-only');
const MPL2_TEXT = licenseText('MPL-2.0');
const CC0_TEXT = licenseText('CC0-1.0');
const WTFPL_TEXT = licenseText('WTFPL');
const UNLICENSE_TEXT = licenseText('Unlicense');

const INDEX_JS = 'module.exports = {};\n';

// Each entry describes one fixture package.
// - pkgJson: written verbatim as package.json (merged with name/version/main defaults)
// - files: map of extra filename -> content
// - note: what edge case this package tests / the expected human-verified answer
const PACKAGES = [
  {
    dir: 'pkg-mit',
    pkgJson: { license: 'MIT' },
    files: { 'LICENSE': MIT_TEXT },
    note: 'Baseline case: valid SPDX id in package.json, matching LICENSE file. Expected: MIT.',
  },
  {
    dir: 'pkg-apache',
    pkgJson: { license: 'Apache-2.0' },
    files: {
      'LICENSE': APACHE_TEXT,
      'NOTICE': 'pkg-apache\nCopyright 2026 License Benchmark Project\n\nThis product includes software developed as part of the license-test benchmark.\n',
    },
    note: 'Apache-2.0 with a NOTICE file present alongside LICENSE. Expected: Apache-2.0.',
  },
  {
    dir: 'pkg-bsd-2-clause',
    pkgJson: { license: 'BSD-2-Clause' },
    files: { 'LICENSE': BSD2_TEXT },
    note: 'Expected: BSD-2-Clause.',
  },
  {
    dir: 'pkg-bsd-3-clause',
    pkgJson: { license: 'BSD-3-Clause' },
    files: { 'LICENSE': BSD3_TEXT },
    note: 'Expected: BSD-3-Clause. Tests that scanners distinguish it from BSD-2-Clause (extra non-endorsement clause).',
  },
  {
    dir: 'pkg-isc',
    pkgJson: { license: 'ISC' },
    files: { 'LICENSE': ISC_TEXT },
    note: 'Expected: ISC. Commonly confused with MIT by naive scanners since both are short permissive texts.',
  },
  {
    dir: 'pkg-gpl',
    pkgJson: { license: 'GPL-3.0-only' },
    files: { 'COPYING': GPL3_TEXT },
    note: 'Copyleft license stored in COPYING instead of LICENSE. Expected: GPL-3.0-only.',
  },
  {
    dir: 'pkg-lgpl',
    pkgJson: { license: 'LGPL-3.0-only' },
    files: { 'COPYING': LGPL3_TEXT, 'COPYING.LESSER': LGPL3_TEXT },
    note: 'Expected: LGPL-3.0-only.',
  },
  {
    dir: 'pkg-agpl',
    pkgJson: { license: 'AGPL-3.0-only' },
    files: { 'LICENSE': AGPL3_TEXT },
    note: 'Expected: AGPL-3.0-only. Network-copyleft; commonly flagged by policy engines even when GPL-3.0 is allowed.',
  },
  {
    dir: 'pkg-mpl',
    pkgJson: { license: 'MPL-2.0' },
    files: { 'LICENSE': MPL2_TEXT },
    note: 'Expected: MPL-2.0. Weak/file-level copyleft.',
  },
  {
    dir: 'pkg-cc0',
    pkgJson: { license: 'CC0-1.0' },
    files: { 'LICENSE': CC0_TEXT },
    note: 'Expected: CC0-1.0 (public-domain dedication, not OSI-approved "license" per se).',
  },
  {
    dir: 'pkg-wtfpl',
    pkgJson: { license: 'WTFPL' },
    files: { 'LICENSE': WTFPL_TEXT },
    note: 'Expected: WTFPL. Tests handling of profanity/informal license text some scanners mishandle.',
  },
  {
    dir: 'pkg-unlicense-spdx',
    pkgJson: { license: 'Unlicense' },
    files: { 'LICENSE': UNLICENSE_TEXT, 'UNLICENSE': UNLICENSE_TEXT },
    note: 'The real SPDX "Unlicense" (public domain). Deliberately name-confusable with npm\'s "UNLICENSED" marker (see pkg-unlicensed) — tests whether scanners conflate the two.',
  },
  {
    dir: 'pkg-unlicensed',
    pkgJson: { license: 'UNLICENSED' },
    files: {},
    note: 'npm\'s "UNLICENSED" is not an SPDX id — it means "all rights reserved / not licensed for reuse". No LICENSE file on purpose. Expected: proprietary/no-license, NOT the public-domain Unlicense.',
  },
  {
    dir: 'pkg-no-license',
    pkgJson: {},
    files: {},
    note: 'No license field, no LICENSE file, no mention anywhere. Expected: NOASSERTION / unknown.',
  },
  {
    dir: 'pkg-license-in-readme',
    pkgJson: {},
    files: {
      'README.md': '# pkg-license-in-readme\n\nA fixture package with no `license` field and no LICENSE file.\n\n## License\n\nThis project is licensed under the terms of the MIT License.\n',
    },
    note: 'License is only asserted in prose inside README.md, not in package.json or a LICENSE file. Expected: MIT if the scanner does full-text/README scanning, NOASSERTION if it only reads package metadata + LICENSE files.',
  },
  {
    dir: 'pkg-see-license',
    pkgJson: { license: 'SEE LICENSE IN LICENSE.txt' },
    files: {
      'LICENSE.txt': 'Custom License\n\nThis software may only be used internally within Example Company and its\nwholly-owned subsidiaries. Redistribution outside the company is prohibited\nwithout prior written consent.\n',
    },
    note: 'npm "SEE LICENSE IN <file>" convention pointing at a fully custom, non-SPDX license text. Expected: custom/unmatched license, scanner should surface the referenced file.',
  },
  {
    dir: 'pkg-license-object',
    pkgJson: { license: { type: 'MIT', url: 'https://opensource.org/licenses/MIT' } },
    files: { 'LICENSE': MIT_TEXT },
    note: 'Deprecated (pre-npm 2.x era) `license` object form instead of an SPDX string. Expected: MIT, if the scanner still supports the legacy shape.',
  },
  {
    dir: 'pkg-licenses-array',
    pkgJson: {
      licenses: [
        { type: 'MIT', url: 'https://opensource.org/licenses/MIT' },
        { type: 'Apache-2.0', url: 'https://www.apache.org/licenses/LICENSE-2.0' },
      ],
    },
    files: { 'LICENSE-MIT': MIT_TEXT, 'LICENSE-APACHE': APACHE_TEXT },
    note: 'Deprecated plural `licenses` array form (dual license). Expected: MIT OR Apache-2.0, if legacy shape is supported.',
  },
  {
    dir: 'pkg-commercial',
    pkgJson: { license: 'Commercial' },
    files: {},
    note: '"Commercial" is not an SPDX identifier. Expected: unknown/non-SPDX, commonly bucketed as proprietary by policy engines.',
  },
  {
    dir: 'pkg-proprietary',
    pkgJson: { license: 'Proprietary' },
    files: {},
    note: 'Same as pkg-commercial but with the more common "Proprietary" string. Expected: unknown/non-SPDX.',
  },
  {
    dir: 'pkg-dual-or',
    pkgJson: { license: '(MIT OR Apache-2.0)' },
    files: { 'LICENSE-MIT': MIT_TEXT, 'LICENSE-APACHE': APACHE_TEXT },
    note: 'Valid SPDX license expression, disjunctive dual license. Expected: MIT OR Apache-2.0 (consumer picks either).',
  },
  {
    dir: 'pkg-dual-and',
    pkgJson: { license: '(MIT AND Apache-2.0)' },
    files: { 'LICENSE-MIT': MIT_TEXT, 'LICENSE-APACHE': APACHE_TEXT },
    note: 'Valid SPDX license expression, conjunctive dual license (both apply, e.g. different files under different licenses). Expected: MIT AND Apache-2.0.',
  },
  {
    dir: 'pkg-nonstandard-spdx',
    pkgJson: { license: 'Apache 2.0' },
    files: { 'LICENSE': APACHE_TEXT },
    note: '"Apache 2.0" (space, no version-dash) is an invalid SPDX expression — the correct id is "Apache-2.0". LICENSE file content is the real, correct Apache-2.0 text. Expected: metadata field fails strict SPDX validation even though the bundled LICENSE file is unambiguous; tests whether the scanner falls back to file-content detection.',
  },
  {
    dir: 'pkg-mismatched',
    pkgJson: { license: 'MIT' },
    files: { 'LICENSE': APACHE_TEXT },
    note: 'Deliberate conflict: package.json declares MIT but the LICENSE file is the full text of Apache-2.0. Expected: a good scanner should flag a metadata/file-content mismatch instead of trusting either source blindly.',
  },
];

function writePackageJson(dir, pkgJson) {
  const full = Object.assign(
    { name: dir, version: '1.0.0', private: true, main: 'index.js' },
    pkgJson
  );
  // Keep `main` last-ish but name/version first for readability.
  const ordered = { name: full.name, version: full.version };
  for (const key of Object.keys(full)) {
    if (key === 'name' || key === 'version') continue;
    ordered[key] = full[key];
  }
  fs.writeFileSync(path.join(PACKAGES_DIR, dir, 'package.json'), JSON.stringify(ordered, null, 2) + '\n');
}

function resetDir(dir) {
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
}

function main() {
  resetDir(PACKAGES_DIR);

  for (const pkg of PACKAGES) {
    const dir = path.join(PACKAGES_DIR, pkg.dir);
    fs.mkdirSync(dir, { recursive: true });
    writePackageJson(pkg.dir, pkg.pkgJson);
    fs.writeFileSync(path.join(dir, 'index.js'), INDEX_JS);
    for (const [filename, content] of Object.entries(pkg.files || {})) {
      fs.writeFileSync(path.join(dir, filename), content);
    }
  }

  fs.mkdirSync(APP_DIR, { recursive: true });
  const deps = {};
  for (const pkg of PACKAGES) {
    deps[pkg.dir] = `file:../packages/${pkg.dir}`;
  }
  const appPkgJson = {
    name: 'license-test-app',
    version: '1.0.0',
    private: true,
    description: 'Consumer app that installs every fixture package as a file: dependency, so license scanners see them under node_modules exactly as if installed from the registry.',
    dependencies: deps,
  };
  fs.writeFileSync(path.join(APP_DIR, 'package.json'), JSON.stringify(appPkgJson, null, 2) + '\n');

  const expected = PACKAGES.map((pkg) => ({
    package: pkg.dir,
    declaredLicense: pkg.pkgJson.license || pkg.pkgJson.licenses || null,
    files: Object.keys(pkg.files || {}),
    note: pkg.note,
  }));
  fs.writeFileSync(path.join(ROOT, 'expected.json'), JSON.stringify(expected, null, 2) + '\n');

  console.log(`Generated ${PACKAGES.length} fixture packages under ${path.relative(ROOT, PACKAGES_DIR)}/`);
  console.log(`Wrote consumer manifest to ${path.relative(ROOT, APP_DIR)}/package.json`);
  console.log(`Wrote expectations manifest to ${path.relative(ROOT, path.join(ROOT, 'expected.json'))}`);
}

main();
