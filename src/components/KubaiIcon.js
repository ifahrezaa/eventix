import React from 'react';
import { SvgXml } from 'react-native-svg';
import { kubaiIcons } from '../data/kubaiIcons';

const mutedIcons = Object.fromEntries(
  Object.entries(kubaiIcons).map(([name, xml]) => [
    name,
    xml.replaceAll('#F05B3F', '#9A817A').replaceAll('#F9BDB2', '#D4C5C0'),
  ])
);

export default function KubaiIcon({ name, size = 24, muted = false }) {
  const xml = (muted ? mutedIcons : kubaiIcons)[name];
  if (!xml) return null;
  return <SvgXml xml={xml} width={size} height={size} />;
}
