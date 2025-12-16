"use server";
import Sidebar from "@/app/components/navigation/Sidebar";
import { auth } from "@/app/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

type UserDashboardProps = {
  params: Promise<{ userId: string }>;
  children: React.ReactNode;
};
export default async function UserDashboard({
  params,
  children,
}: UserDashboardProps) {
  const { userId } = await params;

  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session || session.user.id !== userId) {
    redirect("/");
  }

  return (
    <div className="flex">
      <Sidebar />
      <div>{children}</div>
    </div>
  );
}
