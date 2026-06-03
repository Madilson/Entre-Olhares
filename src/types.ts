export type ReadingMode = 'spotlight' | 'line-slider' | 'hold-to-reveal' | 'static-protected';

export interface SecuritySettings {
  readingMode: ReadingMode;
  watermarkText: string;
  watermarkOpacity: number;
  antiOcrNoise: boolean;
  blurOnFocusLoss: boolean;
  lensSize: number; // px radius for circular lens
  lineSliderHeight: number; // px height of active line band
  preventPrint: boolean;
  ephemeralHold: boolean; // only reveals while holding primary mouse button
  dynamicWatermarkColor: string;
}

export interface DocumentSession {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  settings: SecuritySettings;
  oneTimeView?: boolean;
  releaseGradually?: boolean;
  unlockedChaptersCount?: number;
  chaptersCount?: number;
}
