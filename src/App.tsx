/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import VaultForm from './components/VaultForm';
import VaultView from './components/VaultView';

export default function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<VaultForm />} />
          <Route path="/v/:id" element={<VaultView />} />
        </Routes>
      </Layout>
    </Router>
  );
}
