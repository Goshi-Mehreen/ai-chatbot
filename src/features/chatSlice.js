
import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  chats: [],
  activeChatId: null,
};

const chatSlice = createSlice({
  name: "chat",
  initialState,

  reducers: {
    createNewChat: (state, action) => {
      const newChat = {
        id: action.payload.id,
        title: "New Chat",
        messages: [],
      };

      state.chats.unshift(newChat);
      state.activeChatId = newChat.id;
    },

    setActiveChat: (state, action) => {
      state.activeChatId = action.payload;
    },

    addMessage: (state, action) => {
      const chat = state.chats.find(
        (item) => item.id === action.payload.chatId
      );

      if (chat) {
        chat.messages.push(action.payload.message);

        if (
          chat.title === "New Chat" &&
          action.payload.message.role === "user"
        ) {
          chat.title = action.payload.message.text.slice(0, 30);
        }
      }
    },

    clearChats: (state) => {
      state.chats = [];
      state.activeChatId = null;
    },

    setChats: (state, action) => {
  state.chats = action.payload;
  state.activeChatId = action.payload[0]?.id || null;
},

    // Delete individual chat from Redux
    removeChat: (state, action) => {
      state.chats = state.chats.filter(
        (chat) => chat.id !== action.payload
      );

      if (state.activeChatId === action.payload) {
        state.activeChatId = null;
      }
    },
  },
});

export const {
  createNewChat,
  setActiveChat,
  addMessage,
  clearChats,
  setChats,
  removeChat,
} = chatSlice.actions;

export default chatSlice.reducer;
