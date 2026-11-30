// One namespace registers classic-script subsystem factories.
window.DownfallGame = (() => {
 'use strict';
 const factories = Object.create(null);
 return {
  register(name, factory) { factories[name] = factory; },
  start() {
   const runtime = {};
   const createRuntime = factories.runtime(runtime);
   const createAudio = factories.audio(runtime);
   const createRenderer = factories.renderer(runtime);
   const createSimulation = factories.simulation(runtime);
   const createUI = factories.ui(runtime);
   const startFrameLoop = factories.game(runtime);
   createRuntime();
   createAudio();
   createRenderer();
   createSimulation();
   createUI();
   startFrameLoop();
  }
 };
})();
