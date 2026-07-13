import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import Hero from "../components/Hero";
import StatsSection from "../components/StatsSection";
import DashboardFeatures from "../components/DashboardFeatures";
import FloatingBackground from "../components/FloatingBackground";

function Dashboard() {
  return (
    <div className="min-h-screen bg-[#020817]">

      <FloatingBackground />

      {/* Sidebar */}
      <Sidebar />

      {/* Main Area */}
      <div className="ml-72">

        <Navbar />

        {/* Content */}
        <div className="pt-24 px-8 pb-8 space-y-8">

          <Hero />

          <StatsSection />

          <DashboardFeatures />

        </div>

      </div>

    </div>
  );
}

export default Dashboard;