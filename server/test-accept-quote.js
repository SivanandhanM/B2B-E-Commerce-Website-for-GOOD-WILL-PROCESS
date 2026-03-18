const axios = require('axios');

const API_URL = 'http://localhost:5000/api';

const testAcceptQuoteFlow = async () => {
    try {
        // Step 1: Login as admin
        const loginResponse = await axios.post(`${API_URL}/admin/auth/login`, {
            email: 'admin@ecommerce.com',
            password: 'Admin@123456'
        });

        const adminToken = loginResponse.data.token;
        console.log('✓ Admin authenticated');

        // Step 2: Fetch a pending quote
        const quotesResponse = await axios.get(`${API_URL}/admin/quotes?status=PENDING`, {
            headers: { 'x-auth-token': adminToken }
        });

        if (!quotesResponse.data.quotes || quotesResponse.data.quotes.length === 0) {
            console.log('✗ No pending quotes found to test');
            return;
        }

        const pendingQuote = quotesResponse.data.quotes[0];
        console.log(`✓ Found pending quote: ${pendingQuote._id}`);
        console.log(`  - User: ${pendingQuote.userId?.name}`);
        console.log(`  - Service: ${pendingQuote.serviceType}`);
        console.log(`  - Quantity: ${pendingQuote.quantity} ${pendingQuote.unit}`);

        // Step 3: Accept the quote
        const updateResponse = await axios.put(
            `${API_URL}/admin/quotes/${pendingQuote._id}`,
            {
                status: 'ACCEPTED',
                adminPrice: 5000,
                adminRemarks: 'Accepted! Will process shortly.'
            },
            { headers: { 'x-auth-token': adminToken } }
        );

        console.log('✓ Quote statusupdated to ACCEPTED');

        // Step 4: Verify the quote was updated by fetching quotes list again
        const allQuotesResponse = await axios.get(`${API_URL}/admin/quotes`, {
            headers: { 'x-auth-token': adminToken }
        });

        const updatedQuote = allQuotesResponse.data.quotes?.find(q => q._id === pendingQuote._id);
        if (!updatedQuote) {
            console.log('✗ Quote not found in quotes list');
            return;
        }

        console.log(`✓ Quote updated in database:`);
        console.log(`  - Status: ${updatedQuote.status}`);
        console.log(`  - Admin Price: ₹${updatedQuote.adminPrice || 'Not set'}`);
        console.log(`  - Admin Remarks: ${updatedQuote.adminRemarks || 'None'}`);
        console.log(`  - Linked Order ID: ${updatedQuote.linkedOrderId || 'None'}`);

        // Step 5: Check if order was created
        if (updatedQuote.linkedOrderId) {
            console.log(`✓ Order created from accepted quote:`);
            console.log(`  - Order ID: ${updatedQuote.linkedOrderId}`);
            console.log('\n✓✓✓ Quote Accept Flow Test PASSED ✓✓✓');
        } else {
            console.log('⚠ No order linked to quote');
        };
    } catch (error) {
        console.error('✗ Test failed:', error.response?.data || error.message);
    }
};

testAcceptQuoteFlow();
