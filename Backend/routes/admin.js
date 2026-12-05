const express = require('express');
const NGO = require('../models/NGO');
const router = express.Router();
const { authenticateJWT, requireRole } = require('../middleware/auth');

// GET /api/admin/ngos (keeps /api/admin/all working too)
router.get(['/ngos', '/all'], authenticateJWT, requireRole('admin'), async (req, res) => {
  try {
    const ngos = await NGO.find();
    res.json(ngos);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
router.get('/demo-data', authenticateJWT, requireRole('demo'), (req, res) => {
  res.json({
    ngos: [
      { _id: 'demo-ngo-1', title: 'Riverbank Community Trust', city: 'Pune', status: 'Approved', raised: 74000 },
      { _id: 'demo-ngo-2', title: 'Green Steps Initiative', city: 'Mumbai', status: 'Pending', raised: 28500 }
    ],
    volunteers: [
      { _id: 'demo-volunteer-1', name: 'Aarav Demo', email: 'aarav@example.invalid', role: 'Volunteer', status: 'Approved' },
      { _id: 'demo-volunteer-2', name: 'Mira Sample', email: 'mira@example.invalid', role: 'Volunteer', status: 'Pending' }
    ]
  });
});

// PATCH & PUT /api/admin/approve/:id
const approveNgo = async (req, res) => {
  try {
    const ngo = await NGO.findByIdAndUpdate(
      req.params.id,
      { status: 'Approved' },
      { new: true }
    );
    if (!ngo) return res.status(404).json({ error: 'NGO not found' });
    res.json({ message: 'Approved', ngo });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

router.patch('/approve/:id', authenticateJWT, requireRole('admin'), approveNgo);
router.put('/approve/:id', authenticateJWT, requireRole('admin'), approveNgo);

// DELETE /api/admin/delete/:id
router.delete('/delete/:id', authenticateJWT, requireRole('admin'), async (req, res) => {
  try {
    await NGO.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
