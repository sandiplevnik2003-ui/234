import React from 'react';
import Navbar from '@/components/Navbar';
import CartDrawer from '@/components/CartDrawer';
import { Mail, Phone, MapPin, ShieldCheck } from 'lucide-react';

export default function StoreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      {/* GLAVNI MENI */}
      <Navbar />

      {/* VSEBINA STRANI */}
      <main style={{ flex: '1' }}>
        {children}
      </main>

      {/* STRANSKI PREDAL ZA KOŠARICO */}
      <CartDrawer />

      {/* NOGA STRANI (FOOTER) */}
      <footer style={{ 
        backgroundColor: '#1E293B', 
        color: '#F8FAFC', 
        padding: '3rem 0', 
        marginTop: '4rem', 
        borderTop: '1px solid #334155' 
      }}>
        <div className="container grid grid-4 gap-8">
          <div>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem', fontFamily: 'var(--font-heading)' }}>
              Volt<span style={{ color: 'var(--primary)' }}>Trgovina</span>
            </h3>
            <p style={{ color: '#94A3B8', fontSize: '0.875rem' }}>
              Vaš zanesljiv partner za profesionalno in domače elektro orodje ter vrhunski elektromaterial.
            </p>
          </div>
          
          <div>
            <h4 style={{ fontSize: '1rem', marginBottom: '1rem', color: 'white' }}>Podpora strankam</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.875rem', color: '#94A3B8' }}>
              <li><a href="#" style={{ color: '#94A3B8' }}>Dostava in vračila</a></li>
              <li><a href="#" style={{ color: '#94A3B8' }}>Pogosta vprašanja (FAQ)</a></li>
              <li><a href="#" style={{ color: '#94A3B8' }}>Garancijski pogoji</a></li>
              <li><a href="#" style={{ color: '#94A3B8' }}>Pišite nam</a></li>
            </ul>
          </div>
          
          <div>
            <h4 style={{ fontSize: '1rem', marginBottom: '1rem', color: 'white' }}>Kontaktni podatki</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.875rem', color: '#94A3B8' }}>
              <li className="flex align-center gap-2">
                <MapPin size={16} style={{ color: 'var(--primary)' }} />
                <span>Industrijska cesta 12, 1000 Ljubljana</span>
              </li>
              <li className="flex align-center gap-2">
                <Phone size={16} style={{ color: 'var(--primary)' }} />
                <span>+386 1 123 45 67</span>
              </li>
              <li className="flex align-center gap-2">
                <Mail size={16} style={{ color: 'var(--primary)' }} />
                <span>info@volt-trgovina.si</span>
              </li>
            </ul>
          </div>

          <div>
            <h4 style={{ fontSize: '1rem', marginBottom: '1rem', color: 'white' }}>Varnost nakupa</h4>
            <div className="flex align-center gap-2" style={{ color: '#94A3B8', fontSize: '0.875rem' }}>
              <ShieldCheck size={36} style={{ color: 'var(--primary)' }} />
              <span>100% varno plačilo s šifriranjem podatkov (SSL) preko sistema Stripe.</span>
            </div>
          </div>
        </div>
        
        <div className="container" style={{ 
          marginTop: '2rem', 
          paddingTop: '1.5rem', 
          borderTop: '1px solid #334155', 
          textAlign: 'center',
          fontSize: '0.75rem',
          color: '#64748B'
        }}>
          &copy; {new Date().getFullYear()} VoltTrgovina. Vse pravice pridržane.
        </div>
      </footer>
    </div>
  );
}
