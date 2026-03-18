const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

/**
 * Generates an invoice PDF for a given order
 * @param {Object} order - The order object with populated user and items
 * @returns {Promise<string>} - The path to the generated PDF file
 */
const generateInvoicePDF = async (order) => {
    return new Promise((resolve, reject) => {
        try {
            const doc = new PDFDocument({ margin: 50 });
            const fileName = `invoice_${order._id}.pdf`;
            const filePath = path.join(__dirname, '../../uploads/invoices', fileName);
            
            // Ensure directory exists
            const dir = path.join(__dirname, '../../uploads/invoices');
            if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, { recursive: true });
            }

            const stream = fs.createWriteStream(filePath);
            doc.pipe(stream);

            // -- Header --
            doc.fontSize(20).text('INVOICE', { align: 'center' });
            doc.moveDown();
            
            doc.fontSize(16).text('Good Will Process', { color: '#6d28d9' });
            doc.fontSize(10).text('Professional Textile Dyeing Services');
            doc.text('123 Dyeing St, Textile Hub, India');
            doc.text('Email: goodwillprocess344@gmail.com');
            doc.moveDown();

            // -- Invoice Info --
            doc.fontSize(12).text(`Invoice Number: INV-${order._id.toString().substring(0, 8).toUpperCase()}`);
            doc.text(`Order Date: ${new Date(order.createdAt).toLocaleDateString()}`);
            doc.text(`Completion Date: ${new Date().toLocaleDateString()}`);
            doc.moveDown();

            // -- Customer Info --
            doc.fontSize(14).text('Bill To:', { underline: true });
            doc.fontSize(12).text(`Customer Name: ${order.userId.name}`);
            doc.text(`Email: ${order.userId.email}`);
            doc.text(`Phone: ${order.userId.phone || 'N/A'}`);
            doc.moveDown();

            // -- Order Details --
            doc.fontSize(14).text('Order Details:', { underline: true });
            doc.moveDown(0.5);

            // Table Header
            const tableTop = doc.y;
            doc.fontSize(10).font('Helvetica-Bold');
            doc.text('Description', 50, tableTop);
            doc.text('Quantity', 250, tableTop);
            doc.text('Price', 350, tableTop, { width: 90, align: 'right' });
            doc.text('Total', 450, tableTop, { width: 90, align: 'right' });
            
            doc.moveTo(50, tableTop + 15).lineTo(550, tableTop + 15).stroke();
            doc.moveDown();

            // Items
            let currentY = tableTop + 25;
            doc.font('Helvetica');
            
            order.items.forEach((item) => {
                doc.text(item.productName, 50, currentY);
                doc.text(item.quantity.toString(), 250, currentY);
                doc.text(`INR ${item.price.toFixed(2)}`, 350, currentY, { width: 90, align: 'right' });
                doc.text(`INR ${item.subtotal.toFixed(2)}`, 450, currentY, { width: 90, align: 'right' });
                currentY += 20;
            });

            doc.moveTo(50, currentY).lineTo(550, currentY).stroke();
            currentY += 10;

            // -- Totals --
            doc.fontSize(12).font('Helvetica-Bold');
            doc.text('Grand Total:', 350, currentY);
            doc.text(`INR ${order.totalAmount.toFixed(2)}`, 450, currentY, { width: 90, align: 'right' });
            
            currentY += 20;
            doc.fontSize(10).font('Helvetica');
            doc.text(`Payment Method: ${order.paymentMethod.toUpperCase()}`, 50, currentY);
            doc.text(`Payment Status: ${order.paymentStatus.toUpperCase()}`, 50, currentY + 15);

            // -- Footer --
            const footerY = doc.page.height - 100;
            doc.fontSize(10).text('Thank you for your business!', 50, footerY, { align: 'center', width: 500 });
            doc.fontSize(8).text('This is a computer-generated invoice and does not require a physical signature.', 50, footerY + 15, { align: 'center', width: 500 });

            doc.end();

            stream.on('finish', () => {
                resolve(filePath);
            });

            stream.on('error', (err) => {
                reject(err);
            });

        } catch (error) {
            reject(error);
        }
    });
};

module.exports = { generateInvoicePDF };
