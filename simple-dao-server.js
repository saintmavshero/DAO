const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// In-memory storage
let campaigns = [];
let members = [];
let donations = [];
let votes = [];
let campaignIdCounter = 1;

// Routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// API Routes
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', message: 'Crowdfunding DAO is running!' });
});

app.get('/api/campaigns', (req, res) => {
    const campaignsWithResults = campaigns.map(campaign => {
        const campaignVotes = votes.filter(v => v.campaignId === campaign.id);
        const yesVotes = campaignVotes.filter(v => v.support).length;
        const noVotes = campaignVotes.filter(v => !v.support).length;
        const totalVotes = campaignVotes.length;

        return {
            ...campaign,
            votingResults: {
                yesVotes,
                noVotes,
                totalVotes,
                approvalRate: totalVotes > 0 ? (yesVotes / totalVotes) * 100 : 0
            }
        };
    });
    res.json(campaignsWithResults);
});

app.post('/api/campaigns', (req, res) => {
    try {
        const { title, description, goalAmount, creator } = req.body;
        
        if (!title || !description || !goalAmount || !creator) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        const campaign = {
            id: campaignIdCounter++,
            title,
            description,
            goalAmount: parseFloat(goalAmount),
            currentAmount: 0,
            creator,
            status: 'active',
            startDate: new Date(),
            endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
            donors: [],
            votes: []
        };

        campaigns.push(campaign);
        res.status(201).json(campaign);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/campaigns/:id/donate', (req, res) => {
    try {
        const { donorAddress, amount } = req.body;
        const campaignId = parseInt(req.params.id);

        const campaign = campaigns.find(c => c.id === campaignId);
        if (!campaign) {
            return res.status(404).json({ error: 'Campaign not found' });
        }

        campaign.currentAmount += parseFloat(amount);
        campaign.donors.push({
            donorAddress,
            amount: parseFloat(amount),
            date: new Date()
        });

        // Update status if goal reached
        if (campaign.currentAmount >= campaign.goalAmount) {
            campaign.status = 'successful';
        }

        donations.push({
            campaignId,
            donorAddress,
            amount: parseFloat(amount),
            date: new Date()
        });

        res.json(campaign);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

app.post('/api/campaigns/:id/vote', (req, res) => {
    try {
        const { voterAddress, support } = req.body;
        const campaignId = parseInt(req.params.id);

        const campaign = campaigns.find(c => c.id === campaignId);
        if (!campaign) {
            return res.status(404).json({ error: 'Campaign not found' });
        }

        // Check if already voted
        const existingVote = votes.find(v => 
            v.campaignId === campaignId && v.voterAddress === voterAddress
        );

        if (existingVote) {
            return res.status(400).json({ error: 'Already voted on this campaign' });
        }

        const vote = {
            campaignId,
            voterAddress,
            support,
            date: new Date()
        };

        votes.push(vote);
        campaign.votes.push(vote);

        res.json(vote);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

app.post('/api/members', (req, res) => {
    try {
        const { walletAddress, name } = req.body;
        
        if (!walletAddress || !name) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        if (members.find(m => m.walletAddress === walletAddress)) {
            return res.status(400).json({ error: 'Member already exists' });
        }

        const member = {
            walletAddress,
            name,
            joinDate: new Date(),
            reputation: 0
        };

        members.push(member);
        res.status(201).json(member);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/members', (req, res) => {
    res.json(members);
});

app.listen(PORT, () => {
    console.log(`🚀 Crowdfunding DAO running on http://localhost:${PORT}`);
    console.log(`📊 API available at http://localhost:${PORT}/api`);
});