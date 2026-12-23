
import {
  Plus,
  MessageSquare,
  Search,
  Settings,
  PanelLeftClose,
  Bot,
  Trash2,
  History,
} from "lucide-react";

import { useDispatch, useSelector } from "react-redux";

import {
  createNewChat,
  setActiveChat,
  clearChats,
  removeChat,
} from "../../features/chatSlice";

import { loginUser } from "../../services/authServices";

import {
  deleteChat as deleteChatFromFirebase,
  deleteAllChats,
} from "../../services/chatServices";

const Sidebar = () => {
  const dispatch = useDispatch();

  const chats = useSelector((state) => state.chat.chats);

  const activeChatId = useSelector(
    (state) => state.chat.activeChatId
  );

  const handleNewChat = () => {
    dispatch(createNewChat({ id: crypto.randomUUID() }));
  };

  // Delete individual chat
  const handleDeleteChat = async (chatId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this chat?"
    );

    if (!confirmDelete) return;

    try {
      const user = await loginUser();

      await deleteChatFromFirebase(user.uid, chatId);

      dispatch(removeChat(chatId));
    } catch (error) {
      console.log("Delete Chat Error:", error);
    }
  };

  // Delete all chats
  const handleClearHistory = async () => {
    const confirmClear = window.confirm(
      "Are you sure you want to delete all chats?"
    );

    if (!confirmClear) return;

    try {
      const user = await loginUser();

      await deleteAllChats(user.uid);

      dispatch(clearChats());

      console.log("All chats deleted successfully");
    } catch (error) {
      console.log("Clear History Error:", error);
    }
  };

  return (
    <aside className="w-72 h-screen shrink-0 bg-[#111318] text-white flex flex-col border-r border-white/10 overflow-hidden">

      {/* Logo */}
      <div className="flex items-center justify-between p-5 shrink-0">
        <div className="flex items-center gap-3">
          <div className="bg-violet-600 p-2 rounded-xl">
            <Bot size={23} />
          </div>

          <h1 className="text-xl font-bold">
            Nova<span className="text-violet-400">AI</span>
          </h1>
        </div>

        <button className="text-gray-400 hover:text-white">
          <PanelLeftClose size={21} />
        </button>
      </div>

      {/* New Chat */}
      <div className="px-4 mt-3 shrink-0">
        <button
          onClick={handleNewChat}
          className="w-full flex items-center justify-center gap-2 bg-violet-600 hover:bg-violet-700 py-3 rounded-xl font-medium transition"
        >
          <Plus size={19} />
          New Chat
        </button>
      </div>

      {/* Search */}
      <div className="px-4 mt-5 shrink-0">
        <div className="flex items-center gap-3 bg-[#1c1f26] px-3 py-3 rounded-xl text-gray-400">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search conversations..."
            className="bg-transparent outline-none text-sm w-full text-white placeholder:text-gray-500"
          />
        </div>
      </div>

      {/* History */}
      <div className="px-5 mt-7 flex items-center gap-2 text-gray-400 text-xs font-semibold uppercase tracking-wider shrink-0">
        <History size={15} />
        Recent Chats
      </div>

      {/* Chat List */}
      <div className="flex-1 min-h-0 overflow-y-auto px-3 mt-3 space-y-1">
        {chats.map((chat) => (
          <div
            key={chat.id}
            className={`group flex items-center gap-2 px-3 py-3 rounded-lg transition ${
              activeChatId === chat.id
                ? "bg-[#242731] text-white"
                : "text-gray-400 hover:bg-[#242731] hover:text-white"
            }`}
          >
            <button
              onClick={() => dispatch(setActiveChat(chat.id))}
              className="flex flex-1 min-w-0 items-center gap-3 text-sm text-left"
            >
              <MessageSquare size={17} className="shrink-0" />
              <span className="truncate">{chat.title}</span>
            </button>

            <button
              onClick={() => handleDeleteChat(chat.id)}
              className="shrink-0 p-1.5 rounded-md text-gray-500 hover:text-red-400 hover:bg-red-500/10 opacity-0 group-hover:opacity-100 transition"
              title="Delete chat"
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>

      {/* Bottom Section */}
      <div className="shrink-0 p-4 border-t border-white/10 space-y-2">

        <button className="flex items-center gap-3 text-gray-400 hover:text-white w-full p-3 rounded-lg hover:bg-[#242731]">
          <Settings size={19} />
          <span className="text-sm">Settings</span>
        </button>

        <button
          onClick={handleClearHistory}
          className="flex items-center gap-3 text-gray-400 hover:text-red-400 w-full p-3 rounded-lg hover:bg-[#242731]"
        >
          <Trash2 size={19} />
          <span className="text-sm">Clear History</span>
        </button>

        <div className="flex items-center gap-3 pt-3 border-t border-white/10">
          <div className="w-10 h-10 rounded-full bg-violet-600 flex items-center justify-center font-bold">
            G
          </div>

          <div>
            <p className="text-sm font-semibold">My Account</p>
            <p className="text-xs text-gray-500">Free Plan</p>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
