import { ProfileView } from "@/components/customer/profile-view";

export default function ProfilePage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1.5">
        <h1 className="font-serif text-3xl leading-tight text-foreground">
          Profile
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Manage your account details and password.
        </p>
      </div>
      <ProfileView />
    </div>
  );
}
