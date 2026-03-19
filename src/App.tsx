/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import axios from 'axios';

export default function App() {
  const [data, setData] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
const xml = `
<ENVELOPE>
    <HEADER>
      <TALLYREQUEST>Export Data</TALLYREQUEST>
    </HEADER>
    <BODY>
      <EXPORTDATA>
        <REQUESTDESC>
          <REPORTNAME>Ledger</REPORTNAME>
        </REQUESTDESC>
      </EXPORTDATA>
    </BODY>
  </ENVELOPE>
`;
    try {
      const response = await axios.post('/api/tally-data', xml, {
        headers: { 'Content-Type': 'application/xml' }
      });
      setData(response.data.data);
    } catch (error) {
      console.error('Error fetching data:', error);
      alert('Failed to fetch data. Ensure your Tally server is running and accessible.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Tally Data Explorer</h1>
      <button 
        onClick={fetchData} 
        disabled={loading}
        className="bg-blue-500 text-white px-4 py-2 rounded"
      >
        {loading ? 'Fetching...' : 'Fetch Ledger Data'}
      </button>
      {data && (
        <div className="mt-4 p-4 border rounded">
          <h2 className="font-bold">Raw Binary Data (Base64):</h2>
          <pre className="text-xs overflow-x-auto">{data}</pre>
        </div>
      )}
    </div>
  );
}
