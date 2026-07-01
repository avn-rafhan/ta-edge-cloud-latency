import Link from 'next/link';

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-900 text-gray-100 p-8">
      <div className="mx-auto max-w-5xl">
        <section className="rounded-3xl border border-gray-700 bg-gray-800 p-8 shadow-lg shadow-black/30">
          <div className="max-w-3xl">
            <h1 className="text-3xl font-bold leading-tight text-blue-400 sm:text-4xl">
              Perbandingan Latensi Arsitektur Edge-Cloud
            </h1>
            <p className="mt-6 text-base text-gray-400 sm:text-lg mb-8">
              Jelajahi bagaimana arsitektur edge computing memangkas delay dibandingkan cloud tradisional, lalu jalankan simulasi interaktif untuk memahami perbedaan performa secara real-time.
            </p>

            <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center">
              <Link
                href="/simulasi"
                className="inline-flex w-full items-center justify-center rounded-2xl bg-blue-600 px-6 py-3 text-base font-semibold text-white transition hover:bg-blue-500 sm:w-auto"
              >
                Mulai Simulasi
              </Link>
            </div>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2">
            <article className="rounded-3xl border border-gray-700 bg-gray-900/70 p-6">
              <h2 className="text-xl font-semibold text-white">Edge Computing</h2>
              <p className="mt-3 text-gray-300">
                Dekat dengan pengguna, latency rendah, dan respons lebih cepat untuk beban kerja yang sensitif terhadap delay.
              </p>
            </article>
            <article className="rounded-3xl border border-gray-700 bg-gray-900/70 p-6">
              <h2 className="text-xl font-semibold text-white">Cloud Computing</h2>
              <p className="mt-3 text-gray-300">
                Infrastruktur pusat dengan kapasitas besar, cocok untuk komputasi berat, tetapi membawa overhead jaringan tambahan.
              </p>
            </article>
          </div>
        </section>
      </div>
    </main>
  );
}
