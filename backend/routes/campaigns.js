const express = require('express');
const router = express.Router();
const CrowdfundingDAO = require('../models/DAO');

const dao = new CrowdfundingDAO();

// Get all campaigns
router.get('/', (req, res) => {
    try {
        const campaigns = dao.getAllCampaigns();
        res.json(campaigns);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Create new campaign
router.post('/', (req, res) => {
    try {
        const { title, description, goalAmount, creator } = req.body;
        
        if (!title || !description || !goalAmount || !creator) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        const campaign = dao.createCampaign(title, description, parseFloat(goalAmount), creator);
        res.status(201).json(campaign);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Donate to campaign
router.post('/:id/donate', (req, res) => {
    try {
        const { donorAddress, amount } = req.body;
        const campaignId = parseInt(req.params.id);

        if (!donorAddress || !amount) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        const campaign = dao.donateToCampaign(campaignId, donorAddress, parseFloat(amount));
        res.json(campaign);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Vote on campaign
router.post('/:id/vote', (req, res) => {
    try {
        const { voterAddress, support } = req.body;
        const campaignId = parseInt(req.params.id);

        if (!voterAddress || support === undefined) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        const vote = dao.voteOnCampaign(campaignId, voterAddress, support);
        res.json(vote);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Get campaign details
router.get('/:id', (req, res) => {
    try {
        const campaignId = parseInt(req.params.id);
        const campaign = dao.campaigns.find(c => c.id === campaignId);
        
        if (!campaign) {
            return res.status(404).json({ error: 'Campaign not found' });
        }

        const votingResults = dao.getCampaignResults(campaignId);
        res.json({
            ...campaign,
            votingResults
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;