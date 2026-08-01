import { motion } from "framer-motion";
import {
  Welcome,
  Stats,
  FeatureGrid,
  Activity,
  Charts,
} from "../components/dashboard";
import QuickActions   from "../components/dashboard/QuickActions";
import DashboardLayout from "../layouts/DashboardLayout";

const fadeUp = (delay = 0) => ({
  initial:    { opacity: 0, y: 18 },
  animate:    { opacity: 1, y: 0  },
  transition: { duration: 0.45, delay },
});

function Dashboard() {
  return (
    <DashboardLayout>
      <div className="space-y-6">

        {/* Welcome Hero */}
        <motion.div {...fadeUp(0)}><Welcome /></motion.div>

        {/* Stats row */}
        <motion.div {...fadeUp(0.06)}><Stats /></motion.div>

        {/* Feature Grid */}
        <motion.div {...fadeUp(0.1)}><FeatureGrid /></motion.div>

        {/* Charts */}
        <motion.div {...fadeUp(0.14)}><Charts /></motion.div>

        {/* Recent Activity — full width */}
        <motion.div {...fadeUp(0.18)}><Activity /></motion.div>

        {/* Quick Actions — full width */}
        <motion.div {...fadeUp(0.22)}><QuickActions /></motion.div>

      </div>
    </DashboardLayout>
  );
}

export default Dashboard;