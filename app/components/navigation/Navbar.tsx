"use client";
import { authClient } from "@/app/lib/auth-client";
import { useMobileMenuStore } from "@/app/lib/stores/mobileMenu-store";
import { User } from "better-auth";
import UserContextMenu from "./UserContextMenu";
import Link from "next/link";
import { useRouter } from "next/navigation";

export const Navbar = ({ userSession }: { userSession: User | undefined }) => {
  const { data } = authClient.useSession();

  const userId = data?.user.id;
  const { isMobileMenuOpen, setIsMobileMenuOpen } = useMobileMenuStore();
  const router = useRouter();

  return (
    <nav className="flex justify-start items-center bg-white px-4 py-2 text-black border-b border-black/10 sticky top-0 z-20">
      <Link href={`/`} className="text-xl w-full font-bold font-sans ">
        <h1>Accueil</h1>
      </Link>

      {/** Signin Button */}
      <div
        className={`flex items-center justify-between  rounded-md transition-colors group`}
      >
        {userSession ? (
          <UserContextMenu userSession={userSession} />
        ) : (
          <button
            onClick={() =>
              authClient.signIn.social({
                provider: "google",
                callbackURL: "/dashboard",
              })
            }
            className="cursor-pointer hidden tablet:flex flex-1 w-[80px] justify-center fade-in animate-in transition-opacity "
          >
            {/** 
            <div className="flex items-center justify-center w-[32px] h-[32px] bg-gray-200 dark:bg-zinc-800 rounded-full group-hover:bg-indigo-500 transition-colors">
              <img
                src={"/icons/user-icon.svg"}
                alt="Sign In"
                width={16}
                height={16}
                className="w-[24px] h-[24px] rounded-full group-hover:opacity-80 text-black dark:text-white group-hover:text-white group-hover:border-white boder border-black dark:border-white transition-colors duration-200 ease-in-out"
              />
            </div>
            */}
            <span className="font-semibold text-sm leading-6 text-black">
              Sign In
            </span>
          </button>
        )}
      </div>

      {/** Mobile Menu Button */}
      <div className="tablet:hidden">
        <button
          className="flex items-center justify-center w-8 h-8 rounded-md dark:bg-zinc-800 transition-all duration-200 hover:scale-105"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          aria-label="Toggle Sidebar"
        >
          <div className="w-6 h-6 flex flex-col justify-center items-center">
            <div
              className={`w-5 h-0.5 bg-gray-700 dark:bg-gray-300 rounded-full transition-all duration-300 ease-in-out transform origin-center ${
                isMobileMenuOpen
                  ? "rotate-45 translate-y-1.5"
                  : "rotate-0 translate-y-0"
              }`}
            />
            <div
              className={`w-5 h-0.5 bg-gray-700 dark:bg-gray-300 rounded-full transition-all duration-300 ease-in-out transform my-1 ${
                isMobileMenuOpen ? "opacity-0 scale-0" : "opacity-100 scale-100"
              }`}
            />
            <div
              className={`w-5 h-0.5 bg-gray-700 dark:bg-gray-300 rounded-full transition-all duration-300 ease-in-out transform origin-center ${
                isMobileMenuOpen
                  ? "-rotate-45 -translate-y-1.5"
                  : "rotate-0 translate-y-0"
              }`}
            />
          </div>
        </button>
      </div>
    </nav>
  );
};
