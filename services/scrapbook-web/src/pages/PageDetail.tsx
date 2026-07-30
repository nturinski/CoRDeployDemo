import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Card,
  Button,
  Title1,
  Title2,
  Body1,
  Caption1,
  Input,
  Field,
  Skeleton,
  SkeletonItem,
  MessageBar,
  MessageBarBody,
  MessageBarActions,
  makeStyles,
  tokens,
} from "@fluentui/react-components";
import {
  ArrowLeftRegular,
  EditRegular,
  DeleteRegular,
  ImageRegular,
} from "@fluentui/react-icons";
import { api } from "../api";

const useStyles = makeStyles({
  container: {
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalL,
  },
  header: {
    display: "flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalM,
  },
  titleRow: {
    display: "flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalM,
    flex: 1,
  },
  actions: {
    display: "flex",
    gap: tokens.spacingHorizontalS,
  },
  photoGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
    gap: tokens.spacingHorizontalM,
  },
  photoCard: {
    borderRadius: "12px",
    overflow: "hidden",
  },
  photoImage: {
    width: "100%",
    height: "160px",
    objectFit: "cover",
  },
  emptyState: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: tokens.spacingVerticalXXL,
    textAlign: "center",
    gap: tokens.spacingVerticalM,
  },
  emptyIcon: {
    fontSize: "48px",
    color: tokens.colorNeutralForeground2,
  },
});

interface PageDetail {
  id: string;
  title: string;
  layout: string | null;
  status: string;
  createdAt: string;
  photos: { id: string; blobUrl: string; caption?: string; fileName: string }[];
  stickers: { id: string; emoji: string; x: number; y: number }[];
}

export function PageDetailPage() {
  const styles = useStyles();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [page, setPage] = useState<PageDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState("");

  const fetchPage = () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    fetch(`/api/pages/${id}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("auth-token")}`,
      },
    })
      .then(async (res) => {
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body?.error?.message ?? `Failed to load page`);
        }
        return res.json();
      })
      .then((data) => {
        setPage(data.page
          ? { ...data.page, photos: data.photos ?? [], stickers: data.stickers ?? [] }
          : null
        );
        setTitle(data.page?.title ?? "");
        setLoading(false);
      })
      .catch((err: Error) => {
        setError(err.message);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchPage();
  }, [id]);

  const handleSaveTitle = async () => {
    if (!id || !title.trim()) return;
    try {
      await api.updatePage(id, { title: title.trim() });
      setEditing(false);
      fetchPage();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update");
    }
  };

  const handleDelete = async () => {
    if (!id) return;
    try {
      await api.deletePage(id);
      navigate("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete page");
    }
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <Skeleton>
          <SkeletonItem style={{ height: 40, marginBottom: 16 }} />
          <SkeletonItem style={{ height: 200 }} />
        </Skeleton>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.container}>
        <MessageBar intent="error">
          <MessageBarBody>{error}</MessageBarBody>
          <MessageBarActions>
            <Button onClick={fetchPage} size="small">Retry</Button>
          </MessageBarActions>
        </MessageBar>
        <Button icon={<ArrowLeftRegular />} onClick={() => navigate("/")}>
          Back to Scrapbook
        </Button>
      </div>
    );
  }

  if (!page) return null;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <Button
          icon={<ArrowLeftRegular />}
          appearance="subtle"
          onClick={() => navigate("/")}
        />
        <div className={styles.titleRow}>
          {editing ? (
            <Field style={{ flex: 1 }}>
              <Input
                value={title}
                onChange={(_e, data) => setTitle(data.value)}
                onKeyDown={(e) => { if (e.key === "Enter") handleSaveTitle(); }}
              />
            </Field>
          ) : (
            <Title1>{page.title}</Title1>
          )}
        </div>
        <div className={styles.actions}>
          {editing ? (
            <>
              <Button appearance="primary" onClick={handleSaveTitle}>Save</Button>
              <Button onClick={() => { setEditing(false); setTitle(page.title); }}>Cancel</Button>
            </>
          ) : (
            <>
              <Button icon={<EditRegular />} onClick={() => setEditing(true)}>Rename</Button>
              <Button icon={<DeleteRegular />} onClick={handleDelete}>Delete</Button>
            </>
          )}
        </div>
      </div>

      <Caption1>
        Created {new Date(page.createdAt).toLocaleDateString()} · {page.photos.length} photos · {page.stickers.length} stickers
      </Caption1>

      {/* Photos */}
      <Title2>Photos</Title2>
      {page.photos.length === 0 ? (
        <div className={styles.emptyState}>
          <ImageRegular className={styles.emptyIcon} />
          <Body1>No photos on this page yet. Upload some photos and they'll appear here.</Body1>
        </div>
      ) : (
        <div className={styles.photoGrid}>
          {page.photos.map((photo) => (
            <Card key={photo.id} className={styles.photoCard}>
              <img
                className={styles.photoImage}
                src={photo.blobUrl}
                alt={photo.caption ?? photo.fileName}
              />
              {photo.caption && (
                <div style={{ padding: tokens.spacingVerticalS }}>
                  <Caption1>{photo.caption}</Caption1>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {/* Stickers */}
      {page.stickers.length > 0 && (
        <>
          <Title2>Stickers</Title2>
          <div style={{ display: "flex", gap: tokens.spacingHorizontalM, flexWrap: "wrap" }}>
            {page.stickers.map((sticker) => (
              <span key={sticker.id} style={{ fontSize: "32px" }}>{sticker.emoji}</span>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
