export interface RobloxGameItem {
  id: string;
  title: string;
  gameUrl: string;
  placeId: string | null;
  universeId: string | null;
  developerName: string;
  discordUrl: string | null;
  imageUrl: string;
  iconUrl: string | null;
  playingCount: number;
  visitsCount: number;
  isActive: boolean;
  order: number;
}

export interface RobloxGameMeta {
  placeId: string;
  universeId: string;
  title: string;
  developerName: string;
  imageUrl: string;
  iconUrl: string | null;
  playingCount: number;
  visitsCount: number;
  canonicalUrl: string;
}
