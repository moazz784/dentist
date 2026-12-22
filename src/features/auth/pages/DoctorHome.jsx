import DashboardView from "../components/DashboardLayout";

// SAMPLE DATA — replace with API calls when the backend endpoints exist.
export default function DoctorHome() {
  return (
    <DashboardView role="doctor" tagline="Here's what's happening today"
      stats={[
        { icon: "calendar", value: 8, label: "Today's Appointments" },
        { icon: "people", value: 24, label: "Total Patients" },
        { icon: "check", value: 6, label: "Completed" },
      ]}
      listTitle="Upcoming Appointments"
      rows={[
        { time: "10:00 AM", name: "Sarah Mohamed", note: "Routine Checkup", status: "Confirmed" },
        { time: "11:30 AM", name: "Omar Khaled", note: "Braces Adjustment", status: "Confirmed" },
      ]} />
  );
}
