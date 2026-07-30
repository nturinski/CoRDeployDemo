import { useState, useEffect } from "react";
import {
  Card,
  CardPreview,
  CardHeader,
  Title2,
  Body1,
  Caption1,
  Avatar,
  Button,
  Skeleton,
  SkeletonItem,
  MessageBar,
  MessageBarBody,
  MessageBarActions,
  makeStyles,
  tokens,
} from "@fluentui/react-components";
import { TimelineRegular, ImageRegular } from "@fluentui/react-icons";
import { motion } from "framer-motion";
import { api } from "../api";
import type { TimelineEntry } from "../api/types";

const useStyles = makeStyles({
  container: {
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalXL,
  },
  list: {
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalL,
  },
  card: {
    borderRadius: "16px",
    overflow: "hidden",
    boxShadow: tokens.shadow4,
  },
  cardImage: {
    width: "100%",
    height: "300px",
    objectFit: "cover",
  },
  headerContent: {
    display: "flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalS,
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
  skeletonList: {
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalL,
  },
  skeletonCard: {
    borderRadius: "16px",
    overflow: "hidden",
  },
});

export function TimelinePage() {
  const styles = useStyles();
  const [entries, setEntries] = useState<TimelineEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTimeline = () => {
    setLoading(true);
    setError(null);
    api
      .getTimeline()
      .then((data) => {
        setEntries(data);
        setLoading(false);
      })
      .catch((err: Error) => {
        setError(err.message);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchTimeline();
  }, []);

  return (
    <div className={styles.container}>
      <Title2>Timeline</Title2>

      {/* Loading */}
      {loading && (
        <div className={styles.skeletonList}>
          {[1, 2, 3].map((i) => (
            <Card key={i} className={styles.skeletonCard}>
              <Skeleton>
                <SkeletonItem style={{ height: 300 }} />
                <div style={{ padding: 16 }}>
                  <SkeletonItem style={{ width: "70%", marginBottom: 8 }} />
                  <SkeletonItem style={{ width: "40%" }} />
                </div>
              </Skeleton>
            </Card>
          ))}
        </div>
      )}

      {/* Error */}
      {error && (
        <MessageBar intent="error">
          <MessageBarBody>{error}</MessageBarBody>
          <MessageBarActions>
            <Button onClick={fetchTimeline} size="small">
              Retry
            </Button>
          </MessageBarActions>
        </MessageBar>
      )}

      {/* Empty */}
      {!loading && !error && entries.length === 0 && (
        <div className={styles.emptyState}>
          <TimelineRegular className={styles.emptyIcon} />
          <Title2>No Memories Yet</Title2>
          <Body1>Upload your first photo to start the timeline.</Body1>
          <Button appearance="primary" icon={<ImageRegular />} shape="circular">
            Upload Photo
          </Button>
        </div>
      )}

      {/* Data */}
      {!loading && !error && entries.length > 0 && (
        <div className={styles.list}>
          {entries.map((entry, idx) => (
            <motion.div
              key={entry.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: idx * 0.05 }}
            >
              <Card className={styles.card}>
                <CardPreview>
                  <img
                    className={styles.cardImage}
                    src={entry.photo.url}
                    alt={entry.photo.caption || "Photo"}
                  />
                </CardPreview>
                <CardHeader
                  image={<Avatar name={entry.uploaderName} size={32} />}
                  header={
                    <Body1 style={{ fontWeight: 600 }}>
                      {entry.photo.caption || entry.photo.filename}
                    </Body1>
                  }
                  description={
                    <Caption1>
                      {entry.uploaderName} &middot;{" "}
                      {new Date(entry.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}
                    </Caption1>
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
