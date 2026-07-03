'use client';

import { useRef, useState } from 'react';

type SimulationResult = {
  status: string;
  target: string;
  appliedDelay: string;
  averageLatency: number;
  totalExecutionTime: string;
  rawOutput: string;
};

type SessionRecord = {
  id_skenario: string;
  jumlah_hop: number;
  jumlah_request: number;
  ukuran_data_byte: number;
  latensi_edge_ms: number;
  latensi_cloud_ms: number;
};

const CSV_HEADERS = ['id_skenario', 'jumlah_hop', 'jumlah_request', 'ukuran_data_byte', 'latensi_edge_ms', 'latensi_cloud_ms'];

export default function SimulasiPage() {
  const [hops, setHops] = useState<number>(2);
  const [requests, setRequests] = useState<number>(5);
  const [dataSize, setDataSize] = useState<number>(64);
  const [loading, setLoading] = useState<boolean>(false);
  const [isSessionActive, setIsSessionActive] = useState<boolean>(false);
  const [sessionRecords, setSessionRecords] = useState<SessionRecord[]>([]);
  const [results, setResults] = useState<{ edge: SimulationResult | null; cloud: SimulationResult | null }>({ edge: null, cloud: null });
  const [scenarioCounter, setScenarioCounter] = useState<number>(1);
  const scenarioCounterRef = useRef<number>(1);

  const toggleSession = () => {
    if (isSessionActive) {
      setIsSessionActive(false);
      setLoading(false);
      return;
    }

    setIsSessionActive(true);
    setSessionRecords([]);
    setResults({ edge: null, cloud: null });
    scenarioCounterRef.current = 1;
    setScenarioCounter(1);
  };

  const exportSessionCsv = () => {
    if (!isSessionActive) {
      return;
    }

    const rows = sessionRecords.map((record) => {
      return [record.id_skenario, record.jumlah_hop, record.jumlah_request, record.ukuran_data_byte, record.latensi_edge_ms, record.latensi_cloud_ms]
        .map((value) => `${value}`)
        .join(',');
    });

    const csvContent = [CSV_HEADERS.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `latensi-sesi-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.csv`;
    link.click();
    window.URL.revokeObjectURL(url);
  };

  const jalankanEksperimen = async () => {
    if (!isSessionActive) {
      return;
    }

    setLoading(true);
    try {
      const resEdge = await fetch('http://localhost:5000/api/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ target: 'edge', hops, requests, dataSize }),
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

      const currentScenarioId = `S${scenarioCounterRef.current}`;
      const nextScenarioNumber = scenarioCounterRef.current + 1;
      scenarioCounterRef.current = nextScenarioNumber;
      setScenarioCounter(nextScenarioNumber);

      const newRecord: SessionRecord = {
        id_skenario: currentScenarioId,
        jumlah_hop: hops,
        jumlah_request: requests,
        ukuran_data_byte: dataSize,
        latensi_edge_ms: Number(parsedEdge.averageLatency),
        latensi_cloud_ms: Number(parsedCloud.averageLatency),
      };

      setSessionRecords((prev) => [...prev, newRecord]);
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
                disabled={!isSessionActive}
                className="w-full accent-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
              />
              <p className="text-xs text-gray-500 leading-tight">*Cloud otomatis mendapat tambahan +4 hop eksternal internet.</p>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium mb-1">Jumlah Request (Beban):</label>
              <input
                type="number"
                value={requests}
                onChange={(e) => setRequests(Number(e.target.value))}
                disabled={!isSessionActive}
                className="w-full bg-gray-700 border border-gray-600 rounded p-2 text-white disabled:cursor-not-allowed disabled:opacity-50"
              />
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium mb-1">Ukuran Data per Request (Bytes):</label>
              <input
                type="number"
                value={dataSize}
                onChange={(e) => setDataSize(Number(e.target.value))}
                disabled={!isSessionActive}
                className="w-full bg-gray-700 border border-gray-600 rounded p-2 text-white disabled:cursor-not-allowed disabled:opacity-50"
              />
            </div>

            <button
              onClick={jalankanEksperimen}
              disabled={loading || !isSessionActive}
              className={`w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded ${isSessionActive ? 'cursor-pointer' : 'disabled:cursor-not-allowed'} transition disabled:opacity-50`}
            >
              {loading ? 'Menjalankan Simulasi...' : 'Mulai Pengujian'}
            </button>
          </div>

          <div className="md:col-span-2 bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-700">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-6">
              <div>
                <h2 className="text-xl font-semibold text-white">Hasil Pengukuran Latensi (millisecond)</h2>
                <p className="text-sm text-gray-400">{isSessionActive ? `Sesi aktif • skenario berikutnya: S${scenarioCounter}` : 'Sesi belum aktif'}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={exportSessionCsv}
                  disabled={!isSessionActive}
                  className="inline-flex items-center cursor-pointer justify-center rounded-lg border border-gray-600 bg-gray-700 px-3 py-2 text-sm font-medium text-gray-100 transition hover:bg-gray-600 disabled:cursor-not-allowed disabled:opacity-50"
                  title="Unduh hasil uji sesi saat ini"
                  aria-label="Unduh hasil uji sesi saat ini"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v12m0 0l-4-4m4 4l4-4M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2" />
                  </svg>
                </button>
                <button
                  onClick={toggleSession}
                  className={`rounded-lg px-4 py-2 text-sm font-semibold cursor-pointer transition ${
                    isSessionActive ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700'
                  }`}
                >
                  {isSessionActive ? 'Akhiri Sesi' : 'Mulai Sesi'}
                </button>
              </div>
            </div>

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
                <p>Belum ada data eksperimen</p>
                <p className="text-sm">Silahkan klik tombol &quot;Mulai Sesi&quot; kemudian klik &quot;Mulai Pengujian&quot; untuk  menguji latensi</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
