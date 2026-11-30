import type { Metadata } from "next";
import { connection } from "next/server";
import { dbConnect } from "@/utils/db";
import User from "@/models/user.model";
import AdminInvitation from "@/models/adminInvitation.model";
import CardCreateUser from "@/components/admin/Cards/CardCreateUser";
import { HeaderStats } from "@/components/admin/Headers/HeaderStats";
import { getCreateUserStats } from "@/components/admin/Headers/headerStatsConfig";

export const metadata: Metadata = {
  title: "Create User | Go Far Agency",
  description: "Invite new users to join Go Far Agency.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function CreateUserPage() {
  await connection();
  await dbConnect();
  const now = new Date();
  const [
    totalUsers,
    totalAdmins,
    totalRegularUsers,
    pendingInvitations,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: "admin" }),
    User.countDocuments({ role: "user" }),
    AdminInvitation.countDocuments({
      expiresAt: { $gt: now },
    }),
  ]);

  const stats = getCreateUserStats({
    totalUsers,
    totalAdmins,
    totalRegularUsers,
    pendingInvitations,
  });

  return (
    <>
      <HeaderStats
        eyebrow="GFA / User management"
        contextLabel="Account creation"
        title="Bring great people."
        highlight="Grow your team."
        description="Invite new people to join Go Far Agency. They will receive a secure invitation to verify their account and create their password."
        snapshotTitle="Account activity"
        snapshotContext="USERS / INVITATIONS"
        workspaceTitle="User onboarding"
        workspaceLabel="Account management"
        stats={stats}
      />

      <div className="relative z-10 -mt-24">
        <CardCreateUser />
      </div>
    </>
  );
}
