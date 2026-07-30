import { useState, useEffect } from "react";
import {
  Card,
  Field,
  Input,
  Badge,
  Button,
  Title2,
  Body1,
  Caption1,
  Skeleton,
  SkeletonItem,
  MessageBar,
  MessageBarBody,
  MessageBarActions,
  Divider,
  makeStyles,
  tokens,
} from "@fluentui/react-components";
import {
  PeopleRegular,
  MailRegular,
  PersonRegular,
  CheckmarkCircleRegular,
} from "@fluentui/react-icons";
import { api } from "../api";

const useStyles = makeStyles({
  container: {
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalXL,
    maxWidth: "600px",
  },
  formCard: {
    borderRadius: "16px",
    padding: tokens.spacingVerticalXL,
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalL,
  },
  statusRow: {
    display: "flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalM,
  },
  section: {
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalM,
  },
});

export function SettingsPage() {
  const styles = useStyles();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [coupled, setCoupled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Invite form
  const [partnerEmail, setPartnerEmail] = useState("");
  const [inviting, setInviting] = useState(false);

  // Accept form
  const [inviteCode, setInviteCode] = useState("");
  const [accepting, setAccepting] = useState(false);

  // Pending invites for this user
  const [pendingInvites, setPendingInvites] = useState<
    { id: string; inviteCode: string; inviterEmail: string; inviterName: string; createdAt: string }[]
  >([]);

  const fetchSettings = () => {
    setLoading(true);
    setError(null);
    Promise.all([
      api.getMe(),
      api.getCoupleMe().catch(() => null),
      api.getPendingInvites().catch(() => []),
    ])
      .then(([user, couple, invites]) => {
        setDisplayName(user.displayName);
        setEmail(user.email);
        setCoupled(!!couple);
        setPendingInvites(invites);
        setLoading(false);
      })
      .catch((err: Error) => {
        setError(err.message);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleInvite = async () => {
    setInviting(true);
    setError(null);
    setSuccess(null);
    try {
      const result = await api.coupleInvite(partnerEmail.trim().toLowerCase());
      setSuccess(`Invitation sent! Share this code with your partner: ${result.inviteCode}`);
      setPartnerEmail("");
      fetchSettings();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send invite");
    } finally {
      setInviting(false);
    }
  };

  const handleAccept = async () => {
    setAccepting(true);
    setError(null);
    setSuccess(null);
    try {
      await api.acceptInvite(inviteCode.trim());
      setSuccess("You're now paired! You can start uploading photos and building your scrapbook.");
      setInviteCode("");
      setCoupled(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to accept invite");
    } finally {
      setAccepting(false);
    }
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <Title2>Settings</Title2>
        <Card className={styles.formCard}>
          <Skeleton>
            <SkeletonItem style={{ height: 40, marginBottom: 16 }} />
            <SkeletonItem style={{ height: 40, marginBottom: 16 }} />
            <SkeletonItem style={{ height: 40 }} />
          </Skeleton>
        </Card>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <Title2>Settings</Title2>

      {error && (
        <MessageBar intent="error">
          <MessageBarBody>{error}</MessageBarBody>
          <MessageBarActions>
            <Button onClick={() => setError(null)} size="small">
              Dismiss
            </Button>
          </MessageBarActions>
        </MessageBar>
      )}

      {success && (
        <MessageBar intent="success">
          <MessageBarBody>{success}</MessageBarBody>
          <MessageBarActions>
            <Button onClick={() => setSuccess(null)} size="small">
              Dismiss
            </Button>
          </MessageBarActions>
        </MessageBar>
      )}

      {/* Profile */}
      <Card className={styles.formCard}>
        <div className={styles.statusRow}>
          <PersonRegular style={{ fontSize: 24 }} />
          <Title2>Profile</Title2>
        </div>
        <Field label="Display Name">
          <Input value={displayName} readOnly />
        </Field>
        <Field label="Email">
          <Input value={email} readOnly />
        </Field>
      </Card>

      {/* Couple Status */}
      <Card className={styles.formCard}>
        <div className={styles.statusRow}>
          <PeopleRegular style={{ fontSize: 24 }} />
          <Title2>Couple</Title2>
        </div>

        {coupled ? (
          <div className={styles.statusRow}>
            <Badge appearance="filled" color="success" icon={<CheckmarkCircleRegular />}>
              Paired
            </Badge>
            <Body1>You're paired with your partner!</Body1>
          </div>
        ) : (
          <>
            <MessageBar intent="warning">
              <MessageBarBody>
                You need to pair with a partner before you can upload photos and create scrapbook pages.
              </MessageBarBody>
            </MessageBar>

            <Divider>Invite your partner</Divider>
            <div className={styles.section}>
              <Caption1>
                Enter your partner's email to send them an invite code.
              </Caption1>
              <Field label="Partner Email">
                <Input
                  type="email"
                  value={partnerEmail}
                  onChange={(_e, data) => setPartnerEmail(data.value)}
                  placeholder="partner@example.com"
                  disabled={inviting}
                  contentBefore={<MailRegular />}
                />
              </Field>
              <Button
                appearance="primary"
                onClick={handleInvite}
                disabled={inviting || !partnerEmail.trim()}
              >
                {inviting ? "Sending..." : "Send Invite"}
              </Button>
            </div>

            {pendingInvites.length > 0 && (
              <>
                <Divider>Pending invites for you</Divider>
                <div className={styles.section}>
                  {pendingInvites.map((invite) => (
                    <Card key={invite.id} style={{ padding: tokens.spacingVerticalM }}>
                      <div className={styles.statusRow}>
                        <PeopleRegular />
                        <div style={{ flex: 1 }}>
                          <Body1 style={{ fontWeight: 600 }}>
                            {invite.inviterName}
                          </Body1>
                          <Caption1> ({invite.inviterEmail})</Caption1>
                        </div>
                        <Button
                          appearance="primary"
                          size="small"
                          disabled={accepting}
                          onClick={async () => {
                            setAccepting(true);
                            setError(null);
                            try {
                              await api.acceptInvite(invite.inviteCode);
                              setSuccess("You're now paired! You can start uploading photos and building your scrapbook.");
                              setCoupled(true);
                              setPendingInvites([]);
                            } catch (err) {
                              setError(err instanceof Error ? err.message : "Failed to accept invite");
                            } finally {
                              setAccepting(false);
                            }
                          }}
                        >
                          Accept
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              </>
            )}

            <Divider>Or enter a code manually</Divider>
            <div className={styles.section}>
              <Caption1>
                If your partner already sent you an invite, enter the code here.
              </Caption1>
              <Field label="Invite Code">
                <Input
                  value={inviteCode}
                  onChange={(_e, data) => setInviteCode(data.value)}
                  placeholder="e.g. ABC12345"
                  disabled={accepting}
                />
              </Field>
              <Button
                appearance="primary"
                onClick={handleAccept}
                disabled={accepting || !inviteCode.trim()}
              >
                {accepting ? "Accepting..." : "Accept Invite"}
              </Button>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}
