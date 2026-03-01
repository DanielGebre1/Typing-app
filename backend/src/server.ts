import "dotenv/config";
import { createServer } from "http";
import app from "./app.js";
import { initSocket } from "./socket/index.js";

const PORT = process.env.PORT ?? 3000;

const httpServer = createServer(app);
initSocket(httpServer);

httpServer.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
