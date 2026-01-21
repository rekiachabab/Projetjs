async function loadDashboardStats() {
    try {
        const res = await fetch('/api/stats');
        const stats = await res.json();

        // Update Cards
        const container = document.querySelector('#section-dashboard .grid');
        container.innerHTML = `
            <!-- Books Card -->
            <div class="glass-panel p-6 rounded-3xl flex items-center justify-between group hover:bg-white/10 transition-all duration-300 cursor-default hover:scale-[1.02] border border-white/10">
                <div>
                    <p class="text-sm font-bold text-slate-400 mb-1 uppercase tracking-wider">Livres Total</p>
                    <h3 class="text-4xl font-black text-white group-hover:text-pink-400 transition-colors drop-shadow-lg">${stats.totalBooks}</h3>
                </div>
                <div class="w-16 h-16 rounded-2xl bg-gradient-to-br from-pink-500/20 to-purple-500/20 flex items-center justify-center text-2xl text-pink-400 group-hover:from-pink-500 group-hover:to-purple-600 group-hover:text-white transition-all shadow-inner group-hover:shadow-pink-500/40">
                    <i class="fas fa-book"></i>
                </div>
            </div>

            <!-- Members Card -->
            <div class="glass-panel p-6 rounded-3xl flex items-center justify-between group hover:bg-white/10 transition-all duration-300 cursor-default hover:scale-[1.02] border border-white/10">
                <div>
                    <p class="text-sm font-bold text-slate-400 mb-1 uppercase tracking-wider">Adhérents</p>
                    <h3 class="text-4xl font-black text-white group-hover:text-purple-400 transition-colors drop-shadow-lg">${stats.totalMembers}</h3>
                </div>
                <div class="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500/20 to-indigo-500/20 flex items-center justify-center text-2xl text-purple-400 group-hover:from-purple-500 group-hover:to-indigo-600 group-hover:text-white transition-all shadow-inner group-hover:shadow-purple-500/40">
                    <i class="fas fa-users"></i>
                </div>
            </div>

            <!-- Loans Card -->
            <div class="glass-panel p-6 rounded-3xl flex items-center justify-between group hover:bg-white/10 transition-all duration-300 cursor-default hover:scale-[1.02] border border-white/10">
                <div>
                    <p class="text-sm font-bold text-slate-400 mb-1 uppercase tracking-wider">Emprunts Actifs</p>
                    <h3 class="text-4xl font-black text-white group-hover:text-amber-400 transition-colors drop-shadow-lg">${stats.activeLoans}</h3>
                </div>
                <div class="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 flex items-center justify-center text-2xl text-amber-400 group-hover:from-amber-500 group-hover:to-orange-600 group-hover:text-white transition-all shadow-inner group-hover:shadow-amber-500/40">
                    <i class="fas fa-clock"></i>
                </div>
            </div>

            <!-- Alerts Card -->
            <div class="glass-panel p-6 rounded-3xl flex items-center justify-between group hover:bg-white/10 transition-all duration-300 cursor-default hover:scale-[1.02] border border-white/10">
                <div>
                    <p class="text-sm font-bold text-slate-400 mb-1 uppercase tracking-wider">Alertes Retard</p>
                    <h3 class="text-4xl font-black text-white group-hover:text-red-400 transition-colors drop-shadow-lg">2</h3>
                </div>
                <div class="w-16 h-16 rounded-2xl bg-gradient-to-br from-red-500/20 to-rose-500/20 flex items-center justify-center text-2xl text-red-400 group-hover:from-red-500 group-hover:to-rose-600 group-hover:text-white transition-all shadow-inner group-hover:shadow-red-500/40">
                    <i class="fas fa-bell"></i>
                </div>
            </div>
        `;

        // Load Charts
        loadCharts(stats);

    } catch (err) {
        console.error('Stats error', err);
    }
}

let booksChartInstance = null;
let loansChartInstance = null;

// Chart Defaults for Dark Mode
Chart.defaults.color = '#94a3b8';
Chart.defaults.borderColor = 'rgba(255, 255, 255, 0.1)';

function loadCharts(stats) {
    // 1. Books Distribution (Pie)
    const ctxBooks = document.getElementById('booksChart').getContext('2d');
    if (booksChartInstance) booksChartInstance.destroy();

    booksChartInstance = new Chart(ctxBooks, {
        type: 'doughnut',
        data: {
            labels: ['Literature', 'Fantasy', 'Classic'],
            datasets: [{
                data: [30, 50, 20],
                backgroundColor: [
                    '#EC4899', // Pink
                    '#8B5CF6', // Purple
                    '#22D3EE'  // Cyan
                ],
                borderWidth: 0,
                hoverOffset: 10
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '80%',
            plugins: {
                legend: {
                    position: 'right',
                    labels: {
                        usePointStyle: true,
                        font: { family: 'Outfit', size: 11 },
                        color: '#94a3b8'
                    }
                }
            }
        }
    });

    // 2. Loans Trend (Line)
    const ctxLoans = document.getElementById('loansChart').getContext('2d');
    // Create gradient
    const gradient = ctxLoans.createLinearGradient(0, 0, 0, 400);
    gradient.addColorStop(0, 'rgba(236, 72, 153, 0.5)'); // Pink
    gradient.addColorStop(1, 'rgba(139, 92, 246, 0.0)'); // Purple transparent

    if (loansChartInstance) loansChartInstance.destroy();

    loansChartInstance = new Chart(ctxLoans, {
        type: 'line',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [{
                label: 'New Loans',
                data: [12, 19, 3, 5, 2, 3],
                borderColor: '#EC4899',
                backgroundColor: gradient,
                borderWidth: 3,
                pointBackgroundColor: '#fff',
                pointBorderColor: '#EC4899',
                pointRadius: 4,
                pointHoverRadius: 6,
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: { display: true, color: 'rgba(255,255,255,0.05)' }
                },
                x: {
                    grid: { display: false }
                }
            }
        }
    });
}
