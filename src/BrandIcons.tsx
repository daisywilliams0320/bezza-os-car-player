import React from 'react';
import {siAndroidauto,siApple,siGooglemaps,siWaze,siSpotify,siBluetooth} from 'simple-icons';
import {CarFront} from 'lucide-react';
const brands={AndroidAuto:siAndroidauto,Apple:siApple,Maps:siGooglemaps,Waze:siWaze,Spotify:siSpotify,Bluetooth:siBluetooth};
type Key=keyof typeof brands;
export function BrandIcon({name,size=24}:{name:Key,size?:number}){const b=brands[name];return <svg role="img" aria-label={b.title} width={size} height={size} viewBox="0 0 24 24" fill="currentColor"><path d={b.path}/></svg>}
export const AndroidAutoIcon=({size=24}:{size?:number})=><BrandIcon name="AndroidAuto" size={size}/>;
export const CarPlayIcon=({size=24}:{size?:number})=><span className="carplay-icon" style={{width:size,height:size}}><BrandIcon name="Apple" size={size*.64}/><CarFront size={size*.55}/></span>;
export const MapsIcon=({size=24}:{size?:number})=><BrandIcon name="Maps" size={size}/>;
export const WazeIcon=({size=24}:{size?:number})=><BrandIcon name="Waze" size={size}/>;
export const SpotifyIcon=({size=24}:{size?:number})=><BrandIcon name="Spotify" size={size}/>;
export const BluetoothIcon=({size=24}:{size?:number})=><BrandIcon name="Bluetooth" size={size}/>;
