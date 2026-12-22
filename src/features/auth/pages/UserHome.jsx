import DashboardView from "../components/DashboardLayout";

export default function UserHome() {
  return (
    <DashboardView role="user" tagline="Your OrthoHow account is ready to use"
      stats={[{ icon: "user", value: "Active", label: "Account status" }]}
      listTitle="Account overview"
      rows={[
        { name: "Personal account", note: "Manage your OrthoHow account and profile.", status: "Active" },
      ]} />
  );
}
