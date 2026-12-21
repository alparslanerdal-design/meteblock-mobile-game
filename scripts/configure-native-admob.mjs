import fs from 'node:fs';
import path from 'node:path';

/**
 * Configures required Google AdMob & iOS ATT metadata in native Android & iOS projects.
 * Uses Google's official Test App IDs by default so native builds launch cleanly out of the box.
 * Replace with your real AdMob App IDs before uploading to Google Play / Apple App Store.
 */

const ANDROID_TEST_APP_ID = 'ca-app-pub-3940256099942544~3347511713';
const IOS_TEST_APP_ID = 'ca-app-pub-3940256099942544~1458002511';

const androidManifestPath = path.resolve('android/app/src/main/AndroidManifest.xml');
if (fs.existsSync(androidManifestPath)) {
  let manifest = fs.readFileSync(androidManifestPath, 'utf8');
  if (!manifest.includes('com.google.android.gms.ads.APPLICATION_ID')) {
    const metaTag = `\n        <!-- Google AdMob App ID (replace with your live Android App ID before Play Store release) -->\n        <meta-data\n            android:name="com.google.android.gms.ads.APPLICATION_ID"\n            android:value="${ANDROID_TEST_APP_ID}" />\n    </application>`;
    manifest = manifest.replace('</application>', metaTag);
    fs.writeFileSync(androidManifestPath, manifest, 'utf8');
    console.log('✓ Injected AdMob APPLICATION_ID into AndroidManifest.xml');
  } else {
    console.log('• AndroidManifest.xml already contains AdMob APPLICATION_ID');
  }
}

const iosInfoPlistPath = path.resolve('ios/App/App/Info.plist');
if (fs.existsSync(iosInfoPlistPath)) {
  let plist = fs.readFileSync(iosInfoPlistPath, 'utf8');
  if (!plist.includes('GADApplicationIdentifier')) {
    const adMobBlock = `\t<!-- Google AdMob App ID (replace with your live iOS App ID before App Store release) -->
\t<key>GADApplicationIdentifier</key>
\t<string>${IOS_TEST_APP_ID}</string>
\t<key>NSUserTrackingUsageDescription</key>
\t<string>Bu izin size daha uygun reklamlar gösterebilmemiz için kullanılır. / This identifier is used to deliver personalized ads to you.</string>
\t<key>SKAdNetworkItems</key>
\t<array>
\t\t<dict>
\t\t\t<key>SKAdNetworkIdentifier</key>
\t\t\t<string>cstr6suwn9.skadnetwork</string>
\t\t</dict>
\t\t<dict>
\t\t\t<key>SKAdNetworkIdentifier</key>
\t\t\t<string>4fzdc2evr5.skadnetwork</string>
\t\t</dict>
\t\t<dict>
\t\t\t<key>SKAdNetworkIdentifier</key>
\t\t\t<string>2fnua5tdw4.skadnetwork</string>
\t\t</dict>
\t\t<dict>
\t\t\t<key>SKAdNetworkIdentifier</key>
\t\t\t<string>ydx93a7ass.skadnetwork</string>
\t\t</dict>
\t\t<dict>
\t\t\t<key>SKAdNetworkIdentifier</key>
\t\t\t<string>v72qych5uu.skadnetwork</string>
\t\t</dict>
\t</array>
</dict>`;
    const lastIdx = plist.lastIndexOf('</dict>');
    if (lastIdx !== -1) {
      plist = plist.slice(0, lastIdx) + adMobBlock + plist.slice(lastIdx + '</dict>'.length);
      fs.writeFileSync(iosInfoPlistPath, plist, 'utf8');
      console.log('✓ Injected AdMob GADApplicationIdentifier, ATT & SKAdNetwork into iOS Info.plist');
    }
  } else {
    console.log('• iOS Info.plist already contains GADApplicationIdentifier');
  }
}
