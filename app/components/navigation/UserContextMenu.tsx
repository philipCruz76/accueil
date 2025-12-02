"use client";

import { User } from "better-auth";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/app/components/ui/dropdown-menu";
import Image from "next/image";
import Link from "next/link";
import { authClient } from "@/app/lib/auth-client";
import { useRouter } from "next/navigation";

type UserContextMenuProps = {
  userSession: User;
};

const UserContextMenu = ({ userSession }: UserContextMenuProps) => {
  const router = useRouter();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex focus:outline-none items-center gap-2 group cursor-pointer justify-start w-full">
        <Image
          src={userSession.image || "/icons/user-icon.svg"}
          alt="User Photo"
          width={24}
          height={24}
          className="rounded-full focus:ring-0 cursor-pointer min-w-[24px] min-h-[24px] text-black group-hover:opacity-80 group-hover:scale-105 transition-all duration-100"
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-[200px] h-[200px] flex flex-col justify-between dark:text-white ml-auto px-2 mr-[14px]">
        <DropdownMenuLabel className="px-2 data-[inset]:pl-8 py-0 font-medium text-sm">
          {userSession.name}
        </DropdownMenuLabel>
        <DropdownMenuLabel className="px-2 font-medium data-[inset]:pl-8 py-0 text-zinc-500 text-xs">
          {userSession.email}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem className=" flex flex-col gap-2 cursor-pointer">
          <Link href={"/"} className="flex w-full">
            Chat
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem>
          <Link href={"/account"} className="flex w-full">
            Account Settings
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onSelect={() =>
            authClient.signOut({
              fetchOptions: {
                onSuccess: () => {
                  router.refresh();
                },
              },
            })
          }
          className="cursor-pointer"
        >
          <img
            src={"/icons/sign-out.svg"}
            alt="Sign Out"
            width={16}
            height={16}
            className="w-[24px] h-[24px] rounded-full group-hover:opacity-80 text-black dark:text-white group-hover:text-white group-hover:border-white boder border-black dark:border-white transition-colors duration-200 ease-in-out"
          />
          <span>Sign Out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default UserContextMenu;
