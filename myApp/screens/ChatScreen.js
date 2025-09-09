// screens/ChatScreen.js
import React, { useEffect, useState } from "react";
import { View, StyleSheet, ActivityIndicator, Alert, TextInput, Pressable, Text } from "react-native";
import { Channel, MessageList } from "stream-chat-expo";
import { StreamChat } from "stream-chat";

function ModeratedInput({ channel }) {
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);

  const send = async () => {
    const body = text.trim();
    if (!body || !channel || sending) return;

    setSending(true);
    try {
      await channel.sendMessage({ text: body });
      setText("");
    } catch (e) {
      // Stream returns a helpful message when Automod blocks content.
      // Example: "Message was blocked by moderation" with details.
      const apiMsg =
        e?.response?.data?.message ||
        e?.message ||
        "Your message was blocked by the moderator.";

      Alert.alert("Blocked by Moderator", apiMsg);
    } finally {
      setSending(false);
    }
  };

  return (
    <View style={styles.inputBar}>
      <TextInput
        style={styles.input}
        placeholder="Type a message"
        value={text}
        onChangeText={setText}
        editable={!sending}
      />
      <Pressable onPress={send} style={styles.sendBtn} disabled={sending}>
        <Text style={styles.sendTxt}>{sending ? "..." : "Send"}</Text>
      </Pressable>
    </View>
  );
}

export default function ChatScreen() {
  const [channel, setChannel] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const setupChannel = async () => {
      try {
        const client = StreamChat.getInstance();
        const ch = client.channel("messaging", "group-chat");
        await ch.watch(); // loads state
        if (isMounted) setChannel(ch);
      } catch (err) {
        console.error("Channel setup error:", err);
      }
    };
    setupChannel();
    return () => {
      isMounted = false;
    };
  }, []);

  if (!channel) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Channel channel={channel}>
        <MessageList />
        <ModeratedInput channel={channel} />
      </Channel>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loader: { flex: 1, justifyContent: "center", alignItems: "center" },
  inputBar: {
    flexDirection: "row",
    padding: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: "#ddd",
    backgroundColor: "#fff",
    alignItems: "center",
  },
  input: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    marginRight: 8,
  },
  sendBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: "#0a84ff",
    borderRadius: 10,
  },
  sendTxt: { color: "#fff", fontWeight: "600" },
});
