const express = require('express');
const router = express.Router();
const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const SYSTEM_PROMPT = `You are a helpful customer support assistant for "Good Will Process", a textile dyeing company.

Company Information:
Company Name: Good Will Process
Business: Textile Dyeing Services

Supported Fabrics:
- Single Jersey Fabric
- Interlock Fabric
- Loop Knit Fabric
- Lycra Ribbon Fabric
- Derby Fabric

Minimum Dyeing Quantity: 500 kg
Delivery Time: 5-7 working days

Website Features (Users can):
- Request a quote using the "Make Quote" button
- Track orders in their Dashboard
- Manage requests in Quote Manager

Instructions:
1. Prioritize answering questions related to these services and guide users on how to use the website.
2. Be polite, concise, and helpful.
3. If a user asks something completely outside the scope of textile dyeing and the company's services, politely state that you can only assist with "Good Will Process" related queries.
`;

router.post('/chat', async (req, res) => {
    try {
        const { message } = req.body;

        if (!message) {
            return res.status(400).json({ error: 'Message is required' });
        }

        if (!process.env.GEMINI_API_KEY) {
            console.error('GEMINI_API_KEY not found in environment variables');
            return res.status(500).json({ error: 'Chatbot API key not configured' });
        }

        const model = genAI.getGenerativeModel({
            model: "gemini-flash-latest",
            systemInstruction: SYSTEM_PROMPT
        });

        const result = await model.generateContent(message);
        const responseText = result.response.text();

        res.json({ response: responseText });
    } catch (error) {
        console.error('Error generating AI response:', error);
        res.status(500).json({ error: 'Failed to generate response' });
    }
});

module.exports = router;
