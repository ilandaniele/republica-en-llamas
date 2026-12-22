import { Linking } from 'react-native';
import appConfig from '../../app.json';

export const createURL = (path: string): string => `${appConfig.expo.scheme}:///${path.replace(/^\//, '')}`;

export const getInitialURL = () => Linking.getInitialURL();

export const openURL = (url: string) => Linking.openURL(url);

export const addEventListener = (type: 'url', handler: (event: { url: string }) => void) =>
  Linking.addEventListener(type, handler);
