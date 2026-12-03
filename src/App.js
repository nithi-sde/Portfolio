import React from 'react';
import './App.css';
import Navbar from './components/Navbar/Navbar';
import Hero from './components/Body/Body';
import Experience from './components/Experience/Experience';
import Projects from './components/Projects/Projects';
import Contact from './components/Contact/Contact';
import Skills from './components/Skills/Skills';
import ScrollToTopButton from './components/ScrollToTopButton/ScrollToTopButton';
import Hobbies from './components/Hobbies/Hobbies';
import ScrollProgress from './components/Motion/ScrollProgress';
import { MotionConfig } from 'framer-motion';
import Reveal from './components/Motion/Reveal';
import Scene from './components/Scene/Scene';
import Trail from './components/Trail/Trail';
import './theme.css';

const App = () => {
  return (
    <MotionConfig reducedMotion="user">
      <Scene />
      <ScrollProgress />
      <Navbar />
      <Trail />
      <div className="app-content">
        <Hero />
        <Experience />
        <Skills />
        <Projects />
        <Hobbies />
        <Reveal><Contact /></Reveal>
      </div>
      <div className="meadow-spacer" />
      <ScrollToTopButton />
    </MotionConfig>
  );
}

export default App;
