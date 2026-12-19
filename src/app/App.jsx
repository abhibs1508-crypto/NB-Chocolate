import { ExperienceProvider } from './ExperienceProvider.jsx';
import { ExperienceCanvas } from '../experience/ExperienceCanvas.jsx';
import { Navbar } from '../components/navigation/Navbar.jsx';
import { Home } from '../sections/Home.jsx';
import { About } from '../sections/About.jsx';
import { Products } from '../sections/Products.jsx';
import { Contact } from '../sections/Contact.jsx';

/**
 * Root application shell for NB Chocolates.
 * Preserves the single persistent WebGL Canvas behind the layered HTML UI.
 */
export function App() {
  return (
    <ExperienceProvider>
      <div className="relative min-h-screen w-full bg-bg-primary text-cream">
        {/* Single persistent 3D WebGL Canvas */}
        <ExperienceCanvas />

        {/* Fixed cinematic navigation overlay */}
        <Navbar />

        {/* Continuous 4-section journey */}
        <main className="relative z-10 w-full">
          <Home />
          <About />
          <Products />
          <Contact />
        </main>
      </div>
    </ExperienceProvider>
  );
}

export default App;
