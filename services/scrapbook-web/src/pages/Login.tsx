import { useState } from "react";
import {
  Card,
  CardHeader,
  Input,
  Button,
  Label,
  MessageBar,
  MessageBarBody,
  tokens,
  makeStyles,
  Spinner,
} from "@fluentui/react-components";
import { BookRegular } from "@fluentui/react-icons";
import { api, setToken, createDevToken } from "../api";
import type { User } from "../api";

const useStyles = makeStyles({
  root: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: tokens.spacingVerticalXXL,
  },
  card: {
    width: "100%",
    maxWidth: "400px",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalM,
    padding: tokens.spacingVerticalL,
  },
  title: {
    display: "flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalS,
    fontSize: tokens.fontSizeBase500,
    fontWeight: tokens.fontWeightSemibold,
    color: tokens.colorBrandForeground1,
  },
  subtitle: {
    color: tokens.colorNeutralForeground3,
    fontSize: tokens.fontSizeBase200,
  },
});

interface LoginPageProps {
  onLogin: (user: User) => void;
}

export function LoginPage({ onLogin }: LoginPageProps) {
  const styles = useStyles();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const user = await api.register(displayName.trim(), email.trim().toLowerCase());
      const token = createDevToken(user.id, user.email);
      setToken(token);
      localStorage.setItem("auth-user", JSON.stringify(user));
      onLogin(user);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.root}>
      <Card className={styles.card}>
        <CardHeader
          header={
            <span className={styles.title}>
              <BookRegular />
              Our Scrapbook
            </span>
          }
          description={
            <span className={styles.subtitle}>
              Create an account to get started
            </span>
          }
        />
        <form className={styles.form} onSubmit={handleSubmit}>
          {error && (
            <MessageBar intent="error">
              <MessageBarBody>{error}</MessageBarBody>
            </MessageBar>
          )}
          <div>
            <Label htmlFor="displayName" required>
              Display Name
            </Label>
            <Input
              id="displayName"
              value={displayName}
              onChange={(_e, data) => setDisplayName(data.value)}
              placeholder="e.g. Alex"
              required
              disabled={loading}
            />
          </div>
          <div>
            <Label htmlFor="email" required>
              Email
            </Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(_e, data) => setEmail(data.value)}
              placeholder="you@example.com"
              required
              disabled={loading}
            />
          </div>
          <Button
            appearance="primary"
            type="submit"
            disabled={loading || !displayName.trim() || !email.trim()}
            icon={loading ? <Spinner size="tiny" /> : undefined}
          >
            {loading ? "Creating account..." : "Create Account"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
