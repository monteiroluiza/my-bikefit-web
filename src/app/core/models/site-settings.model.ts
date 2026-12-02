export type HeroMediaType = 'image' | 'video';

export interface SiteSettings {
  heroTitle: string;
  heroSubtitle: string;
  heroMediaId: string | null;
  heroMediaUrl: string | null;
  heroMediaType: HeroMediaType | null;
  updatedAt: string;
}

export interface SiteSettingsRequest {
  heroTitle: string;
  heroSubtitle: string;
  /** Nulo remove o banner; para manter o atual, envie o id salvo. */
  heroMediaId: string | null;
}

export interface MediaUpload {
  id: string;
  url: string;
  kind: HeroMediaType;
  mimeType: string;
  sizeBytes: number;
  width: number | null;
  height: number | null;
  altText: string | null;
}
