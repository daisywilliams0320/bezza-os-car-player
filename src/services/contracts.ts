/** Future native integration contracts. No Android implementation is installed by this prototype. */
import type {Tune} from '../AudioEngine';
export type FeatureState='supported'|'preview'|'unavailable'|'unknown';
export type Capability={state:FeatureState;reason:string};
export interface HardwareCapabilities {
  mediaSession:Capability; equalizer:Capability; bassBoost:Capability; dynamics:Capability;
  spatializer:Capability; dolby:Capability; dts:Capability; channelDSP:Capability;
  bluetoothAudio:Capability; androidAuto:Capability; carPlay:Capability; gps:Capability;
  reverseCamera:Capability; steeringWheel:Capability; radio:Capability;
}
export interface AudioAdapter {capabilities():Promise<HardwareCapabilities>;apply(tuning:Tune):Promise<void>;setBypass(enabled:boolean):Promise<void>;setVolume(percent:number):Promise<void>}
export interface MediaAdapter {play():Promise<void>;pause():Promise<void>;skip(direction:-1|1):Promise<void>;metadata():Promise<{title:string;artist:string;duration:number}>}
export interface ProjectionAdapter {connect(provider:'Android Auto'|'CarPlay',transport:'usb'|'wireless'):Promise<Capability>;disconnect():Promise<void>}
export interface VehicleAdapter {speed():Promise<number|null>;position():Promise<{lat:number;lon:number}|null>;reverseState():Promise<boolean|null>;subscribeSteeringWheel(listener:(key:string)=>void):()=>void}
export const browserCapabilities:HardwareCapabilities={
 mediaSession:{state:'supported',reason:'Browser Media Session on shared local playback, where supported'},
 equalizer:{state:'supported',reason:'Web Audio 10-band EQ on local files'},bassBoost:{state:'supported',reason:'Web Audio low-shelf filter'},
 dynamics:{state:'supported',reason:'Web Audio compressor and peak-protection compressor'},
 spatializer:{state:'preview',reason:'Stereo widening only; not Android Spatializer'},
 dolby:{state:'unknown',reason:'Browser cannot verify licensed head-unit Dolby implementation'},dts:{state:'unknown',reason:'Browser cannot verify licensed head-unit DTS implementation'},
 channelDSP:{state:'preview',reason:'No independent four-channel routing'},bluetoothAudio:{state:'preview',reason:'Native Bluetooth audio adapter required'},
 androidAuto:{state:'preview',reason:'Native authorised receiver required'},carPlay:{state:'preview',reason:'Native authorised receiver required'},
 gps:{state:'supported',reason:'Browser Geolocation API with explicit permission; no vehicle GPS assurance'},reverseCamera:{state:'preview',reason:'No hardware camera connection'},steeringWheel:{state:'unknown',reason:'Native vendor harness integration required'},radio:{state:'unavailable',reason:'Native tuner hardware required'}
};
