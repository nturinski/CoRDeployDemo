export interface User {
  id: string;
  email: string;
  displayName: string;
  createdAt: string;
  updatedAt: string;
}

export interface Couple {
  id: string;
  user1Id: string;
  user2Id: string;
  createdAt: string;
}

export interface CoupleInvite {
  id: string;
  inviterUserId: string;
  partnerEmail: string;
  inviteCode: string;
  status: 'pending' | 'accepted' | 'expired';
  createdAt: string;
}

export interface Photo {
  id: string;
  coupleId: string;
  uploadedByUserId: string;
  blobUrl: string;
  caption: string | null;
  fileName: string;
  fileSize: number;
  mimeType: string;
  createdAt: string;
}

export interface ScrapbookPage {
  id: string;
  coupleId: string;
  title: string;
  layout: string | null;
  status: 'draft' | 'decorated' | 'complete';
  createdAt: string;
  updatedAt: string;
}

export interface Sticker {
  id: string;
  pageId: string;
  photoId: string;
  emoji: string;
  x: number;
  y: number;
  scale: number;
  rotation: number;
  createdAt: string;
}

export interface TimelineEntry {
  photo: Photo;
  uploadedBy: User;
  page: ScrapbookPage | null;
}
