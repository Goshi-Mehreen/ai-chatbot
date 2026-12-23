
import { useEffect, useState } from "react";
import { useDispatch, useSelector, useStore } from "react-redux";

import Sidebar from "./components/ui/Sidebar";
import Navbar from "./components/ui/Navbar";
import AIChat from "./components/kokonutui/ai-chat.jsx";
import Login from "./components/Login";

import { auth } from "./firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";

import { sendMessageToGemini } from "./services/gimniServer";

import {
  createNewChat,
  addMessage,
  setChats,
  clearChats,
} from "./features/chatSlice";

import {
  saveChat,
  getUserChats,
} from "./services/chatServices";

function App() {
  const dispatch = useDispatch();
  const store = useStore();

  const chats = useSelector((state) => state.chat.chats);
  const activeChatId = useSelector(
    (state) => state.chat.activeChatId
  );

  const activeChat = chats.find(
    (chat) => chat.id === activeChatId
  );

  const messages = activeChat?.messages || [];

  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [status, setStatus] = useState("ready");

  // Firebase Authentication
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      async (currentUser) => {
        try {
          if (currentUser?.isAnonymous) {
            await signOut(auth);
            return;
          }

          setUser(currentUser);

          if (currentUser) {
            const savedChats = await getUserChats(
              currentUser.uid
            );

            dispatch(setChats(savedChats));
          } else {
            dispatch(clearChats());
          }
        } catch (error) {
          console.log("Authentication Error:", error);
        } finally {
          setAuthLoading(false);
        }
      }
    );

    return () => unsubscribe();
  }, [dispatch]);

  // Send Message with Conversation Context
  const handleSend = async (text) => {
    if (!user || !text.trim()) return;

    const chatId = activeChatId || crypto.randomUUID();

    if (!activeChatId) {
      dispatch(createNewChat({ id: chatId }));
    }

    // Get previous messages
    const previousMessages =
      store.getState().chat.chats.find(
        (chat) => chat.id === chatId
      )?.messages || [];

    // Create user message
    const userMessage = {
      id: crypto.randomUUID(),
      role: "user",
      text,
    };

    // Prepare conversation for Groq
    const conversation = [
      ...previousMessages.map((msg) => ({
        role: msg.role,
        content: msg.text,
      })),
      {
        role: "user",
        content: text,
      },
    ];

    // Save user message in Redux
    dispatch(
      addMessage({
        chatId,
        message: userMessage,
      })
    );

    setStatus("submitted");

    try {
      // Save user message immediately in Firebase
      const userUpdatedChat = store
        .getState()
        .chat.chats.find((chat) => chat.id === chatId);

      await saveChat(user.uid, userUpdatedChat);

      // Get AI response
      const reply = await sendMessageToGemini(conversation);

      const aiMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        text: reply,
      };

      // Save AI reply in Redux
      dispatch(
        addMessage({
          chatId,
          message: aiMessage,
        })
      );

      // Get updated chat
      const currentChat = store
        .getState()
        .chat.chats.find((chat) => chat.id === chatId);

      // Save complete conversation in Firebase
      await saveChat(user.uid, currentChat);

    } catch (error) {
      console.log("Full Chat Error:", error);

      dispatch(
        addMessage({
          chatId,
          message: {
            id: crypto.randomUUID(),
            role: "assistant",
            text: "Sorry, something went wrong. Please try again.",
          },
        })
      );

      // Save chat even if AI request fails
      const updatedChat = store
        .getState()
        .chat.chats.find((chat) => chat.id === chatId);

      try {
        await saveChat(user.uid, updatedChat);
      } catch (saveError) {
        console.log("Firebase Save Error:", saveError);
      }

    } finally {
      setStatus("ready");
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0b0d12] text-violet-400">
        Loading NovaAI...
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#0b0d12]">
      <Sidebar />

      <main className="flex-1 min-w-0 h-full flex flex-col">
        <Navbar user={user} />

        <div className="flex-1 min-h-0 w-full flex justify-center p-6">
          <AIChat
            messages={messages}
            status={status}
            onSend={handleSend}
            className="w-full max-w-4xl h-full"
          />
        </div>
      </main>
    </div>
  );
}

export default App;
