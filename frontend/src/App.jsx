import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [campaigns, setCampaigns] = useState([]);
  const [members, setMembers] = useState([]);
  const [newCampaign, setNewCampaign] = useState({
    title: '',
    description: '',
    goalAmount: '',
    creator: ''
  });
  const [currentMember, setCurrentMember] = useState({
    walletAddress: '',
    name: ''
  });

  useEffect(() => {
    loadCampaigns();
    loadMembers();
  }, []);

  const loadCampaigns = async () => {
    try {
      const response = await axios.get('/api/campaigns');
      setCampaigns(response.data);
    } catch (error) {
      console.error('Error loading campaigns:', error);
    }
  };

  const loadMembers = async () => {
    try {
      const response = await axios.get('/api/members');
      setMembers(response.data);
    } catch (error) {
      console.error('Error loading members:', error);
    }
  };

  const createCampaign = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/campaigns', newCampaign);
      setNewCampaign({ title: '', description: '', goalAmount: '', creator: '' });
      loadCampaigns();
      alert('Campaign created successfully!');
    } catch (error) {
      alert('Error creating campaign: ' + error.response.data.error);
    }
  };

  const joinDAO = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/members', currentMember);
      setCurrentMember({ walletAddress: '', name: '' });
      loadMembers();
      alert('Joined DAO successfully!');
    } catch (error) {
      alert('Error joining DAO: ' + error.response.data.error);
    }
  };

  const donateToCampaign = async (campaignId, amount) => {
    const donorAddress = prompt('Enter your wallet address:');
    if (!donorAddress) return;

    try {
      await axios.post(`/api/campaigns/${campaignId}/donate`, {
        donorAddress,
        amount: parseFloat(amount)
      });
      loadCampaigns();
      alert('Donation successful!');
    } catch (error) {
      alert('Error donating: ' + error.response.data.error);
    }
  };

  const voteOnCampaign = async (campaignId, support) => {
    const voterAddress = prompt('Enter your wallet address:');
    if (!voterAddress) return;

    try {
      await axios.post(`/api/campaigns/${campaignId}/vote`, {
        voterAddress,
        support
      });
      loadCampaigns();
      alert('Vote recorded successfully!');
    } catch (error) {
      alert('Error voting: ' + error.response.data.error);
    }
  };

  return (
    <div className="App">
      <header className="app-header">
        <h1>🌐 Crowdfunding DAO</h1>
        <p>Decentralized funding for community projects</p>
      </header>

      <div className="container">
        {/* Join DAO Section */}
        <section className="section">
          <h2>Join the DAO</h2>
          <form onSubmit={joinDAO} className="form">
            <input
              type="text"
              placeholder="Your Name"
              value={currentMember.name}
              onChange={(e) => setCurrentMember({...currentMember, name: e.target.value})}
              required
            />
            <input
              type="text"
              placeholder="Wallet Address"
              value={currentMember.walletAddress}
              onChange={(e) => setCurrentMember({...currentMember, walletAddress: e.target.value})}
              required
            />
            <button type="submit">Join DAO</button>
          </form>
        </section>

        {/* Create Campaign Section */}
        <section className="section">
          <h2>Create Funding Campaign</h2>
          <form onSubmit={createCampaign} className="form">
            <input
              type="text"
              placeholder="Campaign Title"
              value={newCampaign.title}
              onChange={(e) => setNewCampaign({...newCampaign, title: e.target.value})}
              required
            />
            <textarea
              placeholder="Campaign Description"
              value={newCampaign.description}
              onChange={(e) => setNewCampaign({...newCampaign, description: e.target.value})}
              required
            />
            <input
              type="number"
              placeholder="Goal Amount (ETH)"
              value={newCampaign.goalAmount}
              onChange={(e) => setNewCampaign({...newCampaign, goalAmount: e.target.value})}
              required
            />
            <input
              type="text"
              placeholder="Your Wallet Address"
              value={newCampaign.creator}
              onChange={(e) => setNewCampaign({...newCampaign, creator: e.target.value})}
              required
            />
            <button type="submit">Create Campaign</button>
          </form>
        </section>

        {/* Campaigns List */}
        <section className="section">
          <h2>Active Campaigns</h2>
          <div className="campaigns-grid">
            {campaigns.map(campaign => (
              <div key={campaign.id} className="campaign-card">
                <h3>{campaign.title}</h3>
                <p>{campaign.description}</p>
                <div className="campaign-stats">
                  <div className="progress-bar">
                    <div 
                      className="progress-fill"
                      style={{
                        width: `${Math.min((campaign.currentAmount / campaign.goalAmount) * 100, 100)}%`
                      }}
                    ></div>
                  </div>
                  <p>Raised: {campaign.currentAmount} / {campaign.goalAmount} ETH</p>
                  <p>Status: <span className={`status-${campaign.status}`}>{campaign.status}</span></p>
                  <p>Votes: {campaign.votingResults?.yesVotes || 0} 👍 / {campaign.votingResults?.noVotes || 0} 👎</p>
                </div>
                <div className="campaign-actions">
                  <button 
                    onClick={() => donateToCampaign(campaign.id, 1)}
                    disabled={campaign.status !== 'active'}
                  >
                    Donate 1 ETH
                  </button>
                  <button 
                    onClick={() => voteOnCampaign(campaign.id, true)}
                    disabled={campaign.status !== 'active'}
                  >
                    Vote 👍
                  </button>
                  <button 
                    onClick={() => voteOnCampaign(campaign.id, false)}
                    disabled={campaign.status !== 'active'}
                  >
                    Vote 👎
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Members List */}
        <section className="section">
          <h2>DAO Members ({members.length})</h2>
          <div className="members-list">
            {members.map(member => (
              <div key={member.walletAddress} className="member-card">
                <p><strong>{member.name}</strong></p>
                <p className="wallet-address">{member.walletAddress}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

export default App;