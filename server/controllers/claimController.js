// server/controllers/claimController.js
const { Claim, Item, User } = require("../models");
const pusher = require('../config/pusher');


exports.createClaim = async (req, res) => {
  try {
    const { itemId, reason } = req.body;

    // Ensure the item exists before creating a claim
    const item = await Item.findByPk(itemId);
    if (!item) {
      return res.status(404).json({ message: "Item not found" });
    }

    const newClaim = await Claim.create({
      userId: req.userId, 
      itemId,
      reason,
    });
    
    // To make the notification more useful, find the full claim details
    const fullClaim = await Claim.findByPk(newClaim.id, {
        include: [
            { model: User, as: 'student', attributes: ['id', 'name', 'email'] },
            { model: Item, as: 'item', attributes: ['id', 'name'] }
        ]
    });


    
    await pusher.trigger("admin-channel", "new-claim", {
        message: `New claim submitted by ${fullClaim.student.name} for item: ${fullClaim.item.name}`,
        claim: fullClaim,
    });

    res.status(201).json(fullClaim);
  } catch (err) {
    console.error("❌ Claim error:", err);
    res.status(500).json({ message: "Failed to submit claim" });
  }
};


exports.getMyClaims = async (req, res) => {
  try {
    const claims = await Claim.findAll({
      where: { userId: req.userId },
      include: [
        {
          model: Item,
          as: "item",
          attributes: ["id", "name", "description", "image", "location"],
        },
      ],
      order: [["createdAt", "DESC"]],
    });

    res.json(claims);
  } catch (err) {
    console.error("❌ Error fetching claims:", err);
    res.status(500).json({ message: "Failed to fetch claims" });
  }
};