import React from 'react';

const DashboardPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-islamic-pearl p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-islamic-primary mb-8">
          Assalamu alaikum! Welcome to your Dashboard
        </h1>
        
        <div className="grid md:grid-cols-3 gap-6">
          <div className="card-islamic p-6">
            <h3 className="text-xl font-semibold text-islamic-primary mb-4">Your Profile</h3>
            <p className="text-islamic-charcoal">Complete your profile to start connecting</p>
            <button className="btn-primary mt-4">Complete Profile</button>
          </div>
          
          <div className="card-islamic p-6">
            <h3 className="text-xl font-semibold text-islamic-primary mb-4">New Matches</h3>
            <p className="text-islamic-charcoal">Discover compatible profiles</p>
            <button className="btn-outline mt-4">View Matches</button>
          </div>
          
          <div className="card-islamic p-6">
            <h3 className="text-xl font-semibold text-islamic-primary mb-4">Messages</h3>
            <p className="text-islamic-charcoal">Continue conversations</p>
            <button className="btn-outline mt-4">View Messages</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;