import DashboardCard from "./DashboardCard";
import {
  FaRobot,
  FaPills,
  FaHospital,
  FaChartLine,
} from "react-icons/fa";

function DashboardFeatures() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

      <DashboardCard
        title="AI Symptom Checker"
        description="Check your symptoms with AI."
        icon={<FaRobot />}
        color="text-cyan-400"
        route="/symptom-checker"
      />

      <DashboardCard
        title="Medicine Reminder"
        description="Manage your medicine schedule."
        icon={<FaPills />}
        color="text-green-400"
        route="/reminder"
      />

      <DashboardCard
        title="Nearby Hospitals"
        description="Find nearby hospitals."
        icon={<FaHospital />}
        color="text-red-400"
        route="/hospitals"
      />

      <DashboardCard
        title="Health Reports"
        description="View AI health reports."
        icon={<FaChartLine />}
        color="text-yellow-400"
        route="/reports"
      />

    </div>
  );
}

export default DashboardFeatures;