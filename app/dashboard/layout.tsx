"use server";

type DashboardLayoutProps = {
  children: React.ReactNode;
};

export default async function DashboardLayout({
  children,
}: DashboardLayoutProps) {
  return (
    <div className="flex flex-1 w-full overflow-hidden">
      <div className="flex-1 min-w-0 overflow-hidden">{children}</div>
    </div>
  );
}
