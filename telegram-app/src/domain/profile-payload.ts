import type {Profile,ApiResult} from '../services/contracts';
export function captureProfileConfig(profile:Profile|null){
  return profile?.energyConfigHash&&profile.wallet.energyConfig
    ?{owner:profile.id,hash:profile.energyConfigHash,config:structuredClone(profile.wallet.energyConfig)}:null;
}
export function hydrateProfile(result:ApiResult,captured:ReturnType<typeof captureProfileConfig>){
  const p=result.profile;if(!p||p.wallet.energyConfig)return;
  if(result.profilePayloadVersion!==1||!captured||p.id!==captured.owner||p.energyConfigHash!==captured.hash)throw Error('profile_invalid');
  p.wallet.energyConfig=captured.config;
}
