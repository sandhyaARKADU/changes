# ⚡ QUICK START - E-Commerce Application

## 🎯 What Was Fixed?

✅ **Fixed hardcoded API URLs** - Products now load from any backend port  
✅ **Fixed database configuration** - Changed from MySQL to SQLite  
✅ **Loaded 40 sample products** - Ready to browse and test  
✅ **Created centralized API config** - Easy port switching  
✅ **Created start scripts** - One-command startup

---

## 🚀 START THE APPLICATION (30 seconds)

### Option A: Using Start Script (Easiest for macOS/Linux)
```bash
cd /Users/sandhya.arkadu/Desktop/realworld_projects/ecommerce\ application
chmod +x start.sh
./start.sh
```

Then open browser to: **http://localhost:3001**

### Option B: Manual Start (Both Terminals Required)

**Terminal 1 - Backend**:
```bash
cd /Users/sandhya.arkadu/Desktop/realworld_projects/ecommerce\ application/backend
python3 manage.py runserver 9000
```

**Terminal 2 - Frontend**:
```bash
cd /Users/sandhya.arkadu/Desktop/realworld_projects/ecommerce\ application/frontend
PORT=3001 npm start
```

Then open browser to: **http://localhost:3001**

---

## 📝 What You Can Test

✅ **Home Page** - Featured products carousel  
✅ **Products Page** - Browse all 40 products  
✅ **Product Detail** - Click any product to see details  
✅ **Search** - Find products by name  
✅ **Filter by Category** - Electronics, Clothing, Books, etc.  
✅ **Filter by Price** - Set min/max price  
✅ **Add to Cart** - Add products to shopping cart  
✅ **Navigation** - Click through all menu items  

---

## 🔗 Access Points

| Service | URL | Purpose |
|---------|-----|---------|
| **Frontend** | http://localhost:3001 | Shop, browse products |
| **Backend API** | http://localhost:9000/api/products/ | View product data (JSON) |
| **Admin Panel** | http://localhost:9000/admin/ | Manage products (Django) |

---

## 📊 Products Loaded (40 Total)

| Category | Items | Example |
|----------|-------|---------|
| Electronics | 8 | iPhone 15 Pro, MacBook Air |
| Clothing | 6 | T-shirts, Jeans, Coats |
| Books | 4 | The Great Gatsby, Python Guide |
| Home | 5 | Camera, Pillow, Coffee Mug |
| Sports | 3 | Basketball, Dumbbells |
| **+ More...** | **Total: 40** | **Ready to browse!** |

---

## ⚙️ Configuration (If Ports Already Used)

### Using Different Ports

**Backend on 8000, Frontend on 3000** (Default):
```bash
# Terminal 1
cd backend && python3 manage.py runserver 8000

# Terminal 2 - Edit frontend/.env first:
# Change: REACT_APP_API_URL=http://localhost:8000/api
cd frontend && npm start
```

**Backend on 8001, Frontend on 3002**:
```bash
# Terminal 1
cd backend && python3 manage.py runserver 8001

# Terminal 2
cd frontend
echo "REACT_APP_API_URL=http://localhost:8001/api" > .env
PORT=3002 npm start
```

---

## 🐛 Troubleshooting

### "Port already in use"
Try a different port:
```bash
# Backend
python3 manage.py runserver 8001

# Frontend
PORT=3002 npm start
# Update .env: REACT_APP_API_URL=http://localhost:8001/api
```

### "No products showing"
1. Verify backend is running: `curl http://localhost:9000/api/products/`
2. Check .env has correct API_URL
3. Hard refresh browser: Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac)

### "Can't connect to backend"
1. Check if backend server is actually running
2. Try visiting: http://localhost:9000/api/
3. Check .env REACT_APP_API_URL matches backend port

---

## 📂 Key Files Changed

| File | Change |
|------|--------|
| `backend/config/settings.py` | ✅ SQLite database instead of MySQL |
| `frontend/.env` | ✅ NEW: Configurable API URL |
| `frontend/src/config/api.js` | ✅ NEW: Centralized API configuration |
| `frontend/src/pages/*.js` | ✅ Updated to use centralized API config |
| `frontend/src/hooks/useAuth.js` | ✅ Updated to use centralized API config |

---

## ✨ You're Ready!

Everything is set up and tested. Just run the start script or open two terminals and you're good to go! 🎉

---

## 📚 Full Documentation

For detailed information about what was fixed, see: **AUDIT_REPORT.md**

For backend details, see: **PROJECT_GUIDE.md**

For complete instructions, see: **RUN_INSTRUCTIONS.md**

---

**Status**: ✅ READY TO USE  
**Last Updated**: January 10, 2026  
**All 40 Products**: ✅ Loaded and Verified
