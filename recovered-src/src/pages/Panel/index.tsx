import React from 'react';
// import '../../styles/globals.css';
import { createRoot } from 'react-dom/client';
import Panel from './Panel';
var container = document.getElementById('app-container');
var root = createRoot(container); // createRoot(container!) if you use TypeScript
root.render(React.createElement(Panel, null));
