#!/bin/bash

# E-Commerce Application Local Setup Script
# This script sets up the entire application on your local machine

set -e  # Exit on error

echo "🚀 Starting E-Commerce Application Setup..."
echo "=========================================="

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Get the project root directory
PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$PROJECT_ROOT/backend"
FRONTEND_DIR="$PROJECT_ROOT/frontend"
DATABASE_DIR="$PROJECT_ROOT/database"

echo -e "${BLUE}Project Root: $PROJECT_ROOT${NC}"

# Function to check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Check prerequisites
echo -e "\n${BLUE}📋 Checking Prerequisites...${NC}"

if ! command_exists python3; then
    echo -e "${RED}❌ Python 3 is not installed. Please install Python 3.8+${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Python 3 found: $(python3 --version)${NC}"

if ! command_exists node; then
    echo -e "${RED}❌ Node.js is not installed. Please install Node.js 14+${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Node.js found: $(node --version)${NC}"

if ! command_exists npm; then
    echo -e "${RED}❌ npm is not installed. Please install npm${NC}"
    exit 1
fi
echo -e "${GREEN}✅ npm found: $(npm --version)${NC}"

# Create database directory
echo -e "\n${BLUE}📁 Creating Database Directory...${NC}"
mkdir -p "$DATABASE_DIR"
echo -e "${GREEN}✅ Database directory created${NC}"

# Setup Backend
echo -e "\n${BLUE}🔧 Setting Up Backend...${NC}"
cd "$BACKEND_DIR"

# Create virtual environment if it doesn't exist
if [ ! -d "venv" ]; then
    echo -e "${YELLOW}Creating Python virtual environment...${NC}"
    python3 -m venv venv
    echo -e "${GREEN}✅ Virtual environment created${NC}"
fi

# Activate virtual environment
echo -e "${YELLOW}Activating virtual environment...${NC}"
source venv/bin/activate

# Install backend dependencies
echo -e "${YELLOW}Installing backend dependencies...${NC}"
pip install --upgrade pip
pip install -r requirements.txt
echo -e "${GREEN}✅ Backend dependencies installed${NC}"

# Create .env file if it doesn't exist
if [ ! -f ".env" ]; then
    echo -e "${YELLOW}Creating .env file from .env.example...${NC}"
    if [ -f ".env.example" ]; then
        cp .env.example .env
        echo -e "${GREEN}✅ .env file created${NC}"
        echo -e "${YELLOW}⚠️  Please update .env file with your configuration${NC}"
    else
        echo -e "${YELLOW}Creating default .env file...${NC}"
        cat > .env << EOF
SECRET_KEY=django-insecure-change-this-in-production
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1
DATABASE_URL=sqlite:///$DATABASE_DIR/db.sqlite3
EMAIL_BACKEND=django.core.mail.backends.console.EmailBackend
EOF
        echo -e "${GREEN}✅ Default .env file created${NC}"
    fi
fi

# Run migrations
echo -e "${YELLOW}Running database migrations...${NC}"
python manage.py makemigrations
python manage.py migrate
echo -e "${GREEN}✅ Database migrations completed${NC}"

# Create superuser (optional)
echo -e "\n${YELLOW}Do you want to create a superuser? (y/n)${NC}"
read -r create_superuser
if [ "$create_superuser" = "y" ] || [ "$create_superuser" = "Y" ]; then
    python manage.py createsuperuser
fi

# Setup sample data (optional)
echo -e "\n${YELLOW}Do you want to load sample data? (y/n)${NC}"
read -r load_sample_data
if [ "$load_sample_data" = "y" ] || [ "$load_sample_data" = "Y" ]; then
    echo -e "${YELLOW}Loading sample data...${NC}"
    python manage.py setup_users || echo -e "${YELLOW}⚠️  setup_users command not found, skipping...${NC}"
    python manage.py add_sample_products || echo -e "${YELLOW}⚠️  add_sample_products command not found, skipping...${NC}"
    echo -e "${GREEN}✅ Sample data loaded${NC}"
fi

# Move database file to database directory
if [ -f "db.sqlite3" ]; then
    mv db.sqlite3 "$DATABASE_DIR/db.sqlite3"
    echo -e "${GREEN}✅ Database file moved to database directory${NC}"
fi

deactivate
cd "$PROJECT_ROOT"

# Setup Frontend
echo -e "\n${BLUE}🎨 Setting Up Frontend...${NC}"
cd "$FRONTEND_DIR"

# Install frontend dependencies
echo -e "${YELLOW}Installing frontend dependencies...${NC}"
npm install
echo -e "${GREEN}✅ Frontend dependencies installed${NC}"

# Create .env file if it doesn't exist
if [ ! -f ".env" ]; then
    echo -e "${YELLOW}Creating .env file from .env.example...${NC}"
    if [ -f ".env.example" ]; then
        cp .env.example .env
        echo -e "${GREEN}✅ .env file created${NC}"
    else
        echo -e "${YELLOW}Creating default .env file...${NC}"
        cat > .env << EOF
REACT_APP_API_URL=http://localhost:8000/api
REACT_APP_BACKEND_URL=http://localhost:8000
EOF
        echo -e "${GREEN}✅ Default .env file created${NC}"
    fi
fi

cd "$PROJECT_ROOT"

# Create startup scripts
echo -e "\n${BLUE}📝 Creating Startup Scripts...${NC}"

# Backend startup script
cat > "$PROJECT_ROOT/start_backend.sh" << 'EOF'
#!/bin/bash
cd "$(dirname "$0")/backend"
source venv/bin/activate
echo "🚀 Starting Django Backend Server..."
python manage.py runserver 8000
EOF
chmod +x "$PROJECT_ROOT/start_backend.sh"
echo -e "${GREEN}✅ Backend startup script created${NC}"

# Frontend startup script
cat > "$PROJECT_ROOT/start_frontend.sh" << 'EOF'
#!/bin/bash
cd "$(dirname "$0")/frontend"
echo "🚀 Starting React Frontend Server..."
npm start
EOF
chmod +x "$PROJECT_ROOT/start_frontend.sh"
echo -e "${GREEN}✅ Frontend startup script created${NC}"

# Combined startup script
cat > "$PROJECT_ROOT/start_all.sh" << 'EOF'
#!/bin/bash
PROJECT_ROOT="$(cd "$(dirname "$0")" && pwd)"

# Function to cleanup on exit
cleanup() {
    echo -e "\n🛑 Stopping servers..."
    kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
    exit
}

trap cleanup SIGINT SIGTERM

# Start backend
echo "🚀 Starting Backend Server..."
cd "$PROJECT_ROOT/backend"
source venv/bin/activate
python manage.py runserver 8000 > /dev/null 2>&1 &
BACKEND_PID=$!
echo "✅ Backend started (PID: $BACKEND_PID)"

# Wait a bit for backend to start
sleep 3

# Start frontend
echo "🚀 Starting Frontend Server..."
cd "$PROJECT_ROOT/frontend"
npm start > /dev/null 2>&1 &
FRONTEND_PID=$!
echo "✅ Frontend started (PID: $FRONTEND_PID)"

echo -e "\n✅ Both servers are running!"
echo "📱 Frontend: http://localhost:3000"
echo "🔧 Backend: http://localhost:8000"
echo "👤 Admin: http://localhost:8000/admin"
echo -e "\nPress Ctrl+C to stop both servers"

# Wait for processes
wait
EOF
chmod +x "$PROJECT_ROOT/start_all.sh"
echo -e "${GREEN}✅ Combined startup script created${NC}"

# Create project structure documentation
echo -e "\n${BLUE}📚 Creating Project Structure Documentation...${NC}"

cat > "$PROJECT_ROOT/PROJECT_STRUCTURE.md" << EOF
# Project Structure

## Directory Organization

\`\`\`
ecommerce-application/
├── backend/              # Django REST API Backend
│   ├── config/           # Django configuration
│   ├── products/         # Product management app
│   ├── orders/           # Order management app
│   ├── users/            # User management app
│   ├── payments/         # Payment processing app
│   ├── analytics/        # Analytics app
│   ├── venv/             # Python virtual environment
│   ├── manage.py         # Django CLI
│   └── requirements.txt  # Python dependencies
│
├── frontend/             # React Frontend Application
│   ├── src/
│   │   ├── components/  # Reusable React components
│   │   ├── pages/        # Page components
│   │   │   └── dashboards/  # Role-specific dashboards
│   │   ├── hooks/        # Custom React hooks
│   │   ├── config/       # Configuration files
│   │   ├── contexts/     # React contexts
│   │   ├── styles/       # Global styles
│   │   └── utils/        # Utility functions
│   ├── public/           # Static files
│   ├── package.json      # Node.js dependencies
│   └── .env              # Frontend environment variables
│
├── database/             # Database Files
│   └── db.sqlite3        # SQLite database (development)
│
├── docs/                 # Documentation (optional)
│   ├── USER_FLOWS.md
│   ├── API_ENDPOINTS.md
│   └── PROJECT_STRUCTURE.md
│
├── setup_local.sh        # Setup script
├── start_backend.sh      # Backend startup script
├── start_frontend.sh     # Frontend startup script
├── start_all.sh          # Combined startup script
└── README.md             # Main documentation
\`\`\`

## Backend Structure

### Apps
- **config/**: Django project settings, URLs, WSGI
- **products/**: Product models, views, serializers, URLs
- **orders/**: Order, Cart, Wishlist, Tracking, Coupon management
- **users/**: User authentication, profiles, roles
- **payments/**: Payment processing
- **analytics/**: Analytics and reporting

### Key Files
- \`manage.py\`: Django management script
- \`requirements.txt\`: Python package dependencies
- \`.env\`: Environment variables (not in git)

## Frontend Structure

### Components
- **Navigation.js**: Main navigation bar
- **MeeshoHeader.js**: Header component
- **RoleSidebar.js**: Role-based sidebar
- **ProductCard.js**: Product display card
- **PrivateRoute.js**: Protected route component

### Pages
- **BuyerHome.js**: Buyer homepage
- **SellerHome.js**: Seller homepage
- **DeliveryHome.js**: Delivery partner homepage
- **dashboards/**: Role-specific dashboards
  - AdminDashboard.js
  - BuyerDashboard.js
  - SellerDashboard.js
  - DeliveryDashboard.js

### Hooks
- **useAuth.js**: Authentication state management
- **useCart.js**: Shopping cart management
- **useOrders.js**: Order management
- **useDashboard.js**: Dashboard data fetching

## Database

- **Location**: \`database/db.sqlite3\`
- **Type**: SQLite (development)
- **Migrations**: Run \`python manage.py migrate\` after changes

## Environment Variables

### Backend (.env)
\`\`\`
SECRET_KEY=your-secret-key
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1
DATABASE_URL=sqlite:///database/db.sqlite3
\`\`\`

### Frontend (.env)
\`\`\`
REACT_APP_API_URL=http://localhost:8000/api
REACT_APP_BACKEND_URL=http://localhost:8000
\`\`\`

## Running the Application

### Option 1: Run Separately
\`\`\`bash
# Terminal 1 - Backend
./start_backend.sh

# Terminal 2 - Frontend
./start_frontend.sh
\`\`\`

### Option 2: Run Together
\`\`\`bash
./start_all.sh
\`\`\`

## Access Points

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000/api
- **Admin Panel**: http://localhost:8000/admin
- **API Root**: http://localhost:8000/api/

EOF

echo -e "${GREEN}✅ Project structure documentation created${NC}"

# Summary
echo -e "\n${GREEN}=========================================="
echo "✅ Setup Complete!"
echo "==========================================${NC}\n"

echo -e "${BLUE}📋 Next Steps:${NC}"
echo "1. Update backend/.env with your configuration"
echo "2. Update frontend/.env with your API URLs"
echo "3. Run './start_backend.sh' to start the backend server"
echo "4. Run './start_frontend.sh' to start the frontend server"
echo "5. Or run './start_all.sh' to start both servers"
echo ""
echo -e "${BLUE}📚 Documentation:${NC}"
echo "- User Flows: USER_FLOWS.md"
echo "- API Endpoints: API_ENDPOINTS.md"
echo "- Project Structure: PROJECT_STRUCTURE.md"
echo ""
echo -e "${BLUE}🌐 Access Points:${NC}"
echo "- Frontend: http://localhost:3000"
echo "- Backend API: http://localhost:8000/api"
echo "- Admin Panel: http://localhost:8000/admin"
echo ""
echo -e "${GREEN}Happy Coding! 🎉${NC}"
