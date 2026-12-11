import { Link } from 'react-router';
import { Button } from '@/components/ui/Button';

const steps = [
  { icon: '📝', title: 'Owners list', desc: 'Property owners register and submit a house or apartment in Nashik with its details and price in ₹.' },
  { icon: '✅', title: 'We review', desc: 'Each listing is reviewed by our team before it appears on the website. Pending and rejected listings are never shown publicly.' },
  { icon: '📩', title: 'Buyers respond', desc: 'Registered buyers open a property and submit a buying requirement with their budget and timeline.' },
  { icon: '🤝', title: 'Owners decide', desc: 'The owner accepts or rejects each requirement. If accepted, both sides confirm the deal.' },
  { icon: '🔎', title: 'Sale is verified', desc: 'A property is marked Sold only after the transaction has been verified and recorded by the platform admin.' },
];

const values = [
  { icon: '📍', title: 'Local focus', desc: 'We list only houses and apartments in Nashik, Maharashtra, so every search is relevant to you.' },
  { icon: '🔍', title: 'Transparency', desc: 'Prices are shown in Indian Rupees, statuses are clear, and you can always see where your requirement stands.' },
  { icon: '🔒', title: 'Privacy', desc: 'Owner contact details are shared with a buyer only after the owner accepts that buyer\'s requirement.' },
  { icon: '🌱', title: 'Honest start', desc: 'We are a new platform. We only show real listings and real numbers, and we will grow step by step.' },
];

export default function About() {
  return (
    <div className="min-h-screen bg-slate-50">
      {/* Hero */}
      <section className="relative bg-navy overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1486325212027-8081e485255e?w=1600&h=700&fit=crop&auto=format"
            alt=""
            className="w-full h-full object-cover opacity-15"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-navy to-navy/80" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="max-w-xl">
            <span className="inline-block bg-orange/20 text-orange text-xs font-semibold px-3 py-1 rounded-full mb-4 border border-orange/30">
              About PropPortal
            </span>
            <h1 className="text-4xl lg:text-5xl font-bold text-white leading-tight font-display">
              A new way to find a <span className="text-orange">home in Nashik</span>
            </h1>
            <p className="mt-5 text-white/70 text-lg leading-relaxed">
              Welcome to our newly launched real estate platform, dedicated to helping people discover houses and apartments in Nashik. Our goal is to make property discovery and communication between buyers and owners simple, transparent, and convenient.
            </p>
          </div>
        </div>
      </section>

      {/* Mission */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="max-w-3xl">
          <span className="text-xs font-semibold text-orange uppercase tracking-widest">What we do</span>
          <h2 className="text-3xl font-bold text-navy mt-2 font-display leading-snug">Connecting Nashik buyers and property owners</h2>
          <p className="text-slate-600 mt-4 text-sm leading-relaxed">
            PropPortal has just started. We focus on one city and two kinds of property, houses and apartments, so that we can do them well. Owners list their property, buyers tell owners what they are looking for, and the platform keeps each step clear and recorded.
          </p>
          <div className="mt-6 flex gap-3 flex-wrap">
            <Link to="/properties"><Button variant="primary">Browse Properties</Button></Link>
            <Link to="/register"><Button variant="outline">Create an Account</Button></Link>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-white border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center mb-12">
            <span className="text-xs font-semibold text-orange uppercase tracking-widest">How it works</span>
            <h2 className="text-2xl font-bold text-navy mt-2 font-display">From listing to a verified sale</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {steps.map((st, i) => (
              <div key={st.title} className="p-5 rounded-xl border border-slate-100 hover:border-navy/20 hover:shadow-md transition-all">
                <div className="text-3xl mb-3">{st.icon}</div>
                <h3 className="font-semibold text-navy font-display text-sm">{i + 1}. {st.title}</h3>
                <p className="text-xs text-slate-500 mt-2 leading-relaxed">{st.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <span className="text-xs font-semibold text-orange uppercase tracking-widest">What we stand for</span>
          <h2 className="text-2xl font-bold text-navy mt-2 font-display">Our principles</h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {values.map(v => (
            <div key={v.title} className="p-6 rounded-xl bg-white border border-slate-100 hover:border-navy/20 hover:shadow-md transition-all">
              <div className="text-3xl mb-3">{v.icon}</div>
              <h3 className="font-semibold text-navy font-display">{v.title}</h3>
              <p className="text-sm text-slate-500 mt-2 leading-relaxed">{v.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="bg-navy rounded-2xl p-10 text-center">
          <h2 className="text-2xl lg:text-3xl font-bold text-white font-display">Looking for a house or apartment in Nashik?</h2>
          <p className="text-white/70 mt-3 text-sm max-w-lg mx-auto">Browse the latest approved listings, or list your own property for review.</p>
          <div className="mt-6 flex gap-3 justify-center flex-wrap">
            <Link to="/properties"><Button variant="orange" size="lg">Explore Properties</Button></Link>
            <Link to="/register"><Button size="lg" className="!bg-white/10 !text-white !border-white/20 hover:!bg-white/20 border">Create Free Account</Button></Link>
          </div>
        </div>
      </section>
    </div>
  );
}
