"use client";
import Link from "next/link";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/app/components/ui/accordion";
import SvgIcon from "@/app/components/ui/SvgIcon";
import { useEffect, useRef, useState } from "react";

type NavItemPropsDesktop = {
  href: string;
  icon: string;
  text: string;
  isCollapsed: boolean;
  isAccordion: boolean;
  accordionItems?: {
    href: string;
    text: string;
  }[];
  index: number;
};

export default function NavItemDesktop({
  href,
  icon,
  text,
  isCollapsed,
  isAccordion,
  accordionItems,
  index,
}: NavItemPropsDesktop) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  useEffect(() => {
    if (isOpen && isCollapsed) {
      triggerRef.current?.click();
      setIsOpen(false);
    }
  }, [isCollapsed]);
  return (
    <div className="w-full group">
      {isAccordion ? (
        isCollapsed ? (
          <div className="flex items-center justify-start w-full p-1 rounded-md hover:bg-gray-200 dark:hover:bg-zinc-800 transition-all duration-200 ease-in-out">
            <Link
              href={href}
              className="flex items-center justify-start w-full px-2 py-1"
            >
              <SvgIcon
                src={icon}
                alt={text}
                width={18}
                height={18}
                className="text-current flex-shrink-0"
              />
              {isCollapsed ? null : (
                <span className="ml-3 text-sm font-medium text-gray-500 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-gray-100 transition-colors">
                  {text}
                </span>
              )}
            </Link>
          </div>
        ) : (
          <Accordion type="single" className="w-full" collapsible>
            <AccordionItem
              value={`item-${index}`}
              className="w-full border-none"
              defaultValue={`item-0`}
            >
              <AccordionTrigger
                onClick={() => setIsOpen(!isOpen)}
                ref={triggerRef}
                className={`w-full justify-between text-left text-sm outline-hidden ease-in-out disabled:pointer-events-none focus-visible:border-ring disabled:opacity-50 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus:ring-0 flex items-center rounded-md px-[14px] py-2 font-medium transition-all duration-75 hover:bg-gray-200 dark:hover:bg-zinc-800 text-primary`}
              >
                <div className="flex items-center justify-start">
                  <SvgIcon
                    src={icon}
                    alt={text}
                    width={18}
                    height={18}
                    className="text-current flex-shrink-0"
                  />
                  {isCollapsed ? null : (
                    <span className="ml-3 text-sm font-medium text-gray-500 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-gray-100 transition-colors">
                      {text}
                    </span>
                  )}
                </div>
              </AccordionTrigger>
              <AccordionContent className="flex flex-col ml-4 gap-1 border-l border-gray-200 dark:border-gray-800  ">
                {accordionItems?.map((item, index) => (
                  <Link
                    href={item.href}
                    key={index}
                    className="flex items-center justify-start w-full"
                  >
                    <span className="ml-3 text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 transition-colors">
                      {item.text}
                    </span>
                  </Link>
                ))}
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        )
      ) : (
        <div className="flex items-center justify-start w-full p-1 rounded-md hover:bg-gray-200 dark:hover:bg-zinc-800 transition-all duration-200 ease-in-out">
          <Link
            href={href}
            className="flex items-center justify-start w-full px-2 py-1"
          >
            <SvgIcon
              src={icon}
              alt={text}
              width={18}
              height={18}
              className="text-current flex-shrink-0"
            />
            {isCollapsed ? null : (
              <span className="ml-3 text-sm font-medium text-gray-500 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-gray-100 transition-colors">
                {text}
              </span>
            )}
          </Link>
        </div>
      )}
    </div>
  );
}
