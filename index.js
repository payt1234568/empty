const express = require("express");
const app = express();
const fetch = (...args) => import("node-fetch").then(({ default: fetch }) => fetch(...args));

// PUT YOUR REAL VALUES HERE
const CLIENT_ID = "1445950827687837859";
const CLIENT_SECRET = "Aq8_s2sjaMf0bBHKGIkCv83b4nd-4Dio";
const BOT_TOKEN = "MTQ0NTk1MDgyNzY4NzgzNzg1OQ.GgePAz.jZS8H5YmBeXe2AHCilDDh3APnXmsuIhPHXANjg";
const GUILD_ID = "1445979931124302039"; // your server ID
const ROLE_ID = "1446309882193117217";
const REDIRECT_URI = "https://rolinked.xo.je/callback";

app.get("/", (req, res) => {
  res.send('<a href="/auth">Agree & Verify</a>');
});

app.get("/auth", (req, res) => {
  const params = new URLSearchParams({
    client_id: CLIENT_ID,
    redirect_uri: REDIRECT_URI,
    response_type: "code",
    scope: "identify"
  });
  res.redirect("https://discord.com/oauth2/authorize?" + params.toString());
});

app.get("/callback", async (req, res) => {
  const code = req.query.code;
  if (!code) return res.send("No code supplied.");

  const data = new URLSearchParams({
    client_id: CLIENT_ID,
    client_secret: CLIENT_SECRET,
    grant_type: "authorization_code",
    code,
    redirect_uri: REDIRECT_URI
  });

  const token = await fetch("https://discord.com/api/oauth2/token", {
    method: "POST",
    body: data,
    headers: { "Content-Type": "application/x-www-form-urlencoded" }
  }).then(r => r.json());

  if (!token.access_token) return res.send("OAuth failed.");

  const user = await fetch("https://discord.com/api/users/@me", {
    headers: { Authorization: `Bearer ${token.access_token}` }
  }).then(r => r.json());

  const roleResponse = await fetch(
    `https://discord.com/api/guilds/${GUILD_ID}/members/${user.id}/roles/${ROLE_ID}`,
    {
      method: "PUT",
      headers: {
        Authorization: `Bot ${BOT_TOKEN}`,
        "Content-Type": "application/json"
      }
    }
  );

  if (!roleResponse.ok) {
    return res.send("Failed to assign role.");
  }

  res.send("✅ Role assigned successfully!");
});

app.listen(3000, () => {
  console.log("✅ Running at http://localhost:3000");
});
