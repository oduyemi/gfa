import {
    Inbox,
    Clock3,
    CheckCircle2,
    Mail,
    ShieldCheck,
    Users,
    UserRound,
    UserPlus,
  } from "lucide-react";
  
  import type { HeaderStat } from "./HeaderStats";
  
  interface DashboardStats {
    totalEnquiries: number;
    pendingEnquiries: number;
    treatedEnquiries: number;
    totalSubscribers: number;
  }

interface EnquiryStats {
    totalEnquiries: number;
    pendingEnquiries: number;
    treatedEnquiries: number;
}
  
interface MailingListStats {
    totalSubscribers: number;
}
  
  
interface AccountStats {
    totalUsers: number;
    totalAdmins: number;
    totalRegularUsers: number;
}
  
interface CreateUserStats extends AccountStats {
    pendingInvitations: number;
}
  
export const getDashboardStats = (
    stats: DashboardStats
  ): HeaderStat[] => [
    {
      statSubtitle: "TOTAL ENQUIRIES",
      statTitle: stats.totalEnquiries,
      statDescription: "All enquiries received",
      statIcon: <Inbox size={20} />,
      statIconColor: "bg-brand-electric/10 text-brand-electric",
    },
    {
      statSubtitle: "PENDING ENQUIRIES",
      statTitle: stats.pendingEnquiries,
      statDescription: "Awaiting your attention",
      statIcon: <Clock3 size={20} />,
      statIconColor: "bg-amber-500/10 text-amber-500",
    },
    {
      statSubtitle: "TREATED ENQUIRIES",
      statTitle: stats.treatedEnquiries,
      statDescription: "Marked as handled",
      statIcon: <CheckCircle2 size={20} />,
      statIconColor: "bg-emerald-500/10 text-emerald-500",
    },
    {
      statSubtitle: "NEWSLETTER SUBSCRIBERS",
      statTitle: stats.totalSubscribers,
      statDescription: "Total mailing-list subscriptions",
      statIcon: <Mail size={20} />,
      statIconColor: "bg-brand-gold/10 text-brand-gold",
    },
];
  
export const getManageAdminStats = (
    stats: AccountStats
  ): HeaderStat[] => [
    {
      statSubtitle: "TOTAL ACCOUNTS",
      statTitle: stats.totalUsers,
      statDescription: "All registered accounts",
      statIcon: <Users size={20} />,
      statIconColor: "bg-brand-electric/10 text-brand-electric",
    },
    {
      statSubtitle: "ACTIVE ADMINS",
      statTitle: stats.totalAdmins,
      statDescription: "Accounts with admin access",
      statIcon: <ShieldCheck size={20} />,
      statIconColor: "bg-brand-gold/10 text-brand-gold",
    },
    {
      statSubtitle: "REGULAR USERS",
      statTitle: stats.totalRegularUsers,
      statDescription: "Accounts without admin access",
      statIcon: <UserRound size={20} />,
      statIconColor: "bg-emerald-500/10 text-emerald-500",
    },
  ];
  
  export const getCreateUserStats = (
    stats: CreateUserStats
  ): HeaderStat[] => [
    {
      statSubtitle: "TOTAL ACCOUNTS",
      statTitle: stats.totalUsers,
      statDescription: "Registered GFA accounts",
      statIcon: <Users size={20} />,
      statIconColor: "bg-brand-electric/10 text-brand-electric",
    },
    {
      statSubtitle: "REGULAR USERS",
      statTitle: stats.totalRegularUsers,
      statDescription: "Standard user accounts",
      statIcon: <UserRound size={20} />,
      statIconColor: "bg-emerald-500/10 text-emerald-500",
    },
    {
      statSubtitle: "PENDING INVITATIONS",
      statTitle: stats.pendingInvitations,
      statDescription: "Awaiting account activation",
      statIcon: <UserPlus size={20} />,
      statIconColor: "bg-amber-500/10 text-amber-500",
    },
  ];
  
  
  
  export function getEnquiryStats({
    totalEnquiries,
    pendingEnquiries,
    treatedEnquiries,
  }: EnquiryStats): HeaderStat[] {
    return [
      {
        statSubtitle: "All enquiries",
        statTitle: totalEnquiries,
        statDescription: "Total conversations received",
        statIcon: <Inbox />,
        statIconColor: "text-blue-500",
      },
      {
        statSubtitle: "Pending",
        statTitle: pendingEnquiries,
        statDescription: "Awaiting attention",
        statIcon: <Clock3 />,
        statIconColor: "text-amber-500",
      },
      {
        statSubtitle: "Treated",
        statTitle: treatedEnquiries,
        statDescription: "Successfully handled",
        statIcon: <CheckCircle2 />,
        statIconColor: "text-emerald-500",
      },
    ];
  }
  
  export function getMailingListStats({
    totalSubscribers,
  }: MailingListStats): HeaderStat[] {
    return [
      {
        statSubtitle: "Total subscribers",
        statTitle: totalSubscribers,
        statDescription: "People subscribed to your updates",
        statIcon: <Users />,
        statIconColor: "text-blue-500",
      },
    ];
  }
  