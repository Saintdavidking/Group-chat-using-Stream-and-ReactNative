// server.js  (unchanged behavior; optional extra log)
const express = require("express");
const cors = require("cors");
const { StreamChat } = require("stream-chat");

const app = express();
app.use(cors());
app.use(express.json());

const STREAM_API_KEY = "cpw9temd7bk8";
const STREAM_API_SECRET = "h7sa5fssx2kz7g37scm8sg4eemttmrxya3pnrgk5knstw7rg4tb2zxzud6pu2j47";

const ADMIN_ID = "system_admin";
const client = StreamChat.getInstance(STREAM_API_KEY, STREAM_API_SECRET);

async function bootstrapUsers() {
  await client.upsertUsers([
    { id: ADMIN_ID, name: "System Admin" },
    { id: "alice", name: "Alice" },
    { id: "bob", name: "Bob" },
    { id: "test", name: "test" },
  ]);
}

async function getOrCreateGroupChannel() {
  const existing = await client.queryChannels({ id: { $eq: "group-chat" } });
  if (existing.length > 0) return existing[0];

  const channel = client.channel("messaging", "group-chat", {
    name: "Group Chat",
    created_by_id: ADMIN_ID,
    members: ["alice", "bob"],
  });
  await channel.create();
  return channel;
}

app.post("/token", async (req, res) => {
  try {
    const { userId } = req.body;
    if (!userId) return res.status(400).json({ error: "userId required" });

    await client.upsertUser({ id: userId, name: userId });
    const token = client.createToken(userId);
    res.json({ token, apiKey: STREAM_API_KEY });
  } catch (err) {
    console.error("[/token] error:", err);
    res.status(500).json({ error: err.message || "Server error" });
  }
});

app.post("/ensure-group", async (req, res) => {
  try {
    const { userId } = req.body;
    if (!userId) return res.status(400).json({ error: "userId required" });

    await client.upsertUser({ id: userId, name: userId });
    const channel = await getOrCreateGroupChannel();

    const memberCheck = await channel.queryMembers({ id: { $eq: userId } });
    if (memberCheck.members.length === 0) {
      await channel.addMembers([userId]);
    }

    console.log(`[ensure-group] using channel: ${channel.type}:${channel.id}`);
    res.json({ success: true, channelId: channel.id });
  } catch (err) {
    console.error("[/ensure-group] error:", err);
    res.status(500).json({ error: err.message || "Server error" });
  }
});

const PORT = 5000;
app.listen(PORT, async () => {
  try {
    await bootstrapUsers();
    console.log(`✅ Backend running on http://localhost:${PORT}`);
  } catch (e) {
    console.error("❌ Startup failed:", e);
  }
});
