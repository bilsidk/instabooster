// MUST be the first import. It installs global.crypto.getRandomValues, which
// getDeviceId() uses to mint the device identity. Imported here rather than in
// api.js because the polyfill has to be in place before any module that touches
// crypto is evaluated.
import 'react-native-get-random-values';

import { AppRegistry } from 'react-native';
import App from './src/App';
import { name as appName } from './app.json';

AppRegistry.registerComponent(appName, () => App);
