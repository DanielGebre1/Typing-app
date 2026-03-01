import React from "react";
import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const Navbar: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth();

  return (
    <nav className="w-full border-b border-slate-800 bg-slate-950/80 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-2">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-amber-400/10 text-amber-400 ring-1 ring-amber-400/30">
            <span className="text-lg">⌨</span>
          </span>
          <span className="text-sm font-semibold text-slate-100 tracking-tight">
            TypeRush
          </span>
        </Link>

        <div className="flex items-center gap-4">
          <NavLink
            to="/leaderboard"
            className={({ isActive }) =>
              `text-xs font-medium ${isActive ? "text-amber-400" : "text-slate-400 hover:text-slate-200"
              }`
            }
          >
            Leaderboard
          </NavLink>

          <NavLink
            to="/multiplayer"
            className={({ isActive }) =>
              `text-xs font-medium ${isActive ? "text-amber-400" : "text-slate-400 hover:text-slate-200"
              }`
            }
          >
            Multiplayer
          </NavLink>

          {!isAuthenticated ? (
            <div className="flex items-center gap-2">
              <NavLink
                to="/login"
                className={({ isActive }) =>
                  `rounded-md px-3 py-1.5 text-xs font-medium ${isActive
                    ? "bg-slate-800 text-slate-100"
                    : "text-slate-300 hover:text-slate-50"
                  }`
                }
              >
                Login
              </NavLink>
              <NavLink
                to="/register"
                className={({ isActive }) =>
                  `rounded-md px-3 py-1.5 text-xs font-semibold ${isActive
                    ? "bg-amber-400 text-slate-950"
                    : "bg-amber-500/90 text-slate-950 hover:bg-amber-400"
                  }`
                }
              >
                Sign up
              </NavLink>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <NavLink
                to="/profile"
                className={({ isActive }) =>
                  `text-xs font-medium sm:inline ${isActive ? "text-amber-400" : "text-slate-300 hover:text-slate-100"
                  }`
                }
              >
                {user?.name}
              </NavLink>
              <button
                type="button"
                onClick={logout}
                className="rounded-md border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-100 hover:bg-slate-800"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

