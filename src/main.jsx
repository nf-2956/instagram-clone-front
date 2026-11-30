import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { BrowserRouter } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import App from './App';
import { persistor, store } from './store';
import '@fontsource-variable/outfit';
import 'react-toastify/dist/ReactToastify.css';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <BrowserRouter>
          <App />
          <ToastContainer
            position="top-center"
            autoClose={2500}
            theme={window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'}
          />
        </BrowserRouter>
      </PersistGate>
    </Provider>
  </React.StrictMode>,
);
