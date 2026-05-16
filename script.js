class DailyFlow {
    constructor() {
        // 🔥 DEFAULT TASKS WITH PERFORMANCE DATA
        this.defaultTasks = [
            { id: 1, text: 'Complete morning workout 🏋️', completed: true, priority: 'high', date: 'today' },
            { id: 2, text: 'Review project roadmap 📋', completed: true, priority: 'medium', date: 'today' },
            { id: 3, text: 'Client call preparation 📞', completed: false, priority: 'high', date: 'today' },
            { id: 4, text: 'Code review session 💻', completed: true, priority: 'medium', date: 'today' },
            { id: 5, text: 'Write blog post ✍️', completed: false, priority: 'low', date: 'today' }
        ];

        this.tasks = JSON.parse(localStorage.getItem('dailyflow-tasks')) || this.defaultTasks;
        this.performanceData = JSON.parse(localStorage.getItem('dailyflow-performance')) || this.generatePerformanceData();
        this.streak = parseInt(localStorage.getItem('dailyflow-streak')) || 3;
        this.achievements = JSON.parse(localStorage.getItem('dailyflow-achievements')) || [];
        
        this.charts = {};
        this.init();
    }

    init() {
        this.bindEvents();
        this.updateDate();
        this.renderTasks();
        this.updateStats();
        this.initCharts();
        this.renderAchievements();
        this.applyTheme();
    }

    bindEvents() {
        document.getElementById('addTaskBtn').onclick = () => this.addTask();
        document.getElementById('taskInput').onkeypress = (e) => e.key === 'Enter' && this.addTask();
        document.getElementById('themeToggle').onclick = () => this.toggleTheme();
        
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.onclick = () => this.setFilter(btn.dataset.filter);
        });
    }

    addTask() {
        const input = document.getElementById('taskInput');
        const text = input.value.trim();
        if (!text) return;

        const task = {
            id: Date.now(),
            text,
            completed: false,
            priority: document.getElementById('taskPriority').value,
            date: 'today'
        };

        this.tasks.unshift(task);
        input.value = '';
        this.saveData();
        this.renderTasks();
        this.updateStats();
    }

    toggleTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            this.updateStreak(task.completed);
            this.saveData();
            this.renderTasks();
            this.updateStats();
            this.updateCharts();
        }
    }

    updateStreak(completed) {
        if (completed) {
            this.streak++;
        } else {
            this.streak = 0;
        }
        document.getElementById('streakCount').textContent = this.streak;
        localStorage.setItem('dailyflow-streak', this.streak);
    }

    renderTasks() {
        const list = document.getElementById('tasksList');
        list.innerHTML = this.tasks.map(task => `
            <div class="task-item ${task.priority} ${task.completed ? 'completed' : ''}">
                <div class="task-header">
                    <input type="checkbox" ${task.completed ? 'checked' : ''} 
                           onchange="dailyFlow.toggleTask(${task.id})">
                    <span class="task-priority-badge priority-${task.priority}">
                        ${task.priority.toUpperCase()}
                    </span>
                    <div class="task-title">${task.text}</div>
                    <div class="task-actions">
                        <button class="action-btn edit-btn"><i class="fas fa-edit"></i></button>
                        <button class="action-btn delete-btn" onclick="dailyFlow.deleteTask(${task.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
    }

    updateStats() {
        const todayTasks = this.tasks.filter(t => t.date === 'today');
        const completed = todayTasks.filter(t => t.completed).length;
        const total = todayTasks.length;
        const percentage = total ? Math.round((completed / total) * 100) : 0;

        document.getElementById('todayTasks').textContent = `${completed}/${total}`;
        document.getElementById('todayProgress').style.width = percentage + '%';

        // Weekly/Monthly performance
        document.getElementById('weeklyScore').textContent = this.performanceData.weekly + '%';
        document.getElementById('monthlyScore').textContent = this.performanceData.monthly + '%';
    }

    initCharts() {
        const ctx1 = document.getElementById('performanceChart').getContext('2d');
        this.charts.performance = new Chart(ctx1, {
            type: 'line',
            data: {
                labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                datasets: [{
                    data: [65, 75, 82, 78, 90, 85, 92],
                    borderColor: '#6366f1',
                    backgroundColor: 'rgba(99, 102, 241, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: { responsive: true, maintainAspectRatio: false }
        });

        const ctx2 = document.getElementById('streakChart').getContext('2d');
        this.charts.streak = new Chart(ctx2, {
            type: 'doughnut',
            data: {
                labels: ['Current Streak', 'Best Streak'],
                datasets: [{
                    data: [this.streak, 15],
                    backgroundColor: ['#10b981', '#6b7280']
                }]
            },
            options: { responsive: true, maintainAspectRatio: false }
        });
    }

    updateCharts() {
        this.charts.performance.update();
        this.charts.streak.data.datasets[0].data[0] = this.streak;
        this.charts.streak.update();
    }

    renderAchievements() {
        const achievements = [
            { id: 1, title: 'First Task', desc: 'Complete your first task', icon: '🎉', earned: true },
            { id: 2, title: '3 Day Streak', desc: 'Complete tasks for 3 days', icon: '🔥', earned: this.streak >= 3 },
            { id: 3, title: 'Productivity Pro', desc: 'Complete 80% of daily tasks', icon: '🏆', earned: true },
            { id: 4, title: 'Week Warrior', desc: 'Maintain 7 day streak', icon: '⚔️', earned: this.streak >= 7 },
            { id: 5, title: 'Master Planner', desc: 'Add 50 tasks', icon: '👑', earned: false },
            { id: 6, title: 'Perfect Week', desc: '100% completion for 7 days', icon: '⭐', earned: false }
        ];

        document.getElementById('achievementsGrid').innerHTML = achievements.map(a => `
            <div class="achievement-item ${a.earned ? 'earned' : ''}">
                <div class="achievement-icon">${a.icon}</div>
                <div class="achievement-title">${a.title}</div>
                <div class="achievement-desc">${a.desc}</div>
            </div>
        `).join('');
    }

    generatePerformanceData() {
        return {
            weekly: 87,
            monthly: 92,
            weeklyComparison: '+12%',
            monthlyComparison: '+8%'
        };
    }

    toggleTheme() {
        document.body.dataset.theme = document.body.dataset.theme === 'dark' ? '' : 'dark';
    }

    updateDate() {
        document.getElementById('currentDate').textContent = new Date().toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }

    saveData() {
        localStorage.setItem('dailyflow-tasks', JSON.stringify(this.tasks));
    }

    deleteTask(id) {
        if (confirm('Delete task?')) {
            this.tasks = this.tasks.filter(t => t.id !== id);
            this.saveData();
            this.renderTasks();
            this.updateStats();
        }
    }

    setFilter(filter) {
        document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
        event.target.classList.add('active');
        // Filter logic here
    }
}

// Initialize
const dailyFlow = new DailyFlow();
window.dailyFlow = dailyFlow;