import StatsCard from "./StatsCard";

import {
  FaHeartbeat,
  FaRobot,
  FaPills,
  FaUserMd,
} from "react-icons/fa";

function StatsSection() {
  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">

      <StatsCard
        title="Health Score"
        value="96%"
        icon={<FaHeartbeat />}
        color="text-red-400"
      />

      <StatsCard
        title="AI Reports"
        value="18"
        icon={<FaRobot />}
        color="text-cyan-400"
      />

      <StatsCard
        title="Medicine"
        value="7"
        icon={<FaPills />}
        color="text-green-400"
      />

      <StatsCard
        title="Doctors"
        value="12"
        icon={<FaUserMd />}
        color="text-orange-400"
      />

    </section>
  );
}

export default StatsSection;