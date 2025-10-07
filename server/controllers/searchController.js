// server/controllers/searchController.js
const { Item, User } = require("../models");
const { Op } = require("sequelize");

exports.filterItems = async (req, res) => {
  try {
    const { q, category, status, startDate, endDate } = req.query;
    const whereClause = { [Op.and]: [] }; // Use AND to combine all filters

    // 1. General text search (name, description, location)
    if (q) {
      whereClause[Op.and].push({
        [Op.or]: [
          { name: { [Op.like]: `%${q}%` } },
          { description: { [Op.like]: `%${q}%` } },
          { location: { [Op.like]: `%${q}%` } },
        ],
      });
    }

    // 2. Filter by category
    if (category) {
      whereClause[Op.and].push({ category: category });
    }

    // 3. Filter by status
    if (status) {
      whereClause[Op.and].push({ status: status });
    }
    
    // 4. Filter by date range
    if (startDate && endDate) {
      whereClause[Op.and].push({
        dateLost: { [Op.between]: [new Date(startDate), new Date(endDate)] },
      });
    }

    // [DEBUG CODE] Log the final query being sent to the database
    console.log('[Search DEBUG] Executing search with where clause:', JSON.stringify(whereClause, null, 2));

    const items = await Item.findAll({
      where: whereClause,
      include: [
        { model: User, as: "uploader", attributes: ["id", "name", "email"] },
      ],
      order: [["createdAt", "DESC"]],
    });

    res.json(items);
  } catch (err) {
    console.error("❌ Error in advanced item search:", err);
    res.status(500).json({ message: "Error searching for items" });
  }
};
