// server/controllers/adminController.js
const { Claim, User, Item } = require('../models');
const { sequelize } = require('../models');

// Get all claims from all users for the admin dashboard
exports.getAllClaims = async (req, res) => {
  try {
    console.log('[Admin DEBUG] Fetching all claims...');
    const claims = await Claim.findAll({
      include: [
        {
          model: User,
          as: 'student',
          attributes: ['id', 'name', 'email', 'nin', 'phone', 'address'], // Include all necessary details
        },
        {
          model: Item,
          as: 'item',
        },
      ],
      order: [['createdAt', 'DESC']],
    });
    res.json(claims);
  } catch (err) {
    console.error('❌ Error fetching all claims for admin:', err);
    res.status(500).json({ message: 'Failed to fetch claims' });
  }
};

// Update a claim's status (approve/reject)
exports.updateClaimStatus = async (req, res) => {
  const { claimId } = req.params;
  const { status } = req.body; // 'approved' or 'rejected'

  if (!['approved', 'rejected'].includes(status)) {
    return res.status(400).json({ message: 'Invalid status' });
  }

  const t = await sequelize.transaction(); // Use a transaction for data integrity

  try {
    const claim = await Claim.findByPk(claimId, { include: 'item', transaction: t });
    if (!claim) {
      await t.rollback();
      return res.status(404).json({ message: 'Claim not found' });
    }

    // Update the target claim
    claim.status = status;
    await claim.save({ transaction: t });
    console.log(`[Admin DEBUG] Claim #${claimId} status updated to ${status}.`);

    // If the claim is approved, update the item and reject other claims for it
    if (status === 'approved') {
      const item = claim.item;
      item.status = 'claimed'; // Mark the item as claimed
      await item.save({ transaction: t });

      // Reject all other PENDING claims for this same item
      await Claim.update(
        { status: 'rejected' },
        {
          where: {
            itemId: item.id,
            status: 'pending',
          },
          transaction: t,
        }
      );
      console.log(`[Admin DEBUG] Item #${item.id} status updated to claimed and other claims rejected.`);
    }

    await t.commit(); // Commit all changes if everything was successful
    res.json({ message: 'Claim status updated successfully.' });
  } catch (err) {
    await t.rollback(); // Roll back all changes on error
    console.error('❌ Error updating claim status:', err);
    res.status(500).json({ message: 'Failed to update claim status' });
  }
};