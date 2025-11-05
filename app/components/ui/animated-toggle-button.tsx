"use client";

import { motion } from "framer-motion";
import { ChevronLeft } from "lucide-react";
import { useState } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip";

interface AnimatedToggleButtonProps {
  isCollapsed: boolean;
  onToggle: () => void;
  className?: string;
}

export const AnimatedToggleButton = ({
  isCollapsed,
  onToggle,
  className = "",
}: AnimatedToggleButtonProps) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <Tooltip>
      <TooltipTrigger onClick={onToggle}>
        <motion.div
          className={`relative h-8 w-8 hidden tablet:flex cursor-pointer items-center justify-center rounded-md bg-transparent focus:outline-none focus-visible:ring-2 focus-visible:ring-ring ${className}`}
          onHoverStart={() => setIsHovered(true)}
          onHoverEnd={() => setIsHovered(false)}
          whileTap={{ scale: 0.95 }}
          whileHover={{ scale: 1.15 }}
        >
          <div className="relative h-6 w-6 flex items-center justify-center">
            {/* Vertical drag bars that animate to chevron on hover */}
            <motion.div
              className="absolute inset-0 flex gap-[2px] items-center justify-center"
              initial={{ opacity: 1, scale: 1 }}
              animate={{
                opacity: isHovered ? 0 : 1,
                scale: isHovered ? 0.8 : 1,
              }}
              transition={{
                duration: 0.1,
                ease: "easeInOut",
              }}
            >
              {/* Single vertical bar like drag handle */}
              <motion.div className="h-6 w-[3px] bg-gray-400 rounded-full" />
            </motion.div>

            {/* Chevron icon that appears on hover */}
            <motion.div
              className="absolute inset-0 flex items-center justify-center"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{
                opacity: isHovered ? 1 : 0,
                scale: isHovered ? 1 : 0.8,
              }}
              transition={{
                duration: 0.1,
                ease: "easeInOut",
              }}
            >
              <ChevronLeft
                className={`h-6 w-6 text-gray-400 ${
                  isCollapsed ? "rotate-180" : ""
                }`}
              />
            </motion.div>
          </div>
        </motion.div>
      </TooltipTrigger>
      <TooltipContent side="right" sideOffset={4}>
        {isCollapsed ? "Expand" : "Collapse"}
      </TooltipContent>
    </Tooltip>
  );
};
