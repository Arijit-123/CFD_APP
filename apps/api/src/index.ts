import app from "./app.js"; // ✅ include .js for ESM import
import { startPoller } from "./services/pollerService.js";
const PORT = 8000;
var poller_value=startPoller();

app.get("/", (req, res) => {
  res.send("Hello from server!");
});

app.listen(PORT, () => {
  console.log(`✅ Server is running at http://localhost:${PORT}`);
});
