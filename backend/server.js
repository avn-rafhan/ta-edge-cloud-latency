const express = require('express');
const cors = require('cors');
const { exec } = require('child_process');
const app = express();

app.use(cors());
app.use(express.json());

// Helper untuk menjalankan perintah terminal
const runCmd = (cmd) => {
    return new Promise((resolve, reject) => {
        exec(cmd, (error, stdout, stderr) => {
            if (error) resolve(stderr);
            else resolve(stdout);
        });
    });
};

app.post('/api/simulate', async (req, res) => {
    // Ambil parameter input dari web frontend
    const { target, hops, requests, dataSize } = req.body;
    
    // Asumsi pemetaan: 1 Hop = tambahan delay 15ms
    const delayMs = hops * 15; 
    const targetIp = target === 'edge' ? 'node-edge' : 'node-cloud';

    try {
        // 1. Reset aturan jaringan tc sebelumnya di kontainer client agar bersih
        await runCmd(`docker exec node-client tc qdisc del dev eth0 root 2>/dev/null`);

        // 2. Terapkan delay tiruan baru berdasarkan jumlah hop menggunakan tc netem
        await runCmd(`docker exec node-client tc qdisc add dev eth0 root handle 1: prio`);
        await runCmd(`docker exec node-client tc qdisc add dev eth0 parent 1:3 handle 30: netem delay ${delayMs}ms`);
        
        // 3. Mulai simulasi beban kerja (mengukur waktu latensi pulang-pergi / RTT)
        // Kita simulasikan pengiriman paket data tiruan menggunakan ping dengan ukuran spesifik
        const startTest = Date.now();
        
        // -c: jumlah request, -s: ukuran data (bytes)
        const cmdResult = await runCmd(`docker exec node-client ping -c ${requests} -s ${dataSize} ${targetIp}`);
        
        const endTest = Date.now();
        const totalDuration = endTest - startTest;

        // Parsing hasil rata-rata latensi dari output teks ping asli
        // Format output ping biasanya mengandung teks: rtt min/avg/max/mdev = 12.1/15.4/19.2 ms
        const match = cmdResult.match(/rtt min\/avg\/max\/mdev = ([\d.]+)\/([\d.]+)\/([\d.]+)/);
        const avgLatency = match ? parseFloat(match[2]) : (totalDuration / requests);

        res.json({
            status: 'success',
            target,
            appliedDelay: `${delayMs}ms`,
            averageLatency: avgLatency.toFixed(2),
            totalExecutionTime: `${totalDuration}ms`,
            rawOutput: cmdResult
        });

    } catch (err) {
        res.status(500).json({ status: 'error', message: err.message });
    }
});

app.listen(5000, () => console.log('Backend simulator berjalan di port 5000'));
