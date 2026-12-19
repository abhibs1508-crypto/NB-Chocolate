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
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-gold focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:tracking-wider focus:text-bg-primary focus:uppercase"
        >
          Skip to content
        </a>

        {/* Single persistent 3D WebGL Canvas */}
        <ExperienceCanvas />

        {/* Fixed cinematic navigation overlay */}
        <Navbar />

        {/* Continuous 4-section journey */}
        <main id="main-content" className="relative z-10 w-full">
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
