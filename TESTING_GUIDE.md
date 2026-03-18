# Quick Testing Guide - Dyeing Company Platform

## 🚀 Start the Servers

### Terminal 1 - Backend
```bash
cd server
npm run dev
# Should show: "Server running on port 5000"
```

### Terminal 2 - Frontend
```bash
cd client
npm run dev
# Should show: "VITE ready at http://localhost:5173"
```

---

## 👤 Admin Credentials
- **Email**: `admin@ecommerce.com`
- **Password**: `Admin@123456`

---

## 🧪 Test Case 1: Admin Manages Prices (3 minutes)

### Step 1: Login as Admin
1. Open `http://localhost:5173/admin/login`
2. Enter:
   - Email: `admin@ecommerce.com`
   - Password: `Admin@123456`
3. Click "Login"
4. ✅ Should redirect to `/admin/dashboard`

### Step 2: Navigate to Price Management
1. Look for sidebar or navigation menu
2. Click "Price Management" or go to `http://localhost:5173/admin/prices`
3. ✅ Should see list of prices (if any)

### Step 3: Add a New Price
1. Click "Add New Price" button
2. Fill in the form:
   - Service Name: `Cotton Reactive Dyeing`
   - Base Price: `150`
   - Unit: `kg`
   - Category: `Fabric Dyeing`
   - Description: `High-quality cotton dyeing service`
3. Click "Create Price"
4. ✅ Should see success message
5. ✅ New price should appear in table

### Step 4: Edit the Price
1. Click "Edit" button for the price you just created
2. Change price from `150` to `160`
3. Click "Update Price"
4. ✅ Should see updated price in table

### Step 5: Delete the Price
1. Click "Delete" button
2. Confirm deletion
3. ✅ Price should be removed from table

---

## 📝 Test Case 2: User Submits Quote (5 minutes)

### Step 1: Register as User
1. Open `http://localhost:5173/register`
2. Fill in:
   - Name: `John Doe`
   - Email: `john@example.com`
   - Password: `SecurePass@123`
   - Phone: `9876543210`
3. Click "Register"
4. ✅ Should auto-login and redirect to dashboard

### Step 2: Submit Quote Request
1. Navigate to `http://localhost:5173/dashboard/quote-request`
2. Or look for "Request a Quote" button in dashboard
3. Fill in the form:
   - Service Type: `Polyester Printing`
   - Quantity: `250`
   - Unit: `kg`
   - Expected Budget: `40000`
   - Notes: `Need expedited delivery within 5 days`
4. Click "Submit Quote Request"
5. ✅ Should see success message
6. ✅ Should redirect to `http://localhost:5173/dashboard/quotes`

### Step 3: View Your Quotes
1. You should now be at My Quotes page
2. ✅ Should see the quote you just submitted
3. ✅ Status should be "PENDING"
4. Click on the quote to expand details
5. ✅ Should see your notes and requested quantity

---

## ✅ Test Case 3: Admin Reviews & Accepts Quote (5 minutes)

### Step 1: Admin Logs In
1. Open `http://localhost:5173/admin/login`
2. Login with admin credentials (from above)
3. ✅ Should see admin dashboard

### Step 2: Navigate to Quote Management
1. Click "Quote Management" in sidebar
2. Or go to `http://localhost:5173/admin/quotes`
3. ✅ Should filter to "PENDING" quotes by default
4. ✅ Should see the quote you submitted as a user

### Step 3: Accept the Quote
1. Click "Review" button on the pending quote
2. Modal should open showing:
   - Customer: John Doe (john@example.com)
   - Service Type: Polyester Printing
   - Quantity: 250 kg
   - Your Notes
3. Fill in:
   - Quoted Price: `42000` (amount you want to quote)
   - Remarks: `Can deliver in 4 days with premium service`
4. Click "Accept Quote" button
5. ✅ Modal should close
6. ✅ Quote status should change to "ACCEPTED"

### Step 4: User Checks Accepted Quote
1. Switch to user account or logout/login as john@example.com
2. Go to `http://localhost:5173/dashboard/quotes`
3. ✅ Quote should now show "ACCEPTED" status
4. ✅ Should see admin's quoted price: ₹42,000
5. ✅ Should see admin's remarks about delivery

---

## ❌ Test Case 4: Admin Rejects Quote (5 minutes)

### Step 1: User Submits Another Quote
1. As user, go to `http://localhost:5173/dashboard/quote-request`
2. Submit another quote:
   - Service Type: `Silk Dyeing`
   - Quantity: `100`
   - Unit: `meter`
   - Budget: `25000`
3. ✅ Should see it in "My Quotes" as PENDING

### Step 2: Admin Rejects It
1. Switch to admin account
2. Go to Quote Management `http://localhost:5173/admin/quotes`
3. Filter still showing PENDING
4. Click "Review" on the silk dyeing quote
5. Scroll to "Or Reject Quote" section
6. Enter rejection reason: `Currently out of stock for silk dyeing. Can handle in 2 weeks.`
7. Click "Reject Quote" button
8. ✅ Quote status should change to "REJECTED"

### Step 3: User Sees Rejection
1. Switch to user account
2. Go to My Quotes
3. ✅ Silk dyeing quote should show "REJECTED"
4. Click to expand
5. ✅ Should see admin's rejection reason

---

## 🔄 Complete Workflow Summary

```
USER SIDE:                          ADMIN SIDE:
1. Register Account          ←→     1. Login (preexisting)
2. Submit Quote Request      ←→     2. View Pending Quotes
3. See PENDING status        ←→     3. Review Quote Details
4. Receive Accepted/Rejected ←→     4. Set Price & Accept/Reject
5. View Quoted Price/Reason          5. Quote shows as Accepted/Rejected
```

---

## 🐛 Troubleshooting

### Issue: Can't login as admin
- Clear browser cache: Ctrl+Shift+Delete
- Check if backend is running (should see "Server running on port 5000")
- Verify admin credentials: `admin@ecommerce.com` / `Admin@123456`

### Issue: Quote submission fails
- Check console for errors: F12 → Console
- Verify user is logged in (check localStorage)
- Ensure backend API is running
- Check for network errors in Network tab

### Issue: Admin can't see quotes
- Verify admin is logged in correctly
- Check if admin_token exists in localStorage
- Quotes might be empty if none submitted

### Issue: Prices not showing
- Make sure at least one price was created
- Check GET /api/prices endpoint is working
- Verify admin is logged in when creating price

---

## ✨ Expected Results

After completing all tests, you should see:

✅ Admin can CRUD prices
✅ Admin sees all submitted quotes
✅ Admin can accept quotes and set prices
✅ Admin can reject quotes with reasons
✅ User can submit quote requests
✅ User sees quote status in real-time
✅ Complete audit trail in timeline
✅ No errors in browser console
✅ All pages load within 2 seconds
✅ Forms validate correctly

---

## 📊 API Endpoints to Verify

### Prices (Public - No Auth Required)
```
GET  http://localhost:5000/api/prices
GET  http://localhost:5000/api/prices/:id
GET  http://localhost:5000/api/prices/service/Cotton%20Dyeing
```

### Prices (Admin Only - Requires Auth)
```
POST http://localhost:5000/api/prices
PUT  http://localhost:5000/api/prices/:id
DELETE http://localhost:5000/api/prices/:id
```

### Quotes (Public - Requires User Auth)
```
POST http://localhost:5000/api/quotes
GET  http://localhost:5000/api/quotes/user/my-quotes
```

### Quotes (Admin - Requires Admin Auth)
```
GET  http://localhost:5000/api/quotes
GET  http://localhost:5000/api/quotes/:id
PUT  http://localhost:5000/api/quotes/:id/accept
PUT  http://localhost:5000/api/quotes/:id/reject
```

---

## ⏱️ Time Estimates

| Test Case | Time | Status |
|-----------|------|--------|
| Admin Manages Prices | 3 min | ✅ |
| User Submits Quote | 5 min | ✅ |
| Admin Accepts Quote | 5 min | ✅ |
| Admin Rejects Quote | 5 min | ✅ |
| **Total** | **18 min** | ✅ |

---

## 🎯 Success Criteria

When all tests pass:
- ✅ Platform is fully functional
- ✅ Authentication works (JWT)
- ✅ Authorization works (Role-based)
- ✅ Database operations work
- ✅ Real-time status updates work
- ✅ Form validation works
- ✅ Error handling works
- ✅ UI/UX is professional

**READY FOR PRODUCTION** 🚀

---

## 📞 Next Steps

1. **Review Code**: Check IMPLEMENTATION_SUMMARY.md
2. **Deploy**: Follow PRODUCTION_READY.md
3. **Monitor**: Set up logging & monitoring
4. **Scale**: Add more services/features

Happy Testing! 🎉
