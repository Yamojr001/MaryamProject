// server/controllers/itemController.js
const { Item, User } = require("../models");
const pusher = require('../config/pusher');

// Create new item
exports.createItem = async (req, res) => {
  try {
    const { name, description, location, dateLost, type, status, category } = req.body;
    const image = req.file ? req.file.filename : null;
    if (!req.userId) return res.status(401).json({ message: "Unauthorized" });

    const newItem = await Item.create({
      name, description, location, dateLost, type, category,
      status: status || "pending", image, uploaderId: req.userId,
    });

    await pusher.trigger("items-channel", "new-item", {
      message: `A new item was added: ${newItem.name}`,
      item: newItem,
    });
    res.status(201).json(newItem);
  } catch (err) {
    console.error("❌ Error creating item:", err);
    res.status(500).json({ message: "Error creating item" });
  }
};

// Search items
exports.searchItems = async (req, res) => {
  // This function can remain as-is or be deprecated in favor of the more powerful filterItems in searchController.
  // For now, we'll leave it.
  try {
    const { q } = req.query;
    if (!q) return res.status(400).json({ message: "Search query required" });
    const items = await Item.findAll({
      where: { [require("sequelize").Op.or]: [ { name: { [require("sequelize").Op.like]: `%${q}%` } }, { description: { [require("sequelize").Op.like]: `%${q}%` } }, { location: { [require("sequelize").Op.like]: `%${q}%` } }, ], },
      include: [ { model: User, as: "uploader", attributes: ["id", "name", "email", "role"], }, ],
      order: [["createdAt", "DESC"]],
    });
    res.json(items);
  } catch (err) {
    console.error("❌ Error searching items:", err);
    res.status(500).json({ message: "Error searching items" });
  }
};

// Get all items
exports.getAllItems = async (req, res) => {
  try {
    const items = await Item.findAll({
      include: [ { model: User, as: "uploader", attributes: ["id", "name", "email", "role"], }, ],
      order: [["createdAt", "DESC"]],
    });
    res.json(items);
  } catch (err) {
    console.error("❌ Error fetching items:", err);
    res.status(500).json({ message: "Error fetching items" });
  }
};

// Update item (admin only)
exports.updateItem = async (req, res) => {
  try {
    const { id } = req.params;
    const item = await Item.findByPk(id);
    if (!item) return res.status(404).json({ message: "Item not found" });

    if (req.file) req.body.image = req.file.filename;
    await item.update(req.body);

    await pusher.trigger("items-channel", "item-updated", { message: `Item #${id} has been updated.`, item: item });
    console.log(`✅ Item ${id} updated by admin ${req.userId}`);
    res.json(item);
  } catch (err) {
    console.error("❌ Error updating item:", err);
    res.status(500).json({ message: "Error updating item" });
  }
};

// Delete item (admin only)
exports.deleteItem = async (req, res) => {
  try {
    const { id } = req.params;
    const item = await Item.findByPk(id);
    if (!item) return res.status(404).json({ message: "Item not found" });

    await item.destroy();
    await pusher.trigger("items-channel", "item-deleted", { message: `Item #${id} has been deleted.`, itemId: id });
    console.log(`✅ Item ${id} deleted by admin ${req.userId}`);
    res.json({ message: "Item deleted successfully" });
  } catch (err) {
    console.error("❌ Error deleting item:", err);
    res.status(500).json({ message: "Error deleting item" });
  }
};

// ✅ NEW FUNCTION
// Mark an item as resolved (by a student who has an approved claim)
exports.resolveItem = async (req, res) => {
  try {
    const { id } = req.params;
    const item = await Item.findByPk(id);
    if (!item) {
      return res.status(404).json({ message: "Item not found" });
    }

    // Security check: You could add logic here to ensure only the claimant can resolve it.
    // For now, any authenticated user can resolve.

    item.status = 'resolved';
    await item.save();

    // Trigger a pusher event so all UIs update
    await pusher.trigger("items-channel", "item-updated", {
        message: `Item #${id} has been resolved.`,
        item: item,
    });

    console.log(`[ACTION DEBUG] Item #${id} marked as resolved by user ${req.userId}.`);
    res.json(item);
  } catch (err) {
    console.error('❌ Error resolving item:', err);
    res.status(500).json({ message: 'Error resolving item' });
  }
};