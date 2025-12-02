"use server";

import Sidebar from "@/app/components/navigation/Sidebar";

type DashboardLayoutProps = {
  children: React.ReactNode;
};

export default async function DashboardLayout({
  children,
}: DashboardLayoutProps) {
  return (
    <div className="flex flex-1 w-full overflow-hidden">
      <Sidebar />
      <div className="flex-1 min-w-0 overflow-hidden">{children}</div>
    </div>
  );
}
