import { Variants } from "framer-motion";

export const sidebarVariants: Variants = {
  expanded: {
    width: "16rem", // w-64
    transition: {
      type: "spring",
      stiffness: 300,
      damping: 30,
    },
  },
  collapsed: {
    width: "4rem", // w-16
    transition: {
      type: "spring",
      stiffness: 300,
      damping: 30,
    },
  },
};

export const textVariants: Variants = {
  expanded: {
    opacity: 1,
    width: "auto",
    transition: {
      opacity: { delay: 0.1, duration: 0.2 },
      width: { duration: 0.3 },
    },
  },
  collapsed: {
    opacity: 0,
    width: 0,
    transition: {
      opacity: { duration: 0.1 },
      width: { delay: 0.1, duration: 0.3 },
    },
  },
};

// Animation variants for the toggle button bars
export const barVariants: Variants = {
  horizontal: {
    rotate: 0,
    scaleY: 1,
    transition: {
      type: "spring",
      stiffness: 400,
      damping: 25,
    },
  },
  chevron: {
    rotate: -45,
    scaleY: 0.6,
    transition: {
      type: "spring",
      stiffness: 400,
      damping: 25,
    },
  },
};

export const chevronVariants: Variants = {
  hidden: {
    opacity: 0,
    scale: 0.8,
    rotate: 0,
    transition: {
      duration: 0.2,
    },
  },
  visible: {
    opacity: 1,
    scale: 1,
    rotate: 0,
    transition: {
      duration: 0.2,
      delay: 0.1,
    },
  },
};

// Mobile drawer variants - slides from right to left
export const mobileDrawerVariants: Variants = {
  open: {
    x: 0,
    opacity: 1,
    transition: {
      type: "spring",
      stiffness: 280,
      damping: 22,
      mass: 0.8,
    },
  },
  closed: {
    x: "100%",
    opacity: 0,
    transition: {
      type: "spring",
      stiffness: 280,
      damping: 22,
      mass: 0.8,
    },
  },
};
