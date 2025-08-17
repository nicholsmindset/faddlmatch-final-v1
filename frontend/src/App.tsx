import React from 'react';
import { BrowserRouter as Router } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from './store';
import AppRouter from './components/AppRouter';
import IslamicLayout from './components/layout/IslamicLayout';

function App() {
  return (
    <Provider store={store}>
      <Router>
        <div className="min-h-screen bg-islamic-pearl">
          <IslamicLayout>
            <AppRouter />
          </IslamicLayout>
        </div>
      </Router>
    </Provider>
  );
}

export default App;
