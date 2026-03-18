const axios = require('axios');

const API_URL = 'http://localhost:5000/api';

const testQuotesAPI = async () => {
    try {
        // Login as admin
        const loginResponse = await axios.post(`${API_URL}/admin/auth/login`, {
            email: 'admin@ecommerce.com',
            password: 'Admin@123456'
        });

        const adminToken = loginResponse.data.token;
        console.log('Admin token:', adminToken.substring(0, 20) + '...');

        // Fetch quotes
        const quotesResponse = await axios.get(`${API_URL}/admin/quotes`, {
            headers: { 'x-auth-token': adminToken }
        });

        console.log('\nQuotes API Response:');
        console.log(`- Total: ${quotesResponse.data.total || quotesResponse.data.quotes?.length || 0}`);
        console.log(`- Status: ${quotesResponse.status}`);

        if (quotesResponse.data.quotes && quotesResponse.data.quotes.length > 0) {
            const firstQuote = quotesResponse.data.quotes[0];
            console.log('\nFirst quote structure:');
            console.log(JSON.stringify(firstQuote, null, 2));
        } else {
            console.log('\nNo quotes found in database');
        }
    } catch (error) {
        console.error('Error:', error.response?.data || error.message);
    }
};

testQuotesAPI();
