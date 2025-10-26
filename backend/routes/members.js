const express = require('express');
const router = express.Router();
const CrowdfundingDAO = require('../models/DAO');

const dao = new CrowdfundingDAO();

// Add new member
router.post('/', (req, res) => {
    try {
        const { walletAddress, name } = req.body;
        
        if (!walletAddress || !name) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        const member = dao.addMember(walletAddress, name);
        if (!member) {
            return res.status(400).json({ error: 'Member already exists' });
        }

        res.status(201).json(member);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get member donations
router.get('/:address/donations', (req, res) => {
    try {
        const donations = dao.getMemberDonations(req.params.address);
        res.json(donations);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get all members
router.get('/', (req, res) => {
    try {
        res.json(dao.members);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;