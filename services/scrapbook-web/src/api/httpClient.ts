import type { ApiClient } from "./client";
import type {
  User,
  Couple,
  Photo,
  ScrapbookPage,
  Sticker,
  TimelineEntry,
  PaginatedResponse,
} from "./types";

const BASE = "/api";

function getToken(): string | null {
  return localStorage.getItem("auth-token");
}

export function setToken(token: string | null): void {
  if (token) {
    localStorage.setItem("auth-token", token);
  } else {
    localStorage.removeItem("auth-token");
    localStorage.removeItem("auth-user");
  }
}

export function createDevToken(userId: string, email: string): string {
  const header = btoa(JSON.stringify({ alg: "none", typ: "JWT" }));
  const payload = btoa(JSON.stringify({ sub: userId, email }));
  return `${header}.${payload}.`;
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    ...(options?.headers as Record<string, string> ?? {}),
    ...(options?.body instanceof FormData
      ? {}
      : { "Content-Type": "application/json" }),
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body?.error?.message ?? `Request failed: ${res.status}`);
  }
  if (res.status === 204) return undefined as unknown as T;
  return res.json();
}

export const httpClient: ApiClient = {
  async getHealth() {
    return request<{ status: string }>("/health");
  },

  async register(displayName: string, email: string) {
    const data = await request<{ user: User }>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ displayName, email }),
    });
    return data.user;
  },

  async getMe() {
    const data = await request<{ user: User }>("/users/me");
    return data.user;
  },

  async coupleInvite(partnerEmail: string) {
    const data = await request<{ invite: { id: string; inviterUserId: string; partnerEmail: string; inviteCode: string; status: string; createdAt: string } }>("/couples/invite", {
      method: "POST",
      body: JSON.stringify({ partnerEmail }),
    });
    return {
      id: data.invite.id,
      user1Id: data.invite.inviterUserId,
      user2Id: "",
      inviteCode: data.invite.inviteCode,
      status: "pending" as const,
      createdAt: data.invite.createdAt,
    };
  },

  async acceptInvite(inviteCode: string) {
    const data = await request<{ couple: Couple }>("/couples/accept", {
      method: "POST",
      body: JSON.stringify({ inviteCode }),
    });
    return data.couple;
  },

  async getCoupleMe() {
    const data = await request<{ couple: Couple }>("/couples/me");
    return data.couple;
  },

  async getPendingInvites() {
    const data = await request<{ invites: { id: string; inviteCode: string; inviterEmail: string; inviterName: string; createdAt: string }[] }>("/couples/invites/pending");
    return data.invites;
  },

  async uploadPhoto(file: File, caption?: string) {
    const formData = new FormData();
    formData.append("file", file);
    if (caption) formData.append("caption", caption);
    const data = await request<{ photo: { id: string; coupleId: string; uploadedByUserId: string; blobUrl: string; fileName: string; fileSize: number; mimeType: string; caption?: string; createdAt: string } }>("/photos/upload", {
      method: "POST",
      body: formData,
    });
    const p = data.photo;
    return {
      id: p.id,
      coupleId: p.coupleId,
      uploadedBy: p.uploadedByUserId,
      url: p.blobUrl,
      thumbnailUrl: p.blobUrl,
      filename: p.fileName,
      sizeBytes: p.fileSize,
      caption: p.caption,
      createdAt: p.createdAt,
    } as Photo;
  },

  async listPhotos(page = 1, pageSize = 20) {
    const data = await request<{ photos: Array<{ id: string; coupleId: string; uploadedByUserId: string; blobUrl: string; fileName: string; fileSize: number; mimeType: string; caption?: string; createdAt: string }> }>(`/photos?page=${page}&pageSize=${pageSize}`);
    const items: Photo[] = data.photos.map((p) => ({
      id: p.id,
      coupleId: p.coupleId,
      uploadedBy: p.uploadedByUserId,
      url: p.blobUrl,
      thumbnailUrl: p.blobUrl,
      filename: p.fileName,
      sizeBytes: p.fileSize,
      caption: p.caption,
      createdAt: p.createdAt,
    }));
    return { items, total: items.length, page, pageSize } as PaginatedResponse<Photo>;
  },

  async deletePhoto(photoId: string) {
    await request<void>(`/photos/${photoId}`, { method: "DELETE" });
  },

  async createPage(title: string) {
    const data = await request<{ page: { id: string; coupleId: string; title: string; status: string; createdAt: string; updatedAt: string } }>("/pages", {
      method: "POST",
      body: JSON.stringify({ title }),
    });
    const pg = data.page;
    return {
      id: pg.id,
      coupleId: pg.coupleId,
      title: pg.title,
      coverPhotoUrl: undefined,
      photoCount: 0,
      status: capitalize(pg.status) as ScrapbookPage["status"],
      createdAt: pg.createdAt,
      updatedAt: pg.updatedAt,
    } as ScrapbookPage;
  },

  async listPages() {
    const data = await request<{ pages: Array<{ id: string; coupleId: string; title: string; layout: string | null; status: string; createdAt: string; updatedAt: string }> }>("/pages");
    return data.pages.map((pg) => ({
      id: pg.id,
      coupleId: pg.coupleId,
      title: pg.title,
      coverPhotoUrl: undefined,
      photoCount: 0,
      status: capitalize(pg.status) as ScrapbookPage["status"],
      createdAt: pg.createdAt,
      updatedAt: pg.updatedAt,
    })) as ScrapbookPage[];
  },

  async getPage(pageId: string) {
    const data = await request<{ page: { id: string; coupleId: string; title: string; layout: string | null; status: string; createdAt: string; updatedAt: string }; photos: unknown[]; stickers: unknown[] }>(`/pages/${pageId}`);
    const pg = data.page;
    return {
      id: pg.id,
      coupleId: pg.coupleId,
      title: pg.title,
      coverPhotoUrl: undefined,
      photoCount: (data.photos ?? []).length,
      status: capitalize(pg.status) as ScrapbookPage["status"],
      createdAt: pg.createdAt,
      updatedAt: pg.updatedAt,
    } as ScrapbookPage;
  },

  async updatePage(pageId: string, updates: Partial<Pick<ScrapbookPage, "title" | "status">>) {
    const body: Record<string, unknown> = {};
    if (updates.title) body.title = updates.title;
    if (updates.status) body.status = updates.status;
    const data = await request<{ page: { id: string; coupleId: string; title: string; layout: string | null; status: string; createdAt: string; updatedAt: string } }>(`/pages/${pageId}`, {
      method: "PUT",
      body: JSON.stringify(body),
    });
    const pg = data.page;
    return {
      id: pg.id,
      coupleId: pg.coupleId,
      title: pg.title,
      coverPhotoUrl: undefined,
      photoCount: 0,
      status: capitalize(pg.status) as ScrapbookPage["status"],
      createdAt: pg.createdAt,
      updatedAt: pg.updatedAt,
    } as ScrapbookPage;
  },

  async deletePage(pageId: string) {
    await request<void>(`/pages/${pageId}`, { method: "DELETE" });
  },

  async placeSticker(pageId: string, sticker: Omit<Sticker, "id" | "pageId">) {
    const data = await request<{ sticker: { id: string; pageId: string; photoId: string; emoji: string; x: number; y: number; scale: number; rotation: number; createdAt: string } }>(`/pages/${pageId}/stickers`, {
      method: "POST",
      body: JSON.stringify(sticker),
    });
    const s = data.sticker;
    return {
      id: s.id,
      pageId: s.pageId,
      type: s.emoji,
      positionX: s.x,
      positionY: s.y,
      rotation: s.rotation,
      scale: s.scale,
    } as Sticker;
  },

  async deleteSticker(stickerId: string) {
    await request<void>(`/stickers/${stickerId}`, { method: "DELETE" });
  },

  async getTimeline() {
    const data = await request<{ entries: Array<{ photo: { id: string; coupleId: string; uploadedByUserId: string; blobUrl: string; fileName: string; fileSize: number; mimeType: string; caption?: string; createdAt: string }; uploadedBy: { id: string; displayName: string; email: string }; page: unknown | null }> }>("/timeline");
    return data.entries.map((entry) => ({
      id: entry.photo.id,
      coupleId: entry.photo.coupleId,
      photo: {
        id: entry.photo.id,
        coupleId: entry.photo.coupleId,
        uploadedBy: entry.photo.uploadedByUserId,
        url: entry.photo.blobUrl,
        thumbnailUrl: entry.photo.blobUrl,
        filename: entry.photo.fileName,
        sizeBytes: entry.photo.fileSize,
        caption: entry.photo.caption,
        createdAt: entry.photo.createdAt,
      } as Photo,
      uploaderName: entry.uploadedBy.displayName,
      uploaderAvatar: undefined,
      createdAt: entry.photo.createdAt,
    })) as TimelineEntry[];
  },
};

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
