import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './styles/base.css';
import './styles/components.css';
import './styles/pages.css';

// 部署在子路径（GitHub Pages）时，BASE_URL 是 '/my-english-space/'；
// 部署在根域（本地 / Vercel）时是 '/'。React Router 的 basename 不接受结尾斜杠。
const basename = import.meta.env.BASE_URL.replace(/\/$/, '') || '/';

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <BrowserRouter basename={basename}>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
);
