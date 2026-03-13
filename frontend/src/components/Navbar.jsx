import { useAuth } from "../context/AuthContext";

function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="h-16 border-b border-slate-800 bg-slate-900/80 backdrop-blur flex items-center justify-between px-6">
      <div className="flex items-center gap-2">
        <span className="h-8 w-8 rounded-lg bg-indigo-600 flex items-center justify-center text-sm font-bold">
          HR
        </span>
        <div>
          <p className="text-sm font-semibold text-slate-100">
            HR Management
          </p>
          <p className="text-xs text-slate-400">
            Modern SaaS HR dashboard
          </p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {user && (
          <div className="text-right">
            <p className="text-sm font-medium text-slate-100">
              {user.name}
            </p>
            <p className="text-xs text-slate-400 capitalize">
              {user.role} {user.department ? `· ${user.department}` : ""}
            </p>
          </div>
        )}
        <button
          onClick={logout}
          className="text-xs px-3 py-1.5 rounded-md border border-slate-700 text-slate-200 hover:bg-slate-800"
        >
          Logout
        </button>
      </div>
    </header>
  );
}

export default Navbar;

