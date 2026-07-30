import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Card,
  CardPreview,
  CardHeader,
  Badge,
  Button,
  Title1,
  Body1,
  Caption1,
  Skeleton,
  SkeletonItem,
  MessageBar,
  MessageBarBody,
  MessageBarActions,
  makeStyles,
  tokens,
} from "@fluentui/react-components";
import {
  BookRegular,
  AddRegular,
  HeartRegular,
  ImageRegular,
} from "@fluentui/react-icons";
import { motion } from "framer-motion";
import { api } from "../api";
import type { ScrapbookPage as ScrapbookPageType } from "../api/types";

const useStyles = makeStyles({
  hero: {
    position: "relative",
    borderRadius: "20px",
    padding: tokens.spacingVerticalXXL,
    marginBottom: tokens.spacingVerticalXL,
    background: "linear-gradient(135deg, #E74C6F 0%, #F5A623 100%)",
    color: "#fff",
    overflow: "hidden",
    minHeight: "220px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
  },
  heroMesh: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    opacity: 0.15,
    pointerEvents: "none",
  },
  heroContent: {
    position: "relative",
    zIndex: 1,
  },
  eyebrow: {
    textTransform: "uppercase",
    letterSpacing: "2px",
    fontSize: "11px",
    fontWeight: 600,
    opacity: 0.9,
    marginBottom: tokens.spacingVerticalS,
  },
  heroTitle: {
    color: "#fff",
    marginBottom: tokens.spacingVerticalS,
  },
  heroSubtitle: {
    opacity: 0.9,
    marginBottom: tokens.spacingVerticalL,
    maxWidth: "500px",
  },
  heroCtas: {
    display: "flex",
    gap: tokens.spacingHorizontalM,
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
    gap: tokens.spacingHorizontalL,
  },
  card: {
    borderRadius: "16px",
    cursor: "pointer",
    transition: "transform 0.15s ease, box-shadow 0.15s ease",
    ":hover": {
      transform: "translateY(-2px)",
    },
  },
  cardImage: {
    height: "180px",
    objectFit: "cover",
    borderRadius: "16px 16px 0 0",
    width: "100%",
  },
  cardMeta: {
    display: "flex",
    gap: tokens.spacingHorizontalS,
    alignItems: "center",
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
  skeletonGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
    gap: tokens.spacingHorizontalL,
  },
  skeletonCard: {
    borderRadius: "16px",
    overflow: "hidden",
  },
});

function statusColor(status: string): "success" | "warning" | "important" {
  switch (status) {
    case "Complete":
      return "success";
    case "Decorated":
      return "warning";
    default:
      return "important";
  }
}

export function ScrapbookPage() {
  const styles = useStyles();
  const navigate = useNavigate();
  const [pages, setPages] = useState<ScrapbookPageType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const fetchPages = () => {
    setLoading(true);
    setError(null);
    api
      .listPages()
      .then((data) => {
        setPages(data);
        setLoading(false);
      })
      .catch((err: Error) => {
        setError(err.message);
        setLoading(false);
      });
  };

  const handleCreatePage = async () => {
    setCreating(true);
    setError(null);
    try {
      const title = `Page ${pages.length + 1}`;
      await api.createPage(title);
      fetchPages();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create page");
    } finally {
      setCreating(false);
    }
  };

  useEffect(() => {
    fetchPages();
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <div className={styles.hero}>
        <svg
          className={styles.heroMesh}
          viewBox="0 0 800 400"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle cx="200" cy="100" r="150" fill="white" opacity="0.3" />
          <circle cx="600" cy="300" r="200" fill="white" opacity="0.2" />
          <circle cx="400" cy="200" r="100" fill="white" opacity="0.25" />
          <ellipse cx="100" cy="350" rx="180" ry="100" fill="white" opacity="0.15" />
        </svg>
        <div className={styles.heroContent}>
          <div className={styles.eyebrow}>YOUR MEMORIES</div>
          <Title1 className={styles.heroTitle}>Our Love Story</Title1>
          <Body1 className={styles.heroSubtitle}>
            Capture and cherish every beautiful moment together. Create pages,
            add photos, and decorate your shared memories.
          </Body1>
          <div className={styles.heroCtas}>
            <Button
              appearance="secondary"
              icon={<AddRegular />}
              shape="circular"
              style={{ background: "#fff", color: "#E74C6F", fontWeight: 600 }}
              onClick={handleCreatePage}
              disabled={creating}
            >
              {creating ? "Creating..." : "New Page"}
            </Button>
            <Button
              appearance="outline"
              icon={<HeartRegular />}
              shape="circular"
              style={{ borderColor: "#fff", color: "#fff" }}
            >
              View Timeline
            </Button>
          </div>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className={styles.skeletonGrid}>
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className={styles.skeletonCard}>
              <Skeleton>
                <SkeletonItem style={{ height: 180 }} />
                <div style={{ padding: 16 }}>
                  <SkeletonItem style={{ width: "60%", marginBottom: 8 }} />
                  <SkeletonItem style={{ width: "40%" }} />
                </div>
              </Skeleton>
            </Card>
          ))}
        </div>
      )}

      {/* Error State */}
      {error && (
        <MessageBar intent="error">
          <MessageBarBody>{error}</MessageBarBody>
          <MessageBarActions>
            <Button onClick={fetchPages} size="small">
              Retry
            </Button>
          </MessageBarActions>
        </MessageBar>
      )}

      {/* Empty State */}
      {!loading && !error && pages.length === 0 && (
        <div className={styles.emptyState}>
          <BookRegular className={styles.emptyIcon} />
          <Title1>No Pages Yet</Title1>
          <Body1>
            Start your love story by creating your first scrapbook page.
          </Body1>
          <Button appearance="primary" icon={<AddRegular />} shape="circular" onClick={handleCreatePage} disabled={creating}>
            {creating ? "Creating..." : "Create First Page"}
          </Button>
        </div>
      )}

      {/* Data State */}
      {!loading && !error && pages.length > 0 && (
        <div className={styles.grid}>
          {pages.map((page) => (
            <motion.div
              key={page.id}
              whileHover={{ y: -2 }}
              transition={{ duration: 0.15 }}
            >
              <Card className={styles.card} onClick={() => navigate(`/pages/${page.id}`)}>
                <CardPreview>
                  {page.coverPhotoUrl ? (
                    <img
                      className={styles.cardImage}
                      src={page.coverPhotoUrl}
                      alt={page.title}
                    />
                  ) : (
                    <div
                      style={{
                        height: 180,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        background: tokens.colorNeutralBackground3,
                      }}
                    >
                      <ImageRegular style={{ fontSize: 48, color: tokens.colorNeutralForeground2 }} />
                    </div>
                  )}
                </CardPreview>
                <CardHeader
                  header={<Body1 style={{ fontWeight: 600 }}>{page.title}</Body1>}
                  description={
                    <div className={styles.cardMeta}>
                      <Caption1>{page.photoCount} photos</Caption1>
                      <Badge
                        appearance="filled"
                        color={statusColor(page.status)}
                        size="small"
                      >
                        {page.status}
                      </Badge>
                    </div>
                  }
                />
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
