import React from 'react';
import { Link } from 'react-router-dom';
import { HeartIcon, ShieldCheckIcon, UserGroupIcon, SparklesIcon } from '@heroicons/react/24/outline';

const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-islamic-pearl to-faddl-50">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="islamic-pattern absolute inset-0 opacity-30" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            {/* Logo and Brand */}
            <div className="mb-8">
              <h1 className="text-6xl font-bold bg-gradient-to-r from-islamic-primary to-gold-600 bg-clip-text text-transparent">
                Faddl
              </h1>
              <p className="text-xl text-islamic-charcoal font-medium mt-2">
                Find Your Halal Life Partner
              </p>
            </div>

            {/* Main Headline */}
            <h2 className="text-4xl md:text-5xl font-bold text-islamic-primary mb-6 leading-tight">
              A respectful, Islamic matrimonial platform for divorced and widowed Muslims
            </h2>
            
            <p className="text-xl text-islamic-charcoal mb-8 max-w-3xl mx-auto">
              Seeking meaningful remarriage with family involvement and Islamic values at the center. 
              Find happiness again, the halal way.
            </p>

            {/* Quranic Verse */}
            <div className="quran-verse mb-12 p-6 bg-white/50 rounded-2xl max-w-4xl mx-auto">
              "And among His signs is that He created for you mates from among yourselves, 
              that you may dwell in tranquility with them, and He has put love and mercy between your hearts. 
              Verily in that are signs for those who reflect."
              <div className="text-sm font-medium mt-2 text-islamic-primary">— Quran 30:21</div>
            </div>

            {/* Call to Action */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link 
                to="/auth" 
                className="btn-primary text-lg px-8 py-4 inline-flex items-center hover-lift"
              >
                <HeartIcon className="w-5 h-5 mr-2" />
                Start Your Journey
              </Link>
              <button className="btn-outline text-lg px-8 py-4 hover-lift">
                Learn More
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h3 className="text-3xl font-bold text-islamic-primary mb-4">
              What makes Faddl different?
            </h3>
            <p className="text-xl text-islamic-charcoal">
              We understand the unique journey of those seeking new chapter of happiness in marriage
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Islamic Values */}
            <div className="card-islamic p-8 text-center hover-lift">
              <div className="w-16 h-16 bg-faddl-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <SparklesIcon className="w-8 h-8 text-islamic-primary" />
              </div>
              <h4 className="text-xl font-semibold text-islamic-primary mb-4">Islamic Values</h4>
              <p className="text-islamic-charcoal">
                Built with Islamic principles and family involvement at the core
              </p>
            </div>

            {/* Respectful Matching */}
            <div className="card-islamic p-8 text-center hover-lift">
              <div className="w-16 h-16 bg-faddl-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <UserGroupIcon className="w-8 h-8 text-islamic-primary" />
              </div>
              <h4 className="text-xl font-semibold text-islamic-primary mb-4">Respectful Matching</h4>
              <p className="text-islamic-charcoal">
                Thoughtful connections through question-based analysis
              </p>
            </div>

            {/* Secure Communication */}
            <div className="card-islamic p-8 text-center hover-lift">
              <div className="w-16 h-16 bg-faddl-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <ShieldCheckIcon className="w-8 h-8 text-islamic-primary" />
              </div>
              <h4 className="text-xl font-semibold text-islamic-primary mb-4">Secure Communication</h4>
              <p className="text-islamic-charcoal">
                Private messaging with communication guidelines
              </p>
            </div>

            {/* Privacy Protection */}
            <div className="card-islamic p-8 text-center hover-lift">
              <div className="w-16 h-16 bg-faddl-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <HeartIcon className="w-8 h-8 text-islamic-primary" />
              </div>
              <h4 className="text-xl font-semibold text-islamic-primary mb-4">Privacy First</h4>
              <p className="text-islamic-charcoal">
                Photos remain blurred until mutual interest and consent
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Values Section */}
      <div className="py-24 bg-gradient-to-r from-faddl-50 to-gold-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h3 className="text-3xl font-bold text-islamic-primary mb-12">
            Our Foundation
          </h3>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="p-6">
              <div className="text-4xl font-bold text-gold-600 mb-2">Niyyah</div>
              <div className="text-lg font-medium text-islamic-primary mb-2">Intention</div>
              <p className="text-islamic-charcoal">Pure intentions guided by faith</p>
            </div>
            
            <div className="p-6">
              <div className="text-4xl font-bold text-gold-600 mb-2">Sabr</div>
              <div className="text-lg font-medium text-islamic-primary mb-2">Patience</div>
              <p className="text-islamic-charcoal">Thoughtful consideration in all choices</p>
            </div>
            
            <div className="p-6">
              <div className="text-4xl font-bold text-gold-600 mb-2">Tawakkul</div>
              <div className="text-lg font-medium text-islamic-primary mb-2">Trust</div>
              <p className="text-islamic-charcoal">Relying on Allah while taking action</p>
            </div>
          </div>
        </div>
      </div>

      {/* Testimonials Section */}
      <div className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h3 className="text-3xl font-bold text-islamic-primary mb-4">
              Stories of hope and new beginnings
            </h3>
            <p className="text-xl text-islamic-charcoal">
              Real people, real connections, real opportunities
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="card-islamic p-8">
              <p className="text-islamic-charcoal mb-6 italic">
                "I never thought I'd feel understood again. Faddl made me feel seen — not just as a divorced Muslimah, 
                but as someone worthy of love."
              </p>
              <div className="text-islamic-primary font-medium">— Amina, 38, Singapore</div>
            </div>

            <div className="card-islamic p-8">
              <p className="text-islamic-charcoal mb-6 italic">
                "After my divorce, I stayed away from apps — too superficial. Faddl felt different. 
                It respected where I came from, and helped me meet someone with similar values."
              </p>
              <div className="text-islamic-primary font-medium">— Farhan, 45, Bedok</div>
            </div>

            <div className="card-islamic p-8">
              <p className="text-islamic-charcoal mb-6 italic">
                "As a widow, I didn't think I'd even consider remarriage. But here, I didn't feel rushed or judged — 
                just supported. Alhamdulillah, I found someone who truly understands."
              </p>
              <div className="text-islamic-primary font-medium">— Salmah, 52, Woodlands</div>
            </div>
          </div>
        </div>
      </div>

      {/* Final CTA */}
      <div className="py-24 bg-islamic-gradient text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h3 className="text-3xl font-bold mb-6">
            A fresh start doesn't mean forgetting the past — it means moving forward with faith
          </h3>
          <p className="text-xl mb-8 opacity-90">
            Join Faddl and find someone who gets it, right here at home.
          </p>
          <Link 
            to="/auth" 
            className="btn-secondary text-lg px-8 py-4 inline-flex items-center hover-lift"
          >
            <HeartIcon className="w-5 h-5 mr-2" />
            Begin Your Journey Today
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;