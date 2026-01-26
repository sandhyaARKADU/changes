import axios from '../config/axiosConfig';
import API_CONFIG from '../config/api';

export const sampleProducts = [
  {
    name: "Women's Cotton Kurti",
    description: "Beautiful printed cotton kurti for women",
    price: 299,
    originalPrice: 599,
    category: "Women Ethnic",
    image: "https://images.meesho.com/images/products/1/1_1.jpg",
    stock: 50,
    rating: 4.2,
    reviews: 234,
    freeDelivery: true,
    cod: true
  },
  {
    name: "Men's Cotton T-Shirt",
    description: "Comfortable cotton t-shirt for men",
    price: 199,
    originalPrice: 399,
    category: "Men",
    image: "https://images.meesho.com/images/products/2/2_1.jpg",
    stock: 30,
    rating: 4.0,
    reviews: 156,
    freeDelivery: true,
    cod: true
  },
  {
    name: "Kids Summer Dress",
    description: "Cute summer dress for kids",
    price: 249,
    originalPrice: 499,
    category: "Kids",
    image: "https://images.meesho.com/images/products/3/3_1.jpg",
    stock: 25,
    rating: 4.5,
    reviews: 89,
    freeDelivery: true,
    cod: true
  },
  {
    name: "Kitchen Storage Container Set",
    description: "Set of 5 airtight storage containers",
    price: 399,
    originalPrice: 799,
    category: "Home & Kitchen",
    image: "https://images.meesho.com/images/products/4/4_1.jpg",
    stock: 40,
    rating: 4.3,
    reviews: 312,
    freeDelivery: true,
    cod: true
  },
  {
    name: "Women's Handbag",
    description: "Stylish handbag for women",
    price: 499,
    originalPrice: 999,
    category: "Bags & Footwear",
    image: "https://images.meesho.com/images/products/5/5_1.jpg",
    stock: 20,
    rating: 4.1,
    reviews: 178,
    freeDelivery: true,
    cod: true
  },
  {
    name: "Bluetooth Earphones",
    description: "Wireless bluetooth earphones",
    price: 599,
    originalPrice: 1199,
    category: "Electronics",
    image: "https://images.meesho.com/images/products/6/6_1.jpg",
    stock: 15,
    rating: 4.4,
    reviews: 445,
    freeDelivery: true,
    cod: true
  }
];

export const seedProducts = async () => {
  try {
    console.log('Seeding products...');
    for (const product of sampleProducts) {
      try {
        await axios.post(API_CONFIG.ENDPOINTS.PRODUCTS, product);
        console.log(`Added product: ${product.name}`);
      } catch (error) {
        console.log(`Product ${product.name} might already exist`);
      }
    }
    console.log('Product seeding completed!');
  } catch (error) {
    console.error('Error seeding products:', error);
  }
};

export default sampleProducts;