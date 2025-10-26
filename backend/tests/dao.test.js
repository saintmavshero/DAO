const CrowdfundingDAO = require('../models/DAO');
const request = require('supertest');
const express = require('express');
const campaignsRouter = require('../routes/campaigns');

const app = express();
app.use(express.json());
app.use('/api/campaigns', campaignsRouter);

describe('CrowdfundingDAO', () => {
    let dao;

    beforeEach(() => {
        dao = new CrowdfundingDAO();
    });

    test('should create a new campaign', () => {
        const campaign = dao.createCampaign(
            'Test Campaign',
            'Test Description',
            1000,
            '0x123'
        );

        expect(campaign.title).toBe('Test Campaign');
        expect(campaign.goalAmount).toBe(1000);
        expect(campaign.status).toBe('active');
    });

    test('should add a new member', () => {
        const member = dao.addMember('0x123', 'Alice');
        
        expect(member.walletAddress).toBe('0x123');
        expect(member.name).toBe('Alice');
        expect(dao.members).toHaveLength(1);
    });

    test('should donate to campaign', () => {
        dao.createCampaign('Test', 'Desc', 1000, '0x123');
        dao.addMember('0x456', 'Bob');
        
        const campaign = dao.donateToCampaign(1, '0x456', 500);
        
        expect(campaign.currentAmount).toBe(500);
        expect(campaign.donors).toHaveLength(1);
    });

    test('should vote on campaign', () => {
        dao.createCampaign('Test', 'Desc', 1000, '0x123');
        dao.addMember('0x456', 'Bob');
        
        const vote = dao.voteOnCampaign(1, '0x456', true);
        
        expect(vote.support).toBe(true);
        expect(dao.votes).toHaveLength(1);
    });
});

describe('Campaigns API', () => {
    test('GET /api/campaigns should return all campaigns', async () => {
        const response = await request(app).get('/api/campaigns');
        expect(response.status).toBe(200);
        expect(Array.isArray(response.body)).toBe(true);
    });

    test('POST /api/campaigns should create a new campaign', async () => {
        const newCampaign = {
            title: 'API Test Campaign',
            description: 'Test from API',
            goalAmount: 500,
            creator: '0x123'
        };

        const response = await request(app)
            .post('/api/campaigns')
            .send(newCampaign);

        expect(response.status).toBe(201);
        expect(response.body.title).toBe('API Test Campaign');
    });
});