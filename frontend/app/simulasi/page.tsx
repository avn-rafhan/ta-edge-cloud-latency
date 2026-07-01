'use client';

import { useState } from 'react';

type SimulationResult = {
  status: string;
  target: string;
  appliedDelay: string;
  averageLatency: number;
  totalExecutionTime: string;
  rawOutput: string;
};

export default function SimulasiPage() {
  const [hops, setHops] = useState<number>(2);
  const [requests, setRequests] = useState<number>(5);
  const [dataSize, setDataSize] = useState<number>(64);
  const [loading, setLoading] = useState<boolean>(false);
  const [results, setResults] = useState<{ edge: SimulationResult | null; cloud: SimulationResult | null }>({ edge: null, cloud: null });

  const jalankanEksperimen = async () => {
    setLoading(true);
    try {
      const resEdge = await fetch('http://localhost:5000/api/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ target: 'edge', hops: hops, requests, dataSize }),
      });
      const dataEdge = await resEdge.json();
      const parsedEdge = {
        ...dataEdge,
        averageLatency: Number(dataEdge.averageLatency),
      };

      const resCloud = await fetch('http://localhost:5000/api/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ target: 'cloud', hops: hops + 4, requests, dataSize }),
      });
      const dataCloud = await resCloud.json();
      const parsedCloud = {
        ...dataCloud,
        averageLatency: Number(dataCloud.averageLatency),
      };

      setResults({ edge: parsedEdge, cloud: parsedCloud });
    } catch (err) {
      console.error(err);
      alert('Gagal menyambungkan ke server backend simulasi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-900 text-gray-100 p-8">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-3xl font-bold mb-2 text-blue-400">Simulator Latensi: Edge vs Cloud</h1>
        <p className="text-gray-400 mb-8">Sesuaikan parameter jaringan di bawah ini untuk melihat perbedaan performa secara langsung.</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-700 h-fit">
            <h2 className="text-xl font-semibold mb-4 text-white">Parameter Jaringan</h2>

            <div className="mb-4">
              <label className="block text-sm font-medium mb-1">Jarak Dasar Jaringan (Hop): {hops}</label>
              <input
                type="range"
                min="1"
                max="10"
                value={hops}
                onChange={(e) => setHops(Number(e.target.value))}
                className="w-full accent-blue-500"
              />
              <span className="text-xs text-gray-500">*Cloud otomatis mendapat tambahan +4 hop eksternal internet.</span>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium mb-1">Jumlah Request (Beban):</label>
              <input
                type="number"
                value={requests}
                onChange={(e) => setRequests(Number(e.target.value))}
                className="w-full bg-gray-700 border border-gray-600 rounded p-2 text-white"
              />
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium mb-1">Ukuran Data per Request (Bytes):</label>
              <input
                type="number"
                value={dataSize}
                onChange={(e) => setDataSize(Number(e.target.value))}
                className="w-full bg-gray-700 border border-gray-600 rounded p-2 text-white"
              />
            </div>

            <button
              onClick={jalankanEksperimen}
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded transition disabled:opacity-50"
            >
              {loading ? 'Menjalankan Simulasi...' : 'Mulai Pengujian'}
            </button>
          </div>

          <div className="md:col-span-2 bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-700">
            <h2 className="text-xl font-semibold mb-6 text-white">Hasil Analisis Latensi Terukur</h2>

            {results.edge && results.cloud ? (
              <div className="space-y-8">
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="font-medium text-green-400">Arsitektur Edge Computing (Dekat)</span>
                    <span className="font-bold">{results.edge.averageLatency} ms</span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-6 overflow-hidden">
                    <div
                      className="bg-green-500 h-full transition-all duration-500"
                      style={{ width: `${Math.min(results.edge.averageLatency * 2, 100)}%` }}
                    ></div>
                  </div>
                  <p className="text-xs text-gray-400 mt-1">Delay Terpasang: {results.edge.appliedDelay}</p>
                </div>

                <div>
                  <div className="flex justify-between mb-2">
                    <span className="font-medium text-amber-400">Arsitektur Cloud Computing (Jauh)</span>
                    <span className="font-bold">{results.cloud.averageLatency} ms</span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-6 overflow-hidden">
                    <div
                      className="bg-amber-500 h-full transition-all duration-500"
                      style={{ width: `${Math.min(results.cloud.averageLatency * 2, 100)}%` }}
                    ></div>
                  </div>
                  <p className="text-xs text-gray-400 mt-1">Delay Terpasang: {results.cloud.appliedDelay}</p>
                </div>

                <div className="p-4 bg-gray-900/50 rounded-lg border border-gray-700 text-sm">
                  <span className="font-bold text-blue-400">Kesimpulan Eksperimen: </span>
                  Arsitektur Edge Computing menghasilkan respon yang lebih cepat sebesar {(
                    results.cloud.averageLatency - results.edge.averageLatency
                  ).toFixed(2)} ms dibandingkan Cloud Computing karena memotong jarak lompatan (hop) fisik internet serta meminimalisir waktu retensi pengolahan data masal.
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-48 text-gray-500">
                <p>Belum ada data eksperimen.</p>
                <p className="text-sm">Silakan klik tombol &quot;Mulai Pengujian&quot; untuk memicu beban kerja.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
