import app from "./index.js";

const PORT = Number(process.env.API_PORT) || 3001;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`[api] Server listening on port ${PORT}`);
});
