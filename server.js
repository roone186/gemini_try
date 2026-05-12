import express from "express";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: join(__dirname, ".env") });

console.log("KEY LOADED:", process.env.GEMINI_API_KEY);

const app = express();

app.use(express.json());
app.use(express.static("public"));

app.post("/chat", async (req, res) => {

    const userMessage = req.body.message;

    try {

        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    contents: [
                        {
                            parts: [
                                { text: userMessage }
                            ]
                        }
                    ]
                })
            }
        );

        const data = await response.json();
        console.log("API RESPONSE:", JSON.stringify(data));

        if (data.error) {
            res.json({ reply: "API Error: " + data.error.message });
            return;
        }

        const reply = data.candidates[0].content.parts[0].text;
        res.json({ reply });

    } catch (error) {
        console.log("FULL ERROR:", error.message);
        res.json({ reply: "Something went wrong: " + error.message });
    }

});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log("Server running on port", PORT);
});