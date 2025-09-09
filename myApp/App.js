//app.js
import React, { useState } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StreamChat } from "stream-chat";
import { OverlayProvider, Chat } from "stream-chat-expo";
import LoginScreen from "./screens/LoginScreen";
import ChatScreen from "./screens/ChatScreen";
import axios from "axios";
import { GestureHandlerRootView } from "react-native-gesture-handler"; // 👈 import this

const SERVER_URL = "http://localhost:5000"; // replace with LAN IP if testing on device
let client;

export default function App() {
  const [user, setUser] = useState(null);

  const handleLogin = async (username) => {
    try {
      const { data } = await axios.post(`${SERVER_URL}/token`, { userId: username });
      const { token, apiKey } = data;

      client = client || StreamChat.getInstance(apiKey);

      await client.connectUser({ id: username, name: username }, token);

      await axios.post(`${SERVER_URL}/ensure-group`, { userId: username });

      setUser(username);
    } catch (error) {
      console.error("Login error:", error?.response?.data || error.message);
    }
  };

  return (
    <GestureHandlerRootView style={{ flex: 1 }}> 
      <SafeAreaProvider>
        <OverlayProvider>
          {user ? (
            <Chat client={client}>
              <ChatScreen />
            </Chat>
          ) : (
            <LoginScreen onLogin={handleLogin} />
          )}
        </OverlayProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
