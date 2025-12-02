"use client";

import Link from "next/link";

export default function LandingPage() {
  return (
    <div className="flex max-w-[100dvw] min-h-[80dvh]">
      {/* Hero section */}
      <section className="flex flex-row gap-4 justify-between px-6 mx-auto">
        {/* Main purpose */}
        <div className="flex flex-col items-start justify-center gap-2 w-full h-full">
          <h1 className="font-medium font-sans leading-[2.9rem] tracking-tight desktop:text-5xl desktop:text-[4.4rem] desktop:leading-[5rem]  text-black">
            {" "}
            AI agents for all your customers needs
          </h1>
          <h2 className=" text-xl text-gray-500">
            {" "}
            Accueil is the complete platform for building & deploying AI support
            agents for your business.
          </h2>
          {/* CTA */}
          <Link
            href={"/dashboard"}
            className="flex flex-row gap-2 items-center mt-2"
          >
            <div className="relative mb-2 inline-block group">
              <div className="absolute bottom-2 h-4 w-full translate-y-full rounded-b-md bg-linear-to-r from-[#FB923C] via-[#F472B6] to-[#E879F9] group-hover:scale-105 transition-all duration-300" />
              <button className="flex items-center justify-center whitespace-nowrap shadow-inner-sm rounded-md py-2 relative h-14 w-full px-6  bg-black text-white cursor-pointer font-sans text-lg group-hover:scale-105 transition-all duration-300">
                {" "}
                Build your agent
              </button>
            </div>
            <span>No credit card needed</span>
          </Link>
        </div>
        <div className="flex w-full h-full border items-center justify-center rounded-md border-black">
          Placeholder for Animation
        </div>
      </section>
    </div>
  );
}
