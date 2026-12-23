
import { Menu, Sparkles, LogOut, User } from "lucide-react";
import { signOut } from "firebase/auth";
import { auth } from "../../firebase";

const Navbar = ({ user }) => {

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.log("Logout Error:", error.message);
    }
  };

  return (
    <nav className="h-16 shrink-0 border-b border-white/10 bg-[#111318] flex items-center justify-between px-6">

      {/* Left Side */}
      <div className="flex items-center gap-3">
        <button className="text-gray-400 hover:text-white">
          <Menu size={22} />
        </button>

        <h2 className="text-white font-semibold">
          New Conversation
        </h2>
      </div>

      {/* Right Side */}
      <div className="flex items-center gap-4">

        <div className="flex items-center gap-2 bg-[#20232c] px-4 py-2 rounded-full">
          <Sparkles size={16} className="text-violet-400" />
          <span className="text-sm text-gray-300">Nova AI</span>
        </div>

        {/* User Email */}
        <div className="hidden sm:flex items-center gap-2 text-gray-300">
          <User size={17} className="text-violet-400" />
          <span className="text-sm max-w-40 truncate">
            {user?.email}
          </span>
        </div>

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 bg-violet-600 hover:bg-violet-700 text-white px-4 py-2 rounded-lg text-sm transition"
        >
          <LogOut size={17} />
          Logout
        </button>

      </div>
    </nav>
  );
};

export default Navbar;
