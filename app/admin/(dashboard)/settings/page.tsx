import { HeaderStats } from "@/components/admin/Headers/HeaderStats";
import { CardSettings } from "@/components/admin/Cards/CardSettings";


export default function SettingsPage() {
  return (
    <>
      <HeaderStats
        eyebrow="Workspace preferences"
        contextLabel="Your account"
        title="Your settings."
        highlight="Your control."
        description="Manage your account security and personalise your Go Far Agency workspace."
        showWorkspaceCard={false}
      />

      <div className="relative z-10 -mt-24 flex flex-wrap">
        <div className="mb-12 w-full">
          <CardSettings />
        </div>
      </div>
    </>
  );
}
