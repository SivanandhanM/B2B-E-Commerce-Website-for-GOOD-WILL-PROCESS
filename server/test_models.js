const { GoogleGenerativeAI } = require('@google/generative-ai');
const fs = require('fs');

async function test() {
    let output = "";
    try {
        const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models?key=AIzaSyApEEAY4SOnYvbDUDAS40ZBTQxBGj74es0");
        const data = await response.json();
        output += JSON.stringify(data, null, 2);
    } catch(e) {
        output += e.message;
    }
    fs.writeFileSync('test_models.txt', output, 'utf8');
}
test();
