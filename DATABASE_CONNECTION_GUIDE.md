# 🗄️ Database Connection & Operations Guide

## Table of Contents
1. [Database Overview](#database-overview)
2. [How Django Connects to Database](#how-django-connects-to-database)
3. [Database Configuration](#database-configuration)
4. [Models - Database Tables](#models---database-tables)
5. [Migrations - Creating Tables](#migrations---creating-tables)
6. [Querying the Database](#querying-the-database)
7. [Database Relationships](#database-relationships)
8. [Step-by-Step Examples](#step-by-step-examples)
9. [Database Visualization](#database-visualization)

---

## 🗄️ Database Overview

### What is a Database?
A database is like a filing system for storing data:
- **Database** = Filing cabinet
- **Table** = Drawer in cabinet
- **Column** = Property of items
- **Row** = Individual item

### Your E-Commerce Database Structure
```
db.sqlite3 (SQLite Database File)
├── products (Table)
│   ├── id (Column)
│   ├── name (Column)
│   ├── price (Column)
│   ├── stock (Column)
│   └── ... (more columns)
│
├── orders (Table)
│   ├── id
│   ├── user_id
│   ├── total_amount
│   └── ...
│
├── order_items (Table)
│   ├── id
│   ├── order_id
│   ├── product_id
│   └── ...
│
└── users (Table)
    ├── id
    ├── username
    ├── email
    └── ...
```

### Database Types Django Supports
```
SQLite    → File-based (db.sqlite3) - Simple, no setup, perfect for development
PostgreSQL → Powerful, production-ready
MySQL     → Popular, open-source
Oracle    → Enterprise
MSSQL     → Microsoft SQL Server
```

**Your Project Uses:** SQLite (stored in `backend/db.sqlite3`)

---

## 🔗 How Django Connects to Database

### Step-by-Step Connection Flow

```
┌─────────────────────────────────────────────────────────┐
│ 1. Django Starts                                        │
│    (python manage.py runserver)                         │
└────────────────┬────────────────────────────────────────┘
                 │
┌────────────────▼────────────────────────────────────────┐
│ 2. Reads Configuration                                  │
│    (config/settings.py)                                 │
│    DATABASES = {                                        │
│        'default': {                                     │
│            'ENGINE': 'django.db.backends.sqlite3',     │
│            'NAME': BASE_DIR / 'db.sqlite3',            │
│        }                                                │
│    }                                                    │
└────────────────┬────────────────────────────────────────┘
                 │
┌────────────────▼────────────────────────────────────────┐
│ 3. Creates Connection Pool                              │
│    Prepares to talk to SQLite database                  │
└────────────────┬────────────────────────────────────────┘
                 │
┌────────────────▼────────────────────────────────────────┐
│ 4. Loads Models                                         │
│    (products/models.py, orders/models.py, etc)         │
│    Creates table schema definitions                     │
└────────────────┬────────────────────────────────────────┘
                 │
┌────────────────▼────────────────────────────────────────┐
│ 5. Ready for Database Queries                           │
│    Can now:                                             │
│    - Read from database                                │
│    - Write to database                                 │
│    - Update records                                    │
│    - Delete records                                    │
└─────────────────────────────────────────────────────────┘
```

---

## ⚙️ Database Configuration

### File: `backend/config/settings.py`

```python
# This is the DATABASE CONFIGURATION FILE
# Controls how Django connects to the database

import os
from pathlib import Path

# Base directory of Django project
BASE_DIR = Path(__file__).resolve().parent.parent
# This is: /path/to/backend/

# DATABASE CONFIGURATION
DATABASES = {
    'default': {  # 'default' = the main database to use
        'ENGINE': 'django.db.backends.sqlite3',  # Type: SQLite
        # 'ENGINE': 'django.db.backends.postgresql',  # Alternative
        # 'ENGINE': 'django.db.backends.mysql',       # Alternative
        
        'NAME': BASE_DIR / 'db.sqlite3',  # File location
        # This creates/uses: /path/to/backend/db.sqlite3
    }
}
```

### What This Means

```
ENGINE = 'django.db.backends.sqlite3'
│
└─> Tells Django: "I want to use SQLite as my database"

NAME = BASE_DIR / 'db.sqlite3'
│
└─> Tells Django: "The database file is at /backend/db.sqlite3"
```

### For Other Databases

```python
# PostgreSQL Configuration
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.postgresql',
        'NAME': 'ecommerce_db',          # Database name
        'USER': 'postgres',              # Username
        'PASSWORD': 'password123',       # Password
        'HOST': 'localhost',             # Server address
        'PORT': '5432',                  # Port number
    }
}

# MySQL Configuration
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.mysql',
        'NAME': 'ecommerce_db',
        'USER': 'root',
        'PASSWORD': 'password123',
        'HOST': 'localhost',
        'PORT': '3306',
    }
}
```

---

## 📋 Models - Database Tables

### What is a Model?

A **Model** is a Python class that defines:
- Database table structure
- What columns exist
- What data types each column has
- Relationships between tables

### File: `backend/products/models.py`

```python
from django.db import models

class Product(models.Model):
    """
    Product Model
    Represents a product in the e-commerce store
    This creates a 'products_product' table in the database
    """
    
    # Define all columns/fields for this table
    
    # Text fields (VARCHAR in database)
    name = models.CharField(
        max_length=255  # Max 255 characters
        # Database type: VARCHAR(255)
    )
    
    # Long text field (TEXT in database)
    description = models.TextField()
    # Database type: TEXT (no length limit)
    
    # Decimal field for money (DECIMAL in database)
    price = models.DecimalField(
        max_digits=10,      # Total digits: 9999999.99
        decimal_places=2    # Digits after decimal point
        # Database type: DECIMAL(10, 2)
    )
    
    # Integer field (INTEGER in database)
    stock = models.IntegerField(
        default=0  # Default value if not provided
        # Database type: INTEGER
    )
    
    # Category (VARCHAR in database)
    category = models.CharField(max_length=100)
    
    # Image file path (VARCHAR in database)
    image = models.ImageField(
        upload_to='products/'  # Saves to media/products/
    )
    
    # Rating (FLOAT in database)
    average_rating = models.FloatField(default=0)
    
    # Count of ratings (INTEGER in database)
    total_ratings = models.IntegerField(default=0)
    
    # Sales count (INTEGER in database)
    sales = models.IntegerField(default=0)
    
    # Auto timestamp (DATETIME in database)
    created_at = models.DateTimeField(
        auto_now_add=True  # Automatically set when created
        # Database type: DATETIME
    )
    
    # Auto timestamp (DATETIME in database)
    updated_at = models.DateTimeField(
        auto_now=True  # Automatically update when modified
    )
    
    class Meta:
        ordering = ['-created_at']  # Sort by newest first
    
    def __str__(self):
        # String representation when printed
        return self.name


# This creates a table like:
"""
Table: products_product

| id  | name    | description | price | stock | category | image | average_rating | total_ratings | sales | created_at | updated_at |
|-----|---------|-------------|-------|-------|----------|-------|----------------|---------------|-------|------------|------------|
| 1   | Laptop  | High-end... | 999.99| 10    | Electron| ...   | 4.5            | 120           | 450   | 2026-01-01| 2026-01-11|
| 2   | Mouse   | Wireless... | 29.99 | 50    | Electron| ...   | 4.2            | 85            | 280   | 2026-01-02| 2026-01-11|
"""
```

### Django Field Types

```python
# Text
CharField(max_length=100)        # Short text: VARCHAR(100)
TextField()                      # Long text: TEXT
SlugField(max_length=100)        # URL-friendly text

# Numbers
IntegerField()                   # Whole numbers: INTEGER
FloatField()                     # Decimal numbers: FLOAT
DecimalField(max_digits=10, decimal_places=2)  # Money: DECIMAL

# Boolean
BooleanField(default=False)      # True/False: BOOLEAN

# Date/Time
DateField()                      # Date only: DATE
TimeField()                      # Time only: TIME
DateTimeField()                  # Date and time: DATETIME

# Files
FileField(upload_to='files/')    # Any file: VARCHAR (path)
ImageField(upload_to='images/')  # Image file: VARCHAR (path)

# Foreign Keys (Relationships)
ForeignKey(OtherModel, on_delete=models.CASCADE)  # One-to-many

# UUID
UUIDField()                      # Unique identifier: UUID
```

---

## 🔄 Migrations - Creating Tables

### What is a Migration?

A **Migration** is:
- A record of changes to your database schema
- A Python file that contains instructions
- Used to create/modify database tables

### Migration Flow

```
1. You create/modify a Model
   └─> python manage.py makemigrations

2. Django creates migration file
   └─> backend/products/migrations/0001_initial.py

3. You apply the migration
   └─> python manage.py migrate

4. Database is updated
   └─> Tables are created/modified
```

### Example Migration File

**File: `backend/products/migrations/0001_initial.py`**

```python
from django.db import migrations, models

class Migration(migrations.Migration):
    """
    This migration:
    1. Creates the products_product table
    2. Defines all columns
    3. Sets up relationships
    """
    
    initial = True
    
    # No dependencies (first migration)
    dependencies = []
    
    # Operations to perform
    operations = [
        migrations.CreateModel(
            name='Product',
            fields=[
                # id field (auto-created)
                ('id', models.BigAutoField(primary_key=True)),
                
                # Text fields
                ('name', models.CharField(max_length=255)),
                ('description', models.TextField()),
                
                # Number fields
                ('price', models.DecimalField(decimal_places=2, max_digits=10)),
                ('stock', models.IntegerField(default=0)),
                ('category', models.CharField(max_length=100)),
                
                # Rating fields
                ('average_rating', models.FloatField(default=0)),
                ('total_ratings', models.IntegerField(default=0)),
                ('sales', models.IntegerField(default=0)),
                
                # Timestamps
                ('created_at', models.DateTimeField(auto_now_add=True)),
                ('updated_at', models.DateTimeField(auto_now=True)),
            ],
        ),
    ]
```

### Running Migrations

```bash
# 1. Create migration file (when you modify models)
cd backend
python manage.py makemigrations
# Output:
# Migrations for 'products':
#   products/migrations/0001_initial.py
#     - Create model Product

# 2. Apply migrations to database
python manage.py migrate
# Output:
# Running migrations:
#   Applying products.0001_initial... OK

# 3. View migration status
python manage.py showmigrations
# Output:
# products
#  [X] 0001_initial

# 4. Reverse a migration (undo)
python manage.py migrate products 0000
```

---

## 🔍 Querying the Database

### Three Ways to Query

#### Method 1: Django ORM (Recommended)
```python
from products.models import Product

# Get all products
all_products = Product.objects.all()

# Get specific product
product = Product.objects.get(id=1)

# Filter products
expensive = Product.objects.filter(price__gt=500)

# Update
product.stock = 10
product.save()

# Delete
product.delete()
```

#### Method 2: Raw SQL
```python
from django.db import connection

# Execute raw SQL
with connection.cursor() as cursor:
    cursor.execute("SELECT * FROM products_product WHERE price > 100")
    results = cursor.fetchall()
```

#### Method 3: Django Shell
```bash
# Interactive Python shell with Django loaded
python manage.py shell

# Now you can use models directly
>>> from products.models import Product
>>> Product.objects.all()
<QuerySet [<Product: Laptop>, <Product: Mouse>]>
```

### Common Queries

```python
# READ
Product.objects.all()                    # Get all
Product.objects.get(id=1)                # Get by ID
Product.objects.filter(price__gt=100)    # Filter
Product.objects.count()                  # Count

# CREATE
product = Product.objects.create(
    name="New Product",
    price=99.99,
    stock=10
)

# UPDATE
product = Product.objects.get(id=1)
product.stock = 5
product.save()

# DELETE
product = Product.objects.get(id=1)
product.delete()

# Advanced Queries
Product.objects.filter(price__gte=50).filter(category="Electronics")
Product.objects.exclude(stock=0)
Product.objects.order_by('-price')
Product.objects.values('name', 'price')  # Only certain columns
```

### Query Field Lookups

```python
# Exact match
Product.objects.filter(name='Laptop')

# Greater than / Less than
Product.objects.filter(price__gt=100)     # >
Product.objects.filter(price__gte=100)    # >=
Product.objects.filter(price__lt=100)     # <
Product.objects.filter(price__lte=100)    # <=

# Contains / In
Product.objects.filter(name__contains='lap')  # LIKE
Product.objects.filter(name__in=['Laptop', 'Mouse'])  # IN list
Product.objects.filter(price__range=[50, 200])  # BETWEEN

# Date queries
Product.objects.filter(created_at__year=2026)
Product.objects.filter(created_at__month=1)
Product.objects.filter(created_at__gte='2026-01-01')

# Null checks
Product.objects.filter(image__isnull=False)  # Has image
Product.objects.filter(image__isnull=True)   # No image
```

---

## 🔗 Database Relationships

### One-to-Many (Foreign Key)

**Example: Order has Many OrderItems**

```python
# File: backend/orders/models.py

from django.db import models
from products.models import Product

class Order(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    # Each order belongs to ONE user
    # User can have MANY orders


class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='items')
    # Each order item belongs to ONE order
    # Order can have MANY items
    
    product = models.ForeignKey(Product, on_delete=models.PROTECT)
    # Each item references ONE product
    # Product can appear in MANY items
    
    quantity = models.IntegerField()
    price = models.DecimalField(max_digits=10, decimal_places=2)
```

### Database Structure

```
orders table:
| id | user_id | total_amount | created_at |
|----|---------|--------------| ------------|
| 1  | 5       | 199.98       | 2026-01-11 |
| 2  | 5       | 99.99        | 2026-01-11 |

order_items table:
| id | order_id | product_id | quantity | price  |
|----|----------|------------|----------|--------|
| 1  | 1        | 1          | 2        | 99.99  |
| 2  | 1        | 5          | 1        | 29.99  |
| 3  | 2        | 3          | 1        | 99.99  |

Relationship:
Order 1 → OrderItem 1 → Product 1
          OrderItem 2 → Product 5

Order 2 → OrderItem 3 → Product 3
```

### Accessing Related Data

```python
# Get order
order = Order.objects.get(id=1)

# Access related items (reverse relationship)
items = order.items.all()  # related_name='items'
# SELECT * FROM order_items WHERE order_id=1

# Access order's user
user = order.user
# SELECT * FROM users WHERE id=order.user_id

# Access item's product
item = items.first()
product = item.product
# SELECT * FROM products WHERE id=item.product_id

# Filter by related field
Order.objects.filter(user__id=5)
# SELECT * FROM orders WHERE user_id=5

orders_with_many_items = Order.objects.filter(items__quantity__gte=2)
# SELECT * FROM orders WHERE order_items.quantity >= 2
```

---

## 📝 Step-by-Step Examples

### Example 1: Creating a Product

**Frontend Code:**
```javascript
// frontend/src/pages/AdminProduct.js
const [formData, setFormData] = useState({
  name: '',
  price: '',
  stock: '',
  description: ''
});

const handleSubmit = async (e) => {
  e.preventDefault();
  
  // Send to backend
  const response = await axios.post('/api/products/', formData);
  alert('Product created!');
};
```

**Backend Code:**
```python
# backend/products/views.py
class ProductViewSet(viewsets.ModelViewSet):
    def create(self, request):
        # Receives: { name, price, stock, description }
        
        serializer = ProductSerializer(data=request.data)
        if serializer.is_valid():
            # Validates data
            
            # Creates product in database
            product = serializer.save()
            # Runs SQL: INSERT INTO products_product 
            #           (name, price, stock, description)
            #           VALUES (...)
            
            return Response(serializer.data, status=201)
```

**What Happens in Database:**

```
BEFORE:
products_product table:
| id | name   | price | stock |
|----+--------+-------+-------|
| 1  | Laptop | 999.99| 10    |

REQUEST from frontend:
{
  name: "Mouse",
  price: 29.99,
  stock: 50
}

PROCESS:
1. Django receives data
2. ProductSerializer validates
3. ORM runs: Product.objects.create(...)
4. SQL executed: INSERT INTO products_product ...

AFTER:
products_product table:
| id | name   | price | stock |
|----+--------+-------+-------|
| 1  | Laptop | 999.99| 10    |
| 2  | Mouse  | 29.99 | 50    |  ← NEW RECORD
```

### Example 2: Fetching Products

**Frontend Code:**
```javascript
const [products, setProducts] = useState([]);

useEffect(() => {
  const fetchProducts = async () => {
    const response = await axios.get('/api/products/');
    setProducts(response.data);
  };
  fetchProducts();
}, []);

// Products render in component
{products.map(p => <div>{p.name}</div>)}
```

**Backend Code:**
```python
# When GET /api/products/ is called
class ProductViewSet(viewsets.ModelViewSet):
    def list(self, request):
        # Query all products
        products = Product.objects.all()
        # Runs SQL: SELECT * FROM products_product
        
        # Serialize to JSON
        serializer = ProductSerializer(products, many=True)
        
        # Return JSON response
        return Response(serializer.data)
```

**Database Query Execution:**

```
REQUEST: GET /api/products/

DJANGO:
1. ProductViewSet.list() called
2. Product.objects.all() → ORM
3. ORM converts to SQL:
   SELECT id, name, description, price, stock, 
          category, image, average_rating, 
          total_ratings, sales, created_at, updated_at
   FROM products_product
   ORDER BY created_at DESC

SQLITE:
1. Opens database file (db.sqlite3)
2. Reads from products_product table
3. Returns all rows

RESPONSE:
[
  { id: 1, name: "Laptop", price: 999.99, ... },
  { id: 2, name: "Mouse", price: 29.99, ... },
  { id: 3, name: "Keyboard", price: 49.99, ... }
]
```

### Example 3: Updating Stock After Order

**Process:**

```
1. User creates order with 2 laptops (product_id=1)

Frontend → Backend: POST /api/orders/
{
  items: [
    { product: 1, quantity: 2 }
  ],
  total_amount: 1999.98
}

2. Backend receives order

Backend Code:
def create(self, request):
    # Get product
    product = Product.objects.get(id=1)  # Get Laptop
    # Current stock: 10
    
    # Reduce stock
    product.stock -= 2  # 10 - 2 = 8
    product.save()
    # Runs SQL: UPDATE products_product 
    #           SET stock=8 
    #           WHERE id=1

    # Create order
    order = Order.objects.create(...)
    # Runs SQL: INSERT INTO orders ...
    
    # Create order items
    OrderItem.objects.create(...)
    # Runs SQL: INSERT INTO order_items ...

3. Database updated

BEFORE:
| id | name   | stock | sales |
|----|--------|-------|-------|
| 1  | Laptop | 10    | 450   |

AFTER:
| id | name   | stock | sales |
|----|--------|-------|-------|
| 1  | Laptop | 8     | 452   |  ← stock reduced, sales increased
```

---

## 📊 Database Visualization

### Complete Database Schema

```
╔═══════════════════════════════════════════════════════════════╗
║                      ECOMMERCE DATABASE                       ║
║                     (db.sqlite3)                              ║
╚═══════════════════════════════════════════════════════════════╝

┌─────────────────────────┐
│   auth_user (Users)     │
│  ─────────────────────  │
│  id (PK)                │
│  username               │
│  email                  │
│  password               │
│  first_name             │
│  last_name              │
│  is_staff               │
│  is_active              │
│  created_at             │
└────────────┬────────────┘
             │ (1)
             │ has
             │ many
             │
      ┌──────▼──────────┐
      │ orders_order    │◄────┐
      │  ────────────── │     │
      │  id (PK)        │     │
      │  user_id (FK)──→      │ (1)
      │  total_amount   │     │ has
      │  status         │     │ many
      │  created_at     │     │
      └────────┬────────┘     │
               │              │
               │ has          │
               │ many         │
               │              │
         ┌─────▼──────────────┴─┐
         │  order_items        │
         │  ────────────────── │
         │  id (PK)            │
         │  order_id (FK)──────┘
         │  product_id (FK)────┐
         │  quantity           │
         │  price              │
         └─────────────────────┤
                               │
                  ┌────────────▼──────────┐
                  │ products_product      │
                  │  ──────────────────── │
                  │  id (PK)              │
                  │  name                 │
                  │  description          │
                  │  price                │
                  │  stock                │
                  │  category             │
                  │  average_rating       │
                  │  total_ratings        │
                  │  sales                │
                  │  created_at           │
                  │  updated_at           │
                  └───────────────────────┘

Legend:
PK = Primary Key (unique identifier)
FK = Foreign Key (relationship to another table)
→  = Points to related table
```

### Example Data Flow

```
User: John (id=5)
  └─ Created Order #1 on 2026-01-10
      └─ Item 1: 2x Laptop @ $999.99 each = $1999.98
      └─ Item 2: 1x Mouse @ $29.99 = $29.99
      └─ Total: $2029.97

Database Records:

auth_user:
| id | username | email          |
|----+----------+----------------|
| 5  | john     | john@example   |

orders_order:
| id | user_id | total_amount | status  | created_at |
|----+---------+--------------+---------+------------|
| 1  | 5       | 2029.97      | pending | 2026-01-10|

order_items:
| id | order_id | product_id | quantity | price   |
|----+----------+------------+----------+---------|
| 1  | 1        | 1          | 2        | 999.99  |
| 2  | 1        | 5          | 1        | 29.99   |

products_product:
| id | name   | price | stock | sales |
|----+--------+-------+-------+-------|
| 1  | Laptop | 999.99| 8     | 452   |  ← stock 10→8, sales 450→452
| 5  | Mouse  | 29.99 | 49    | 281   |  ← stock 50→49, sales 280→281
```

---

## 🛠️ Common Database Operations

### Create
```python
from products.models import Product

# Method 1: create()
product = Product.objects.create(
    name="Keyboard",
    price=79.99,
    stock=20,
    description="Mechanical keyboard"
)

# Method 2: new instance + save()
product = Product(
    name="Keyboard",
    price=79.99,
    stock=20,
    description="Mechanical keyboard"
)
product.save()

# Both run SQL: INSERT INTO products_product ...
```

### Read
```python
# Get all
products = Product.objects.all()

# Get one by ID
product = Product.objects.get(id=1)

# Get one with fallback
product = Product.objects.get_or_create(
    name="Keyboard",
    defaults={'price': 79.99}
)

# Filter multiple
expensive = Product.objects.filter(price__gte=100)

# First/Last
first = Product.objects.first()
last = Product.objects.last()

# Count
count = Product.objects.count()

# Exists
exists = Product.objects.filter(name="Laptop").exists()
```

### Update
```python
# Method 1: Get and update
product = Product.objects.get(id=1)
product.stock = 10
product.save()

# Method 2: Bulk update
Product.objects.filter(category="Electronics").update(sale_price=499)

# Method 3: Update or create
product, created = Product.objects.update_or_create(
    id=1,  # Look for this
    defaults={  # Update these
        'stock': 10,
        'price': 999.99
    }
)
```

### Delete
```python
# Delete one
product = Product.objects.get(id=1)
product.delete()

# Bulk delete
Product.objects.filter(stock=0).delete()

# Delete all (dangerous!)
Product.objects.all().delete()
```

---

## 🔒 Database Locks

When multiple users access database simultaneously:

```
User 1: Fetches product (stock=10)
User 2: Fetches same product (stock=10)

User 1: Buys 2 units
       Product.objects.filter(id=1).update(stock=8)
       Stock = 8

User 2: Buys 2 units
       Product.objects.filter(id=1).update(stock=8)
       Stock = 8  ← Wrong! Should be 6

SOLUTION: Use select_for_update()
product = Product.objects.select_for_update().get(id=1)
product.stock -= 2
product.save()
# Locks the row while updating
```

---

## 📈 Database Performance Tips

### 1. Use select_related() for Foreign Keys
```python
# ❌ Slow - 2 database queries
orders = Order.objects.all()
for order in orders:
    print(order.user.username)  # Extra query each loop!

# ✅ Fast - 1 database query
orders = Order.objects.select_related('user')
for order in orders:
    print(order.user.username)  # No extra query
```

### 2. Use prefetch_related() for Many-to-Many
```python
# ❌ Slow - N+1 queries
orders = Order.objects.all()
for order in orders:
    items = order.items.all()  # Extra query each loop!

# ✅ Fast - 2 database queries
orders = Order.objects.prefetch_related('items')
for order in orders:
    items = order.items.all()  # No extra query
```

### 3. Filter Early
```python
# ❌ Slow - Gets all then filters in Python
products = Product.objects.all()
expensive = [p for p in products if p.price > 100]

# ✅ Fast - Filters in database
expensive = Product.objects.filter(price__gt=100)
```

### 4. Use only() and values()
```python
# ❌ Gets all columns
products = Product.objects.all()

# ✅ Gets only needed columns
products = Product.objects.only('id', 'name', 'price')
products = Product.objects.values('id', 'name', 'price')
```

---

## 🐛 Debugging Database

### Check Executed Queries
```python
from django.db import connection
from django.test.utils import CaptureQueriesContext

# See all queries executed
with CaptureQueriesContext(connection) as context:
    products = Product.objects.all()
    
print(f"Queries executed: {len(context.captured_queries)}")
for query in context.captured_queries:
    print(query['sql'])
```

### Enable SQL Logging
```python
# Add to settings.py
LOGGING = {
    'version': 1,
    'handlers': {
        'console': {
            'class': 'logging.StreamHandler',
        },
    },
    'loggers': {
        'django.db.backends': {
            'handlers': ['console'],
            'level': 'DEBUG',
        },
    },
}
```

---

## 📚 Summary

### Database Connection Process
```
1. Django starts
2. Reads config/settings.py (DATABASES setting)
3. Connects to SQLite (db.sqlite3)
4. Loads all models
5. Ready to use!
```

### Key Files
```
backend/
├── config/settings.py      # 🔑 Database configuration
├── products/models.py      # 🔑 Table definitions
├── products/migrations/    # 🔑 Schema history
└── db.sqlite3              # 🔑 Actual database
```

### Common Operations
```
Create  → Product.objects.create(...)       or Model().save()
Read    → Product.objects.all()             or Product.objects.get(id=1)
Update  → product.save()                    or Model.objects.filter(...).update()
Delete  → product.delete()                  or Model.objects.filter(...).delete()
```

### Quick Checklist
```
✓ Database runs in background
✓ Models define table structure
✓ Migrations create tables
✓ ORM queries database
✓ Data automatically saved
✓ Frontend gets JSON from API
✓ API gets data from database
```

---

**Now you understand how Django connects to and uses the database! 🎉**

The key concept: Django handles all database interaction. You just define models, and Django creates the database, handles connections, and converts your Python code to SQL automatically.
