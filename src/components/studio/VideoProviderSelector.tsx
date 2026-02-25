export type VideoProvider = 'runway' | 'luma' | 'kling' | 'seedance';

// VideoProviderSelector is intentionally hidden from users.
// The provider is fixed internally (luma) and not exposed in the UI.
export const VideoProviderSelector = () => null;

