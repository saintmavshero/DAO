class CrowdfundingDAO {
    constructor() {
        this.campaigns = [];
        this.members = [];
        this.donations = [];
        this.votes = [];
        this.campaignIdCounter = 1;
    }

    // Campaign methods
    createCampaign(title, description, goalAmount, creator) {
        const campaign = {
            id: this.campaignIdCounter++,
            title,
            description,
            goalAmount,
            currentAmount: 0,
            creator,
            status: 'active', // active, successful, failed
            startDate: new Date(),
            endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
            donors: [],
            votes: []
        };
        this.campaigns.push(campaign);
        return campaign;
    }

    // Member methods
    addMember(walletAddress, name) {
        if (!this.members.find(m => m.walletAddress === walletAddress)) {
            const member = {
                walletAddress,
                name,
                joinDate: new Date(),
                reputation: 0
            };
            this.members.push(member);
            return member;
        }
        return null;
    }

    // Donation methods
    donateToCampaign(campaignId, donorAddress, amount) {
        const campaign = this.campaigns.find(c => c.id === campaignId);
        if (!campaign || campaign.status !== 'active') {
            throw new Error('Campaign not found or not active');
        }

        campaign.currentAmount += amount;
        campaign.donors.push({
            donorAddress,
            amount,
            date: new Date()
        });

        // Update campaign status
        if (campaign.currentAmount >= campaign.goalAmount) {
            campaign.status = 'successful';
        }

        // Record donation
        this.donations.push({
            campaignId,
            donorAddress,
            amount,
            date: new Date()
        });

        return campaign;
    }

    // Voting methods
    voteOnCampaign(campaignId, voterAddress, support) {
        const campaign = this.campaigns.find(c => c.id === campaignId);
        if (!campaign) {
            throw new Error('Campaign not found');
        }

        // Check if already voted
        const existingVote = this.votes.find(v => 
            v.campaignId === campaignId && v.voterAddress === voterAddress
        );

        if (existingVote) {
            throw new Error('Already voted on this campaign');
        }

        const vote = {
            campaignId,
            voterAddress,
            support,
            date: new Date()
        };

        this.votes.push(vote);
        campaign.votes.push(vote);

        return vote;
    }

    // Get campaign voting results
    getCampaignResults(campaignId) {
        const campaignVotes = this.votes.filter(v => v.campaignId === campaignId);
        const yesVotes = campaignVotes.filter(v => v.support).length;
        const noVotes = campaignVotes.filter(v => !v.support).length;
        const totalVotes = campaignVotes.length;

        return {
            yesVotes,
            noVotes,
            totalVotes,
            approvalRate: totalVotes > 0 ? (yesVotes / totalVotes) * 100 : 0
        };
    }

    // Get all campaigns
    getAllCampaigns() {
        return this.campaigns.map(campaign => {
            const results = this.getCampaignResults(campaign.id);
            return {
                ...campaign,
                votingResults: results
            };
        });
    }

    // Get member's donations
    getMemberDonations(walletAddress) {
        return this.donations.filter(d => d.donorAddress === walletAddress);
    }
}

module.exports = CrowdfundingDAO;