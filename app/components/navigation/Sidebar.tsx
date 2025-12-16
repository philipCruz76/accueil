"use client";

import {
  mobileDrawerVariants,
  sidebarVariants,
} from "@/app/lib/animation-utils";
import { AnimatePresence, motion } from "framer-motion";
import { useState, useCallback, useEffect } from "react";
import { authClient } from "@/app/lib/auth-client";
import { AnimatedToggleButton } from "@/app/components/ui/animated-toggle-button";
import { useMobileMenuStore } from "@/app/lib/stores/mobileMenu-store";
import NavItemDesktop from "@/app/components/navigation/NavItemDesktop";
import NavItemMobile from "@/app/components/navigation/NavItemMobile";

const Sidebar = () => {
  const [isCollapsed, setIsCollapsed] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const { data } = authClient.useSession();
  const { isMobileMenuOpen, setIsMobileMenuOpen } = useMobileMenuStore();
  const toggleSidebar = useCallback(() => {
    setIsCollapsed(!isCollapsed);
  }, [isCollapsed]);

  const user = data?.user;

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 600);
      if (window.innerWidth < 600) {
        setIsCollapsed(true);
      }
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);

    return () => {
      window.removeEventListener("resize", checkMobile);
    };
  }, []);

  // Close mobile menu when navigating away from the page
  useEffect(() => {
    const handleRouteChange = () => {
      if (isMobile && isMobileMenuOpen) {
        setIsMobileMenuOpen(false);
      }
    };

    window.addEventListener("popstate", handleRouteChange);
    return () => {
      window.removeEventListener("popstate", handleRouteChange);
    };
  }, [isMobile, isMobileMenuOpen]);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileMenuOpen]);

  return (
    <>
      {/** Mobile Sidebar Drawer */}
      <AnimatePresence>
        {isMobile ? (
          <motion.div
            className="fixed top-0 left-0 min-w-[100dvw] border-l min-h-[100dvh] bg-white dark:bg-zinc-900 z-10"
            initial="closed"
            animate={isMobileMenuOpen ? "open" : "closed"}
            exit="closed"
            variants={mobileDrawerVariants}
          >
            {/** Mobile Menu Content */}
            <div className="pt-16 px-4">
              <NavItemMobile
                href={`/dashboard/${user?.id}/chatbots/`}
                icon="/icons/playground.svg"
                text="Playground"
                isAccordion={false}
                index={0}
              />
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/** Desktop Sidebar */}
      <motion.div
        onHoverStart={() => setIsHovered(true)}
        onHoverEnd={() => setIsHovered(false)}
        className=" hidden min-h-[100dvh] z-10 tablet:flex flex-col bg-gray-50 dark:bg-zinc-900 border-r border-gray-200 dark:border-zinc-800"
        initial={false}
        animate={isCollapsed && !isHovered ? "collapsed" : "expanded"}
        variants={sidebarVariants}
      >
        {/** Navigation Links */}
        <div className="flex-1 p-2 space-y-1 overflow-y-auto">
          <NavItemDesktop
            href={`/dashboard/${user?.id}/chatbots/`}
            icon="/icons/playground.svg"
            text="Playground"
            isCollapsed={isCollapsed && !isHovered}
            isAccordion={false}
            index={0}
          />
        </div>
      </motion.div>
      {/** Toggle Button */}

      <AnimatedToggleButton
        isCollapsed={isCollapsed}
        onToggle={toggleSidebar}
      />
    </>
  );
};

export default Sidebar;
