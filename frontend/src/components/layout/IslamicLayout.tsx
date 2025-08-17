import React from 'react';

interface IslamicLayoutProps {
  children: React.ReactNode;
}

const IslamicLayout: React.FC<IslamicLayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen bg-islamic-pearl">
      {/* Prayer Time Banner (if needed) */}
      <div className="hidden" id="prayer-time-banner">
        {/* Prayer time notifications can be added here */}
      </div>
      
      {/* Main Content */}
      <main className="relative">
        {children}
      </main>
      
      {/* Islamic Footer */}
      <footer className="bg-islamic-primary text-white py-8 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="text-2xl font-bold mb-2">Faddl</div>
            <p className="text-faddl-200 mb-4">
              Building technology that serves faith, family, and community
            </p>
            <div className="quran-verse text-faddl-100 text-sm">
              "The best of you are those who are best to their families..." — Al-Tirmidhi (3895)
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default IslamicLayout;