require("dotenv").config();
const express = require("express");
const axios = require("axios");

const app = express();
const port = process.env.PORT || 3000;

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const GOOGLE_SECRET = process.env.GOOGLE_SECRET;
const GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
const GOOGLE_USERINFO_URL = "https://www.googleapis.com/oauth2/v3/userinfo";

app.use(express.json());
app.use(express.static("public"));

app.get("/", (req, res) => {
  res.sendFile(__dirname + "/public/login.html");
});

app.get("/auth/google", (req, res) => {
  const authUrl = `${GOOGLE_AUTH_URL}?client_id=${GOOGLE_CLIENT_ID}&redirect_uri=http://localhost:${port}/auth/google/callback&response_type=code&scope=openid%20email%20profile&access_type=offline&prompt=consent`;
  res.redirect(authUrl);
});

app.get("/auth/google/callback", async (req, res) => {
  try {
    const { code, error } = req.query;

    if (error) {
      return res.sendFile(__dirname + "/public/error.html");
    }
    if (!code) {
      return res.status(400).send("Algo salió mal durante la autenticación.");
    }
    console.log("Authorization Code:", code);

    let tokenResponse = await axios.post(GOOGLE_TOKEN_URL, {
      code,
      client_id: GOOGLE_CLIENT_ID,
      client_secret: GOOGLE_SECRET,
      redirect_uri: `http://localhost:${port}/auth/google/callback`,
      grant_type: "authorization_code",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
    });

    const accessToken = tokenResponse.data.access_token;
    console.log("Access Token:", tokenResponse);
    let userInfoResponse = await axios.get(GOOGLE_USERINFO_URL, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const user = userInfoResponse.data;
    console.log("User Info:", user);

    const params = new URLSearchParams({
      name: user.name,
      email: user.email,
      picture: user.picture,
    });
    res.redirect(`/recursoProtegido.html?${params.toString()}`);
  } catch (error) {
    console.error("Error during OAuth process:", error);
    res.sendFile(__dirname + "/public/error.html");
  }
});

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});