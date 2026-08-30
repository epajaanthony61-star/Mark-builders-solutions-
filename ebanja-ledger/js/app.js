// Ebanja Ledger - Main Application Logic
import { db } from './db.js';

// Format currency as UGX
function formatUGX(amount) {
    return `UGX ${amount.toLocaleString()}`;
}

// Format date for display
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-UG', { 
        day: '2-digit', 
        month: 'short', 
        year: 'numeric' 
    });
}

// Generate Mobile Money payment link (MTN/Airtel Uganda format)
function generateMobileMoneyLink(phone, amount) {
    // Remove any non-numeric characters
    const cleanPhone = phone.replace(/\D/g, '');
    
    // For Uganda, MTN MoMo and Airtel Money use USSD codes
    // This generates a clickable tel: link that initiates the payment
    // In production, you'd integrate with actual payment gateway APIs
    
    const message = encodeURIComponent(`Payment of ${formatUGX(amount)} for Ebanja Ledger`);
    return `tel:*165*${cleanPhone}*${amount}#`;
}

// Send WhatsApp reminder
function sendWhatsAppReminder(phone, customerName, amount) {
    const cleanPhone = phone.replace(/\D/g, '');
    const message = encodeURIComponent(
        `Hello ${customerName},\n\nThis is a friendly reminder about your outstanding balance of ${formatUGX(amount)}.\n\nPlease pay at your earliest convenience.\n\nPay via Mobile Money: *165*... or visit our shop.\n\nThank you!`
    );
    const whatsappUrl = `https://wa.me/256${cleanPhone}?text=${message}`;
    window.open(whatsappUrl, '_blank');
}

// Send SMS reminder (uses default SMS app)
function sendSMSReminder(phone, customerName, amount) {
    const cleanPhone = phone.replace(/\D/g, '');
    const message = encodeURIComponent(
        `Hello ${customerName}, reminder: You owe ${formatUGX(amount)}. Pay via Mobile Money or visit shop. Thank you!`
    );
    const smsUrl = `sms:+256${cleanPhone}?body=${message}`;
    window.location.href = smsUrl;
}

// Tab Navigation
document.querySelectorAll('nav button').forEach(button => {
    button.addEventListener('click', () => {
        // Remove active class from all buttons and tabs
        document.querySelectorAll('nav button').forEach(btn => btn.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
        
        // Add active class to clicked button and corresponding tab
        button.classList.add('active');
        const tabId = button.getAttribute('data-tab');
        document.getElementById(tabId).classList.add('active');
        
        // Refresh data when switching tabs
        if (tabId === 'dashboard') loadDashboard();
        if (tabId === 'inventory') loadInventory();
        if (tabId === 'sales') loadSales();
        if (tabId === 'credits') loadCredits();
    });
});

// Load Dashboard Data
async function loadDashboard() {
    try {
        const sales = await db.getAllSales();
        const credits = await db.getAllCredits();
        const items = await db.getAllItems();
        
        // Calculate today's sales
        const today = new Date().toDateString();
        const todaySales = sales
            .filter(sale => new Date(sale.date).toDateString() === today)
            .reduce((total, sale) => total + sale.amount, 0);
        
        // Calculate pending credits
        const pendingCredits = credits
            .filter(credit => credit.status === 'pending')
            .reduce((total, credit) => total + credit.amount, 0);
        
        // Count low stock items
        const lowStockItems = items.filter(item => item.quantity <= item.reorderLevel);
        
        // Update dashboard stats
        document.getElementById('today-sales').textContent = formatUGX(todaySales);
        document.getElementById('pending-credits').textContent = formatUGX(pendingCredits);
        document.getElementById('low-stock-count').textContent = lowStockItems.length;
        document.getElementById('total-customers').textContent = credits.length; // Unique customers with credits
        
        // Update low stock alerts
        const alertsList = document.getElementById('low-stock-alerts');
        alertsList.innerHTML = '';
        
        if (lowStockItems.length === 0) {
            alertsList.innerHTML = '<li style="background: #d1fae5; border-left-color: #10b981;">✅ All items are well stocked!</li>';
        } else {
            lowStockItems.forEach(item => {
                const li = document.createElement('li');
                const status = item.quantity === 0 ? 'OUT OF STOCK' : 'LOW STOCK';
                li.textContent = `${item.name}: ${item.quantity} left (${status}) - Reorder at ${item.reorderLevel}`;
                alertsList.appendChild(li);
            });
        }
    } catch (error) {
        console.error('Error loading dashboard:', error);
    }
}

// Load Inventory
async function loadInventory() {
    try {
        const items = await db.getAllItems();
        const tbody = document.getElementById('inventory-body');
        tbody.innerHTML = '';
        
        // Update item dropdown in sales form
        const saleItemSelect = document.getElementById('sale-item');
        saleItemSelect.innerHTML = '<option value="">Select Item</option>';
        
        items.forEach(item => {
            // Add to inventory table
            const tr = document.createElement('tr');
            
            let statusClass = 'status-ok';
            let statusText = 'OK';
            
            if (item.quantity === 0) {
                statusClass = 'status-out';
                statusText = 'OUT';
            } else if (item.quantity <= item.reorderLevel) {
                statusClass = 'status-low';
                statusText = 'LOW';
            }
            
            tr.innerHTML = `
                <td>${item.name}</td>
                <td>${item.quantity}</td>
                <td>${formatUGX(item.price)}</td>
                <td class="${statusClass}">${statusText}</td>
                <td>
                    <button class="action-btn btn-delete" onclick="deleteItem(${item.id})">🗑️</button>
                </td>
            `;
            tbody.appendChild(tr);
            
            // Add to sales dropdown
            const option = document.createElement('option');
            option.value = item.id;
            option.textContent = `${item.name} - ${formatUGX(item.price)} (${item.quantity} available)`;
            saleItemSelect.appendChild(option);
        });
    } catch (error) {
        console.error('Error loading inventory:', error);
    }
}

// Add Item Form Handler
document.getElementById('add-item-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const item = {
        name: document.getElementById('item-name').value,
        quantity: parseInt(document.getElementById('item-quantity').value),
        price: parseInt(document.getElementById('item-price').value),
        reorderLevel: parseInt(document.getElementById('item-reorder-level').value),
        createdAt: new Date().toISOString()
    };
    
    try {
        await db.addItem(item);
        alert('✅ Item added successfully!');
        document.getElementById('add-item-form').reset();
        loadInventory();
        loadDashboard();
    } catch (error) {
        console.error('Error adding item:', error);
        alert('❌ Error adding item. Please try again.');
    }
});

// Delete Item
async function deleteItem(id) {
    if (confirm('Are you sure you want to delete this item?')) {
        try {
            await db.deleteItem(id);
            loadInventory();
            loadDashboard();
        } catch (error) {
            console.error('Error deleting item:', error);
        }
    }
}

// Load Sales History
async function loadSales() {
    try {
        const sales = await db.getAllSales();
        const tbody = document.getElementById('sales-body');
        tbody.innerHTML = '';
        
        // Show most recent first
        sales.reverse().slice(0, 20).forEach(sale => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${formatDate(sale.date)}</td>
                <td>${sale.itemName}</td>
                <td>${sale.quantity}</td>
                <td>${formatUGX(sale.amount)}</td>
                <td>${sale.isCredit ? '📝 Credit' : '💵 Cash'}</td>
            `;
            tbody.appendChild(tr);
        });
    } catch (error) {
        console.error('Error loading sales:', error);
    }
}

// Record Sale Form Handler
document.getElementById('record-sale-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const itemId = parseInt(document.getElementById('sale-item').value);
    const quantity = parseInt(document.getElementById('sale-quantity').value);
    const customerName = document.getElementById('sale-customer').value || 'Cash Customer';
    const phone = document.getElementById('sale-phone').value;
    const isCredit = document.getElementById('sale-is-credit').checked;
    
    if (!itemId) {
        alert('Please select an item');
        return;
    }
    
    try {
        const items = await db.getAllItems();
        const item = items.find(i => i.id === itemId);
        
        if (!item) {
            alert('Item not found');
            return;
        }
        
        if (item.quantity < quantity) {
            alert('Insufficient stock!');
            return;
        }
        
        const amount = item.price * quantity;
        
        // Record the sale
        const sale = {
            itemId: item.id,
            itemName: item.name,
            quantity: quantity,
            amount: amount,
            customerName: customerName,
            phone: phone,
            isCredit: isCredit,
            date: new Date().toISOString()
        };
        
        await db.addSale(sale);
        
        // Update inventory
        item.quantity -= quantity;
        await db.updateItem(item);
        
        // If it's a credit sale, create a credit record
        if (isCredit && phone) {
            const credit = {
                customerName: customerName,
                phone: phone,
                amount: amount,
                originalAmount: amount,
                status: 'pending',
                date: new Date().toISOString(),
                saleId: sale.id
            };
            await db.addCredit(credit);
        }
        
        alert('✅ Sale recorded successfully!');
        document.getElementById('record-sale-form').reset();
        loadSales();
        loadInventory();
        loadDashboard();
        
    } catch (error) {
        console.error('Error recording sale:', error);
        alert('❌ Error recording sale. Please try again.');
    }
});

// Load Credits
async function loadCredits() {
    try {
        const credits = await db.getAllCredits();
        const tbody = document.getElementById('credits-body');
        tbody.innerHTML = '';
        
        // Filter only pending credits and show most recent first
        const pendingCredits = credits
            .filter(credit => credit.status === 'pending')
            .sort((a, b) => new Date(b.date) - new Date(a.date));
        
        if (pendingCredits.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" style="text-align: center;">No outstanding credits 🎉</td></tr>';
            return;
        }
        
        pendingCredits.forEach(credit => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${credit.customerName}</td>
                <td>${credit.phone}</td>
                <td>${formatUGX(credit.amount)}</td>
                <td>${formatDate(credit.date)}</td>
                <td>
                    <button class="action-btn btn-reminder" onclick="sendReminder(${credit.id})">📱 Reminder</button>
                    <button class="action-btn btn-payment" onclick="sendPaymentLink(${credit.id})">💰 Pay Link</button>
                    <button class="action-btn btn-delete" onclick="markPaid(${credit.id})">✓ Paid</button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    } catch (error) {
        console.error('Error loading credits:', error);
    }
}

// Send Reminder (WhatsApp/SMS)
function sendReminder(creditId) {
    // Get credit details from the DOM (in production, fetch from DB)
    const row = event.target.closest('tr');
    const cells = row.querySelectorAll('td');
    const customerName = cells[0].textContent;
    const phone = cells[1].textContent;
    const amountText = cells[2].textContent;
    const amount = parseInt(amountText.replace(/[^0-9]/g, ''));
    
    // Ask user which method to use
    const method = confirm('Click OK for WhatsApp, Cancel for SMS');
    
    if (method) {
        sendWhatsAppReminder(phone, customerName, amount);
    } else {
        sendSMSReminder(phone, customerName, amount);
    }
}

// Send Payment Link
function sendPaymentLink(creditId) {
    const row = event.target.closest('tr');
    const cells = row.querySelectorAll('td');
    const phone = cells[1].textContent;
    const amountText = cells[2].textContent;
    const amount = parseInt(amountText.replace(/[^0-9]/g, ''));
    
    const mobileMoneyLink = generateMobileMoneyLink(phone, amount);
    
    // Open payment link
    window.location.href = mobileMoneyLink;
}

// Mark Credit as Paid
async function markPaid(creditId) {
    if (confirm('Mark this credit as paid?')) {
        try {
            const credits = await db.getAllCredits();
            const credit = credits.find(c => c.id === creditId);
            
            if (credit) {
                credit.status = 'paid';
                credit.paidAt = new Date().toISOString();
                await db.updateCredit(credit);
                
                alert('✅ Credit marked as paid!');
                loadCredits();
                loadDashboard();
            }
        } catch (error) {
            console.error('Error marking credit as paid:', error);
        }
    }
}

// Make functions globally available
window.deleteItem = deleteItem;
window.sendReminder = sendReminder;
window.sendPaymentLink = sendPaymentLink;
window.markPaid = markPaid;

// Initial load
document.addEventListener('DOMContentLoaded', () => {
    loadDashboard();
    loadInventory();
});
