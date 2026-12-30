import { lazy, Suspense, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { projects, agent } from './data/portfolioData.js';
import { agentActions, agentStore } from './lib/agentStore.js';
import { uiStore } from './lib/uiStore.js';
import { usePerformanceTier, usePointerTracking, useWebGLSupport } from './hooks/index.js';

import BootLoader from './components/BootLoader.jsx';
import CursorGlow from './components/CursorGlow.jsx';
import Navbar from './components/Navbar.jsx';
import Hero from './components/Hero.jsx';
import TechStack from './components/TechStack.jsx';
import Projects from './components/Projects.jsx';
import Timeline from './components/Timeline.jsx';
import Contact from './components/Contact.jsx';
import Footer from './components/Footer.jsx';
import AgentOverlay from './components/AgentOverlay.jsx';
import AgentDrawer from './components/AgentDrawer.jsx';
import FlowModal from './components/modals/FlowModal.jsx';
import AnimaticModal from './components/modals/AnimaticModal.jsx';
// The WebGL layer is code-split so the page content paints first on slower machines
const SceneLayer = lazy(() => import('./three/SceneLayer.jsx'));
const AgentCanvas = lazy(() => import('./three/AgentCanvas.jsx'));

export default function App() {
  usePointerTracking();
  const tier = usePerformanceTier();
  const webgl = useWebGLSupport();
  const modal = uiStore.useStore((s) => s.modal);
  const project = modal ? projects.find((p) => p.id === modal.projectId) : null;

  // Greeting sequence: the agent waves and introduces itself once the scene is up
  useEffect(() => {
    const t1 = setTimeout(() => agentActions.wave(2400), 1500);
    const t2 = setTimeout(() => {
      agentStore.set({ greeted: true });
      const narrow = window.matchMedia('(max-width: 640px)').matches;
      agentActions.say(agent.greeting, narrow ? 5000 : 8000);
    }, 2000);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  return (
    <>
      <BootLoader />
      <CursorGlow />

      {/* Fixed 3D hero backdrop: neural mesh + CV boxes + embedding particles */}
      <Suspense fallback={null}>
        <SceneLayer tier={tier} webgl={webgl} />
      </Suspense>

      <Navbar />

      <main className="relative z-10">
        <Hero tier={tier} webgl={webgl} />
        <TechStack webgl={webgl} />
        <Projects />
        <Timeline />
        <Contact />
      </main>

      <Footer />

      {/* 3D AI guide agent + its DOM bubble layer */}
      {webgl && (
        <Suspense fallback={null}>
          <AgentCanvas />
        </Suspense>
      )}
      <AgentOverlay webgl={webgl} />
      <AgentDrawer />

      {/* Project dialogs */}
      <AnimatePresence>
        {modal && project ? (
          modal.type === 'architecture' ? (
            <FlowModal key={`arch-${project.id}`} project={project} onClose={() => uiStore.set({ modal: null })} />
          ) : (
            <AnimaticModal key={`anim-${project.id}`} project={project} onClose={() => uiStore.set({ modal: null })} />
          )
        ) : null}
      </AnimatePresence>
    </>
  );
}
