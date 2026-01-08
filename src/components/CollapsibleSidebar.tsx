import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Menu, X } from "lucide-react";
import { Sidebar } from "./Sidebar";

interface Team {
  teamId: string;
  name: string;
  description: string;
  dateCreated: string;
}

interface CollapsibleSidebarProps {
  selectedView: string;
  onViewChange: (view: string) => void;
  onLogout: () => void;
  teams: Team[];
  currentTeam: Team | null;
  onTeamChange: (team: Team) => void;
  onCreateTeam: () => void;
  onTeamDeleted: (teamId: string) => void;
}

export function CollapsibleSidebar(props: CollapsibleSidebarProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Close mobile menu when view changes
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [props.selectedView]);

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen && isMobile) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileMenuOpen, isMobile]);

  return (
    <>
      {/* Mobile Hamburger Button - Fixed Position */}
      {isMobile && (
        <button
          onClick={() => setIsMobileMenuOpen(true)}
          className="fixed top-4 left-4 z-40 lg:hidden bg-white border border-gray-200 rounded-lg p-2.5 shadow-lg hover:bg-gray-50 active:scale-95 transition-all"
          aria-label="Open menu"
        >
          <Menu className="w-6 h-6 text-gray-700" />
        </button>
      )}

      {/* Desktop Sidebar - Always Visible */}
      <div className="hidden lg:block">
        <Sidebar {...props} />
      </div>

      {/* Mobile Sidebar - Drawer */}
      <AnimatePresence>
        {isMobile && isMobileMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
            />

            {/* Drawer */}
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="fixed left-0 top-0 bottom-0 z-50 lg:hidden w-64 max-w-[85vw]"
            >
              {/* Close Button */}
              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="absolute top-4 right-4 z-10 bg-white/90 backdrop-blur-md rounded-lg p-2 hover:bg-white active:scale-95 transition-all shadow-md"
                aria-label="Close menu"
              >
                <X className="w-5 h-5 text-gray-700" />
              </button>

              {/* Sidebar Content - Scrollable */}
              <div className="h-full overflow-y-auto">
                <Sidebar {...props} />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}