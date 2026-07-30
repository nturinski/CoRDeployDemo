import { useState, useEffect, useRef } from "react";
import {
  Card,
  Button,
  Title2,
  Body1,
  Caption1,
  Table,
  TableHeader,
  TableRow,
  TableHeaderCell,
  TableBody,
  TableCell,
  Badge,
  Skeleton,
  SkeletonItem,
  MessageBar,
  MessageBarBody,
  MessageBarActions,
  makeStyles,
  tokens,
} from "@fluentui/react-components";
import {
  ArrowUploadRegular,
  DocumentRegular,
  CloudArrowUpRegular,
  ImageRegular,
} from "@fluentui/react-icons";
import { api } from "../api";
import type { Photo } from "../api/types";

const useStyles = makeStyles({
  container: {
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalXL,
  },
  dropZone: {
    borderRadius: "16px",
    border: `2px dashed ${tokens.colorNeutralStroke1}`,
    padding: tokens.spacingVerticalXXL,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: tokens.spacingVerticalM,
    textAlign: "center",
    cursor: "pointer",
    transition: "border-color 0.2s ease, background 0.2s ease",
    minHeight: "200px",
    ":hover": {
      backgroundColor: tokens.colorNeutralBackground3,
    },
  },
  dropIcon: {
    fontSize: "48px",
    color: tokens.colorBrandForeground1,
  },
  dragActive: {
    backgroundColor: tokens.colorBrandBackground2,
  },
  tableCard: {
    borderRadius: "16px",
    padding: tokens.spacingVerticalL,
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

function formatSize(bytes: number): string {
  if (bytes >= 1048576) return `${(bytes / 1048576).toFixed(1)} MB`;
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${bytes} B`;
}

export function UploadPage() {
  const styles = useStyles();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const uploadFiles = async (files: FileList | File[]) => {
    const imageFiles = Array.from(files).filter((f) =>
      f.type.startsWith("image/")
    );
    if (imageFiles.length === 0) return;
    setUploading(true);
    setError(null);
    try {
      for (const file of imageFiles) {
        await api.uploadPhoto(file, file.name);
      }
      fetchPhotos();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const fetchPhotos = () => {
    setLoading(true);
    setError(null);
    api
      .listPhotos(1, 10)
      .then((data) => {
        setPhotos(data.items);
        setLoading(false);
      })
      .catch((err: Error) => {
        setError(err.message);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchPhotos();
  }, []);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files.length > 0) {
      uploadFiles(e.dataTransfer.files);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      uploadFiles(e.target.files);
      e.target.value = "";
    }
  };

  return (
    <div className={styles.container}>
      <Title2>Upload Photos</Title2>

      {/* Drop Zone */}
      <Card appearance="subtle">
        <div
          className={`${styles.dropZone} ${dragActive ? styles.dragActive : ""}`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <CloudArrowUpRegular className={styles.dropIcon} />
          <Body1 style={{ fontWeight: 600 }}>
            Drag & drop your photos here
          </Body1>
          <Caption1>or click to browse files</Caption1>
          <Button
            appearance="primary"
            icon={<ArrowUploadRegular />}
            shape="circular"
            style={{ marginTop: tokens.spacingVerticalM }}
            disabled={uploading}
          >
            {uploading ? "Uploading..." : "Choose Files"}
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            style={{ display: "none" }}
            onChange={handleFileChange}
          />
        </div>
      </Card>

      {/* Recent Uploads */}
      <Card className={styles.tableCard}>
        <Title2 style={{ marginBottom: tokens.spacingVerticalM }}>
          Recent Uploads
        </Title2>

        {/* Loading */}
        {loading && (
          <Skeleton>
            <SkeletonItem style={{ height: 40, marginBottom: 8 }} />
            <SkeletonItem style={{ height: 40, marginBottom: 8 }} />
            <SkeletonItem style={{ height: 40 }} />
          </Skeleton>
        )}

        {/* Error */}
        {error && (
          <MessageBar intent="error">
            <MessageBarBody>{error}</MessageBarBody>
            <MessageBarActions>
              <Button onClick={fetchPhotos} size="small">
                Retry
              </Button>
            </MessageBarActions>
          </MessageBar>
        )}

        {/* Empty */}
        {!loading && !error && photos.length === 0 && (
          <div className={styles.emptyState}>
            <ImageRegular className={styles.emptyIcon} />
            <Body1>No photos uploaded yet. Drop some memories above!</Body1>
          </div>
        )}

        {/* Data */}
        {!loading && !error && photos.length > 0 && (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHeaderCell>File</TableHeaderCell>
                <TableHeaderCell>Size</TableHeaderCell>
                <TableHeaderCell>Date</TableHeaderCell>
                <TableHeaderCell>Status</TableHeaderCell>
              </TableRow>
            </TableHeader>
            <TableBody>
              {photos.map((photo) => (
                <TableRow key={photo.id}>
                  <TableCell>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <DocumentRegular />
                      {photo.filename}
                    </div>
                  </TableCell>
                  <TableCell>{formatSize(photo.sizeBytes)}</TableCell>
                  <TableCell>
                    {new Date(photo.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <Badge appearance="filled" color="success" size="small">
                      Uploaded
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>
    </div>
  );
}
