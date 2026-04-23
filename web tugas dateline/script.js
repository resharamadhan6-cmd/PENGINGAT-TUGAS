let allTasks = [];
let currentPage = 'home'; // Track halaman aktif

// Fungsi untuk menampilkan halaman tertentu
function showPage(page) {
    // Sembunyikan semua halaman
    document.querySelectorAll('.page-content').forEach(el => el.classList.add('hidden'));
    // Tampilkan halaman yang dipilih
    document.getElementById(`page-${page}`).classList.remove('hidden');
    currentPage = page;
    
    // Reset dan update navbar styling berdasarkan halaman aktif
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.style.color = '#666';
        link.style.background = 'none';
    });
    
    // Set warna link yang aktif
    const activeLink = Array.from(document.querySelectorAll('.nav-links a')).find(link => {
        return (page === 'home' && link.textContent === 'Home') ||
               (page === 'completed' && link.textContent === 'Tugas Selesai') ||
               (page === 'dateline' && link.textContent === 'Dateline');
    });
    
    if (activeLink) {
        activeLink.style.color = '#A2D2FF';
        activeLink.style.background = 'rgba(255, 255, 255, 0.8)';
        activeLink.style.borderRadius = '20px';
    }
}

// 1. Fungsi untuk menambah tugas baru
function createNewTask() {
    const taskInput = document.getElementById('taskInput');
    const descInput = document.getElementById('descInput');
    const dateInput = document.getElementById('dateInput');

    const name = taskInput.value;
    const desc = descInput.value;
    const date = dateInput.value;

    if (name === "" || date === "") {
        alert("Isi nama tugas dan tanggalnya dulu ya!");
        return;
    }

    const taskId = "task-" + Date.now();
    
    const taskObj = {
        id: taskId,
        name: name,
        description: desc,
        deadline: date,
        isCompleted: false, // Status awal tugas belum selesai
        completedDate: null // Tanggal tugas selesai
    };

    allTasks.push(taskObj);
    saveToStorage();
    renderTasks();
    
    // Reset input
    taskInput.value = '';
    descInput.value = '';
    dateInput.value = '';
}

// 2. Fungsi Render (Menampilkan daftar tugas aktif & selesai)
function renderTasks() {
    const completedList = document.getElementById('completedList');
    const datelineList = document.getElementById('datelineList');

    if (completedList) completedList.innerHTML = "";
    if (datelineList) datelineList.innerHTML = "";

    allTasks.forEach(task => {
        const cardHtml = `
            <div class="task-card ${task.isCompleted ? 'completed' : ''}">
                <h3 style="margin-top:0; color:#333; margin-bottom:5px;">${task.name}</h3>
                <p style="font-size: 14px; color: #555; margin-bottom: 10px; line-height: 1.4;">${task.description || 'Tidak ada detail.'}</p>
                
                <hr style="border: 0; border-top: 1px solid #eee; margin-bottom: 10px;">
                
                <p style="font-size: 11px; color: #999; margin-bottom: 5px;">Deadline: ${new Date(task.deadline).toLocaleString('id-ID')}</p>
                
                ${task.isCompleted && task.completedDate
                    ? `<p style="font-size: 11px; color: #28a745; margin-bottom: 5px; font-weight: bold;">✅ Selesai: ${new Date(task.completedDate).toLocaleString('id-ID')}</p>`
                    : `<div class="countdown" id="timer-${task.id}">Menghitung...</div>`
                }
                
                <div style="margin-top:15px; display:flex; gap:10px;">
                    <button onclick="toggleComplete('${task.id}')" style="border:none; background:#A2D2FF; color:white; padding:8px 12px; border-radius:8px; cursor:pointer; font-size:12px; font-weight:bold;">
                        ${task.isCompleted ? 'Batal' : 'Selesai'}
                    </button>
                    <button onclick="deleteTask('${task.id}')" style="border:none; background:none; color:#ff6b6b; cursor:pointer; font-size:12px;">Hapus</button>
                </div>
            </div>
        `;

        // Masukkan ke list yang sesuai
        if (task.isCompleted) {
            if (completedList) completedList.innerHTML += cardHtml;
        } else {
            if (datelineList) datelineList.innerHTML += cardHtml;
            startCountdown(task.deadline, `timer-${task.id}`);
        }
    });
}

// 3. Fungsi Hitung Mundur
function startCountdown(deadline, elementId) {
    const timer = setInterval(() => {
        const now = new Date().getTime();
        const distance = new Date(deadline).getTime() - now;

        const element = document.getElementById(elementId);
        if (!element) {
            clearInterval(timer);
            return;
        }

        if (distance < 0) {
            clearInterval(timer);
            element.innerHTML = "Waktu Habis! 🔥";
            return;
        }

        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        element.innerHTML = `${days}h ${hours}j ${minutes}m ${seconds}s lagi`;
    }, 1000);
}

// 4. Fungsi Toggle Selesai (Pindah ke mode Clear)
function toggleComplete(id) {
    const taskIndex = allTasks.findIndex(t => t.id === id);
    if (taskIndex > -1) {
        allTasks[taskIndex].isCompleted = !allTasks[taskIndex].isCompleted;
        
        // Jika ditandai selesai, simpan tanggal selesainya
        if (allTasks[taskIndex].isCompleted) {
            allTasks[taskIndex].completedDate = new Date().toISOString();
        } else {
            // Jika dibatalkan, hapus tanggal selesai
            allTasks[taskIndex].completedDate = null;
        }
        
        saveToStorage();
        renderTasks();
    }
}

// 5. Fungsi Hapus Satu Tugas
function deleteTask(id) {
    allTasks = allTasks.filter(t => t.id !== id);
    saveToStorage();
    renderTasks();
}

// 6. Fungsi Hapus Semua yang Sudah Selesai (Clear All)
function clearAllCompleted() {
    const hasCompleted = allTasks.some(t => t.isCompleted);
    if (!hasCompleted) return alert("Belum ada tugas yang selesai, bro!");
    
    if (confirm("Hapus semua tugas yang sudah selesai?")) {
        allTasks = allTasks.filter(t => !t.isCompleted);
        saveToStorage();
        renderTasks();
    }
}

// Helper: Simpan ke LocalStorage
function saveToStorage() {
    localStorage.setItem("tasks", JSON.stringify(allTasks));
}

// 7. Load data pas web dibuka
window.onload = function() {
    const saved = localStorage.getItem("tasks");
    if (saved) {
        allTasks = JSON.parse(saved);
    }
    renderTasks();
    showPage('home'); // Set halaman pertama kali
};