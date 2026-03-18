const { GoogleGenerativeAI } = require('@google/generative-ai');
const fs = require('fs');

async function test() {
    let output = "";
    const genAI = new GoogleGenerativeAI("AIzaSyApEEAY4SOnYvbDUDAS40ZBTQxBGj74es0");
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    try {
        const result = await model.generateContent("hello");
        output += "Success: " + result.response.text() + "\n";
    } catch (e) {
        output += "Error 1.5-flash: " + e.message + "\n";
    }
    
    try {
        const model2 = genAI.getGenerativeModel({ model: "gemini-pro" });
        const result2 = await model2.generateContent("hello");
        output += "Success pro: " + result2.response.text() + "\n";
    } catch (e) {
        output += "Error pro: " + e.message + "\n";
    }
    
    fs.writeFileSync('test_output_2.txt', output, 'utf8');
}
test();
