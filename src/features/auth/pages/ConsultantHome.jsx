import DashboardView from "../components/DashboardLayout";

// SAMPLE DATA — replace with API calls when the backend endpoints exist.
export default function ConsultantHome() {
  return (
    <DashboardView role="consultant" tagline="Share your expertise and manage consultations"
      stats={[
        { icon: "chat", value: 12, label: "New Consultations" },
        { icon: "file", value: 28, label: "Total Articles" },
        { icon: "star", value: 5, label: "Your Rating" },
      ]}
      listTitle="Recent Consultations"
      rows={[
        { name: "Fatima Hassan", note: "Tooth Alignment Inquiry", status: "Pending" },
        { name: "Youssef Nabil", note: "Retainer Review", status: "Replied" },
      ]} />
  );
}
