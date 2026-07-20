import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import PagesRoutes from "./routes";
import { MainPages } from "./pages";

import "./root.css";
import { useEffect, useState } from "react";
import type { CSSProperties } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const Root = () => {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isInstallable, setIsInstallable] = useState(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (event: Event) => {
      // event is a BeforeInstallPromptEvent at runtime; cast to access methods
      const e = event as BeforeInstallPromptEvent;
      e.preventDefault();
      setDeferredPrompt(e);
      setIsInstallable(true);
    };

    const checkIfInstalled = () => {
      const isStandaloneMedia = window.matchMedia(
        "(display-mode: standalone)",
      ).matches;
      const isNavigatorStandalone =
        "standalone" in window.navigator &&
        (window.navigator as any).standalone === true;
      const isInstalled = isStandaloneMedia || isNavigatorStandalone;

      if (!isInstalled) {
        // cast window to any to avoid TS issues for non-standard event types
        (window as any).addEventListener(
          "beforeinstallprompt",
          handleBeforeInstallPrompt,
        );
      } else {
        setIsInstallable(false);
      }
    };

    checkIfInstalled();

    return () => {
      (window as any).removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt,
      );
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    try {
      await deferredPrompt.prompt();
      const choiceResult = await deferredPrompt.userChoice;
      if (choiceResult.outcome === "accepted") {
        // Installation accepted
      }
    } catch (err) {
      // swallow or log install errors
      void err;
    } finally {
      setDeferredPrompt(null);
      setIsInstallable(false);
    }
  };

  return (
    <div>
      <Router>
        <Routes>
          <Route path="/" element={<MainPages.Login />} />
          <Route path="/sign-up" element={<MainPages.Signup />} />
          <Route path="/select-program" element={<MainPages.ProgramSelect />} />
          <Route
            path="/register-program"
            element={<MainPages.RegisterProgram />}
          />
          <Route path="/auth/*" element={<PagesRoutes.AuthRoutes />} />
          <Route path="/*" element={<PagesRoutes.JupebRoutes />} />
        </Routes>
      </Router>
      {isInstallable && (
        <button
          className="z-30"
          onClick={handleInstallClick}
          style={installButtonStyles}
        >
          Install Easereads
        </button>
      )}
    </div>
  );
};

const installButtonStyles: CSSProperties = {
  position: "fixed",
  bottom: "20px",
  left: "20px",
  padding: "10px 20px",
  backgroundColor: "#106EBE",
  color: "#fff",
  border: "none",
  borderRadius: "5px",
  cursor: "pointer",
};
export default Root;
