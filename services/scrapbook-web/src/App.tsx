import { useState, useEffect, useMemo } from "react";
import {
  FluentProvider,
  Toolbar,
  ToolbarButton,
  TabList,
  Tab,
  Avatar,
  tokens,
  makeStyles,
} from "@fluentui/react-components";
import {
  WeatherSunnyRegular,
  WeatherMoonRegular,
  BookRegular,
  ArrowUploadRegular,
  TimelineRegular,
  SettingsRegular,
} from "@fluentui/react-icons";
import { Routes, Route, useNavigate, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { lightTheme, darkTheme } from "./theme";
import { ScrapbookPage } from "./pages/Scrapbook";
import { UploadPage } from "./pages/Upload";
import { TimelinePage } from "./pages/Timeline";
import { SettingsPage } from "./pages/Settings";
import { LoginPage } from "./pages/Login";
import { PageDetailPage } from "./pages/PageDetail";
import { setToken } from "./api";
import type { User } from "./api";

type ThemeMode = "light" | "dark" | "system";

function getStoredTheme(): ThemeMode {
  const stored = localStorage.getItem("app-theme");
  if (stored === "light" || stored === "dark" || stored === "system") return stored;
  return "light";
}

function useSystemDark(): boolean {
  const [dark, setDark] = useState(
    () => window.matchMedia("(prefers-color-scheme: dark)").matches
  );
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = (e: MediaQueryListEvent) => setDark(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);
  return dark;
}

const useStyles = makeStyles({
  root: {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
  },
  header: {
    display: "flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalM,
    padding: `${tokens.spacingVerticalM} ${tokens.spacingHorizontalXL}`,
    borderBottom: `1px solid ${tokens.colorNeutralStroke1}`,
    backgroundColor: tokens.colorNeutralBackground1,
    position: "sticky",
    top: 0,
    zIndex: 100,
  },
  title: {
    fontWeight: tokens.fontWeightSemibold,
    fontSize: tokens.fontSizeBase500,
    color: tokens.colorBrandForeground1,
    marginRight: tokens.spacingHorizontalL,
  },
  nav: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: tokens.spacingVerticalXL,
    maxWidth: "1200px",
    width: "100%",
    marginLeft: "auto",
    marginRight: "auto",
  },
});

const routeMap: Record<string, string> = {
  "/": "scrapbook",
  "/upload": "upload",
  "/timeline": "timeline",
  "/settings": "settings",
};

const tabRouteMap: Record<string, string> = {
  scrapbook: "/",
  upload: "/upload",
  timeline: "/timeline",
  settings: "/settings",
};

function getStoredUser(): User | null {
  try {
    const stored = localStorage.getItem("auth-user");
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

export default function App() {
  const styles = useStyles();
  const navigate = useNavigate();
  const location = useLocation();
  const [themeMode, setThemeMode] = useState<ThemeMode>(getStoredTheme);
  const systemDark = useSystemDark();
  const [user, setUser] = useState<User | null>(getStoredUser);

  const isDark = themeMode === "dark" || (themeMode === "system" && systemDark);
  const theme = useMemo(() => (isDark ? darkTheme : lightTheme), [isDark]);

  useEffect(() => {
    localStorage.setItem("app-theme", themeMode);
  }, [themeMode]);

  const toggleTheme = () => {
    setThemeMode((prev) => (prev === "light" ? "dark" : "light"));
  };

  const selectedTab = routeMap[location.pathname] || "scrapbook";

  if (!user) {
    return (
      <FluentProvider theme={theme}>
        <LoginPage onLogin={(u) => setUser(u)} />
      </FluentProvider>
    );
  }

  const handleLogout = () => {
    setToken(null);
    setUser(null);
  };

  return (
    <FluentProvider theme={theme}>
      <div className={styles.root}>
        <header className={styles.header}>
          <span className={styles.title}>Our Scrapbook</span>
          <nav className={styles.nav}>
            <TabList
              selectedValue={selectedTab}
              onTabSelect={(_e, data) => {
                const route = tabRouteMap[data.value as string];
                if (route) navigate(route);
              }}
            >
              <Tab value="scrapbook" icon={<BookRegular />}>
                Scrapbook
              </Tab>
              <Tab value="upload" icon={<ArrowUploadRegular />}>
                Upload
              </Tab>
              <Tab value="timeline" icon={<TimelineRegular />}>
                Timeline
              </Tab>
              <Tab value="settings" icon={<SettingsRegular />}>
                Settings
              </Tab>
            </TabList>
          </nav>
          <Toolbar>
            <ToolbarButton
              icon={isDark ? <WeatherSunnyRegular /> : <WeatherMoonRegular />}
              onClick={toggleTheme}
              aria-label="Toggle theme"
            />
            <ToolbarButton
              onClick={handleLogout}
              aria-label="Sign out"
            >
              Sign out
            </ToolbarButton>
          </Toolbar>
          <Avatar name={user.displayName} color="brand" />
        </header>
        <main className={styles.content}>
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
            >
              <Routes location={location}>
                <Route path="/" element={<ScrapbookPage />} />
                <Route path="/pages/:id" element={<PageDetailPage />} />
                <Route path="/upload" element={<UploadPage />} />
                <Route path="/timeline" element={<TimelinePage />} />
                <Route path="/settings" element={<SettingsPage />} />
              </Routes>
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </FluentProvider>
  );
}
