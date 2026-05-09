const express = require("express");

// simple server to serve the website and handle API requests to the local LLM
const app = express();
const PORT = 3000;

// JSON parsing and static file serving
app.use(express.json());
app.use(express.static("website/public"));

// API endpoint to handle chatbot prompts
app.post("/api/ask", async (req, res) => {
  try {
    const { prompt } = req.body;

    const ollamaResponse = await fetch("http://host.docker.internal:11434/api/generate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "llama3.2:1b",
        prompt: prompt,
        stream: false
      })
    });

    const data = await ollamaResponse.json();

    res.json({
      reply: data.response
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      reply: "Error talking to local LLM."
    });
  }
});

// start the server
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on http://localhost:${PORT}`);
});