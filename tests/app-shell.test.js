// The app for iPhone and Android (app/): the things that must agree with the game and with each other.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, 'app', f), 'utf8');

test('one app id everywhere: it can never change after the first upload', () => {
  const id = JSON.parse(read('capacitor.config.json')).appId;
  assert.ok(read('ios/App/App.xcodeproj/project.pbxproj').includes(`PRODUCT_BUNDLE_IDENTIFIER = ${id};`)); assert.ok(read('android/app/build.gradle').includes(id)); assert.ok(read('android/app/src/main/res/values/strings.xml').includes(`>${id}<`));
});

test('every phone function the game asks for is in the app, for both phones', () => {
  const used = [...fs.readFileSync(path.join(root, 'js/device.js'), 'utf8').matchAll(/plugin\('(\w+)'\)/g)].map(m => m[1]), have = Object.keys(JSON.parse(read('package.json')).dependencies);
  assert.match(read('ios/App/App/CapacitorView.swift'), /jsName = "Taps"[\s\S]*name: "ready"[\s\S]*name: "play"/, 'our own plugin'); assert.match(read('ios/App/App/CapacitorView.swift'), /registerPluginInstance\(TapsPlugin\(\)\)/);
  assert.match(read('ios/App/App/CapacitorView.swift'), /registerPluginInstance\(ApplePlugin\(\)\)[\s\S]*jsName = "Apple"[\s\S]*name: "signIn"/); assert.match(read('ios/App/App/App.entitlements'), /applesignin/); assert.equal(read('ios/App/App.xcodeproj/project.pbxproj').match(/CODE_SIGN_ENTITLEMENTS = App\/App\.entitlements;/g).length, 2);
  for (const n of new Set(used)) { if (n === 'Taps' || n === 'Apple') continue; const p = '@capacitor/' + n.replace(/(?<!^)([A-Z])/g, '-$1').toLowerCase(); assert.ok(have.includes(p), p); assert.ok(read('ios/App/CapApp-SPM/Package.swift').includes(p), p + ' iPhone'); assert.ok(read('android/capacitor.settings.gradle').includes(p), p + ' Android'); }
});

test('the app stays upright, says what it uses, and the built game is not in the repository', () => {
  assert.doesNotMatch(read('ios/App/App/Info.plist'), /Landscape/); assert.match(read('android/app/src/main/AndroidManifest.xml'), /screenOrientation="portrait"/);
  assert.match(read('ios/App/App.xcodeproj/project.pbxproj'), /PrivacyInfo\.xcprivacy in Resources/); assert.match(read('ios/App/App/PrivacyInfo.xcprivacy'), /UserDefaults[\s\S]*FileTimestamp/);
  assert.match(read('.gitignore'), /^www\/$/m); assert.match(read('package.json'), /tools\/build\.mjs www --app/);
});

test('the app has the same version as the game', () => {
  const v = fs.readFileSync(path.join(root, 'data/version.js'), 'utf8').match(/VERSION = '([^']+)'/)[1], ios = [...read('ios/App/App.xcodeproj/project.pbxproj').matchAll(/MARKETING_VERSION = ([^;]+);/g)].map(m => m[1]);
  assert.deepEqual(ios, [v, v]); assert.ok(read('android/app/build.gradle').includes(`versionName "${v}"`));
});
