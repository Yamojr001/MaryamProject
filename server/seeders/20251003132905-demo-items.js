'use strict';

/**
 * Generates a random date within the last year.
 * @returns {Date} A random date object.
 */
const getRandomDate = () => {
  const end = new Date();
  const start = new Date();
  start.setFullYear(start.getFullYear() - 1); // Go back one year
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
};

/**
 * Picks a random element from an array.
 * @param {Array<any>} arr The array to pick from.
 * @returns {any} A random element from the array.
 */
const pickRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];

// --- Data Pools for Realistic Variety ---

const itemTemplates = [
  { name: 'iPhone 15', type: 'Phone', category: 'Electronics' },
  { name: 'MacBook Pro 14"', type: 'Laptop', category: 'Electronics' },
  { name: 'AirPods Pro', type: 'Earphones', category: 'Electronics' },
  { name: 'Anker Power Bank', type: 'Charger', category: 'Electronics' },
  { name: 'Samsung Galaxy S23', type: 'Phone', category: 'Electronics' },
  { name: 'Dell Latitude Laptop', type: 'Laptop', category: 'Electronics' },
  { name: 'University Hoodie', type: 'Apparel', category: 'Clothing' },
  { name: 'North Face Jacket', type: 'Jacket', category: 'Clothing' },
  { name: 'Ray-Ban Sunglasses', type: 'Accessory', category: 'Personal Items' },
  { name: 'Set of Keys', type: 'Keys', category: 'Personal Items' },
  { name: 'Leather Wallet', type: 'Wallet', category: 'Personal Items' },
  { name: 'Hydro Flask Water Bottle', type: 'Bottle', category: 'Personal Items' },
  { name: 'Blue Umbrella', type: 'Umbrella', category: 'Personal Items' },
  { name: 'Calculus Textbook', type: 'Book', category: 'Books & Stationery' },
  { name: 'Moleskine Notebook', type: 'Notebook', category: 'Books & Stationery' },
  { name: 'Mechanical Pencil Set', type: 'Pen', category: 'Books & Stationery' },
  { name: 'Casio Digital Watch', type: 'Watch', category: 'Jewelry & Accessories' },
  { name: 'Silver Ring', type: 'Ring', category: 'Jewelry & Accessories' },
  { name: 'Student ID Card', type: 'ID Card', category: 'Identification' },
  { name: 'Drivers License', type: 'ID Card', category: 'Identification' },
];

const locations = [
  'Main Library', 'Student Cafeteria', 'Lecture Hall B1', 'University Gym',
  'Campus Green', 'Parking Lot 3', 'Engineering Building', 'Science Lab 204',
  'Bus Stop', 'Administration Office'
];

const adjectives = [
  'black', 'blue', 'red', 'green', 'grey', 'silver', 'brand new', 'slightly worn',
  'scratched', 'customized', 'old'
];


module.exports = {
  async up(queryInterface, Sequelize) {
    const items = [];

    // IMPORTANT: This assumes you have at least one user in your Users table.
    // The seeder will assign all items to the user with id = 1.
    // If your first user has a different ID, change the value below.
    const uploaderId = 1;

    for (let i = 0; i < 50; i++) {
      const template = pickRandom(itemTemplates);
      const location = pickRandom(locations);
      const adjective = pickRandom(adjectives);

      items.push({
        name: template.name,
        description: `I lost my ${adjective} ${template.name}. Last seen near the ${location}. It has a small sticker on it.`,
        location: location,
        dateLost: getRandomDate(),
        type: template.type,
        // Make most items 'pending', but some 'claimed' for variety
        status: Math.random() > 0.85 ? 'claimed' : 'pending',
        image: null, // You can add placeholder image URLs here if you want
        category: template.category,
        uploaderId: uploaderId,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }

    // Insert all 50 items into the database
    await queryInterface.bulkInsert('Items', items, {});
  },

  async down(queryInterface, Sequelize) {
    // This will remove ALL items from the table when you undo the seed
    await queryInterface.bulkDelete('Items', null, {});
  }
};