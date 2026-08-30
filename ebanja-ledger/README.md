# Ebanja Ledger - TradeLink SME

**Mobile Inventory Management & Automated Credit Tracking for Ugandan MSMEs**

## 🏪 Overview

Ebanja Ledger is a Progressive Web App (PWA) designed for small business owners in Uganda (dukas, hardware stores, boutiques) to manage inventory and track informal credit (Ebanja). The app works **offline-first** using IndexedDB and helps shopkeepers:

- Record daily sales
- Track stock levels with reorder alerts
- Send automated WhatsApp/SMS payment reminders
- Generate Mobile Money payment links

## ✨ Features

### 📦 Inventory Management
- Add, update, and delete inventory items
- Set custom reorder levels for each product
- Real-time stock level tracking
- Visual alerts for low stock and out-of-stock items

### 💵 Sales Recording
- Quick sale entry with item selection
- Support for both cash and credit (Ebanja) sales
- Automatic inventory deduction
- Sales history tracking

### 📝 Credit Tracker (Ebanja)
- Record customer credit purchases
- Track outstanding balances
- Send payment reminders via WhatsApp or SMS
- Mark credits as paid
- Embedded Mobile Money payment links (*165*...)

### 📊 Dashboard
- Today's sales summary
- Total pending credits
- Low stock item count
- Customer overview
- Real-time alerts

### 🌐 Offline-First PWA
- Works without internet connection
- Data stored locally in IndexedDB
- Automatic sync when connection restored
- Installable on mobile devices
- Service Worker for caching

## 🚀 Installation

### As a PWA (Recommended)

1. **Host the app** on any static hosting service:
   - GitHub Pages
   - Netlify
   - Vercel
   - Your own server

2. **Open in mobile browser** (Chrome recommended)

3. **Install the app**:
   - Android: Tap "Add to Home Screen"
   - iOS: Tap Share → "Add to Home Screen"

### Local Development

```bash
# Clone or navigate to the project
cd ebanja-ledger

# Start a local server (Python)
python3 -m http.server 8000

# Or use Node.js
npx serve .

# Open browser at http://localhost:8000
```

## 📁 Project Structure

```
ebanja-ledger/
├── index.html          # Main HTML file
├── manifest.json       # PWA manifest
├── sw.js              # Service Worker
├── css/
│   └── styles.css     # Application styles
├── js/
│   ├── db.js          # IndexedDB operations
│   └── app.js         # Application logic
└── assets/            # App icons (to be added)
```

## 💡 Usage Guide

### Adding Inventory Items

1. Go to **Inventory** tab
2. Fill in the form:
   - Item Name (e.g., "Sugar 1kg")
   - Quantity (e.g., 50)
   - Price in UGX (e.g., 3000)
   - Reorder Level (e.g., 10)
3. Click **Add Item**

### Recording a Sale

1. Go to **Sales** tab
2. Select item from dropdown
3. Enter quantity
4. For credit sales:
   - Check "Mark as Credit"
   - Enter customer name
   - Enter phone number
5. Click **Record Sale**

### Sending Payment Reminders

1. Go to **Credits** tab
2. Find the customer with outstanding balance
3. Click **📱 Reminder** to send WhatsApp/SMS
4. Click **💰 Pay Link** to open Mobile Money USSD
5. Click **✓ Paid** when payment is received

### Mobile Money Integration

The app generates USSD links for:
- **MTN MoMo**: `*165*phone*amount#`
- **Airtel Money**: Similar format

Clicking the payment link opens the phone dialer with the USSD code ready to execute.

## 🔧 Technical Details

### IndexedDB Schema

```javascript
// Stores
- items: { id, name, quantity, price, reorderLevel, createdAt }
- sales: { id, itemId, itemName, quantity, amount, customerName, phone, isCredit, date }
- credits: { id, customerName, phone, amount, originalAmount, status, date, saleId }
- customers: { id, name, phone }
```

### Offline Sync Strategy

1. All data stored in IndexedDB
2. Actions queued when offline
3. Sync triggered when connection restored
4. Service Worker caches all assets

### Privacy & Security

- All data stored locally on device
- No server required
- No data sent to third parties
- Phone numbers used only for reminders

## 🇺🇬 Built for Uganda

- Currency: Ugandan Shilling (UGX)
- Language: English (expandable to Luganda, Swahili)
- Mobile Money: MTN & Airtel integration
- Optimized for low-bandwidth environments
- Works on basic smartphones

## 📱 Browser Support

- Chrome/Chromium (Recommended)
- Firefox
- Safari (iOS 11.3+)
- Opera Mini (limited PWA features)

## 🤝 Contributing

This is an open-source project for Ugandan MSMEs. Contributions welcome:

- Add local language support
- Integrate payment gateway APIs
- Add reporting features
- Improve offline sync

## 📄 License

MIT License - Free for commercial and personal use

## 🙏 Acknowledgments

Built for the small business owners of Uganda who keep our economy running every day.

---

**Made with ❤️ for Uganda 🇺🇬**
