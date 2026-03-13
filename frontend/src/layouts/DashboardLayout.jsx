import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

function DashboardLayout({ children }) {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Navbar />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto bg-slate-900/60">
          <div className="max-w-6xl mx-auto px-6 py-6 space-y-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;

