let courses = [];

window.onload = function() {
    const storedData = localStorage.getItem('myAttendanceData');
    if (storedData) {
        courses = JSON.parse(storedData);
        renderDashboard();
    }
};

function saveData() {
    localStorage.setItem('myAttendanceData', JSON.stringify(courses));
    renderDashboard();
}

function addCourse() {
    const nameInput = document.getElementById('courseName');
    const maxInput = document.getElementById('maxBunks');

    if (nameInput.value === '' || maxInput.value === '') {
        alert("Please fill in both fields");
        return;
    }

    const newCourse = {
        id: Date.now(),
        name: nameInput.value,
        maxBunks: parseInt(maxInput.value),
        logs: []
    };

    courses.push(newCourse);
    saveData();
    nameInput.value = '';
    maxInput.value = '';
}

function markAbsent(id) {
    const period = prompt("Which period did you miss?");
    if (!period) return;

    const courseIndex = courses.findIndex(c => c.id === id);
    if (courseIndex !== -1) {
        const now = new Date();
        const dateStr = now.toLocaleDateString('en-US', { 
            weekday: 'long', 
            month: 'short', 
            day: 'numeric' 
        });
        
        courses[courseIndex].logs.push({
            date: dateStr,
            period: period
        });
        saveData();
    }
}

function deleteCourse(id) {
    if(confirm("Delete this ENTIRE course?")) {
        courses = courses.filter(c => c.id !== id);
        saveData();
    }
}

// --- NEW FUNCTION: Delete single log entry ---
function deleteLog(courseId, logIndex) {
    const course = courses.find(c => c.id === courseId);
    if (course) {
        if(confirm("Remove this entry?")) {
            // Remove 1 item at the specific index
            course.logs.splice(logIndex, 1);
            saveData();
        }
    }
}

function renderDashboard() {
    const dashboard = document.getElementById('dashboard');
    dashboard.innerHTML = ''; 

    courses.forEach(course => {
        const totalAbsent = course.logs.length;
        const remaining = course.maxBunks - totalAbsent;
        
        let percentageLeft = 0;
        if(course.maxBunks > 0) {
            percentageLeft = Math.round((remaining / course.maxBunks) * 100);
        }

        let barWidth = 100 - percentageLeft;
        if (barWidth > 100) barWidth = 100;
        if (barWidth < 0) barWidth = 0;

        let color = '#00b894'; 
        if (percentageLeft < 50) color = '#fdcb6e'; 
        if (percentageLeft < 10) color = '#d63031'; 

        // --- UPDATED LOG GENERATION ---
        // 1. We map first to capture the correct 'index'
        // 2. We create the HTML structure with the delete button
        const logElements = course.logs.map((log, index) => {
            return `
            <div class="log-item">
                <div class="log-info">
                    <span style="font-weight:500;">${log.date}</span> 
                    <span style="font-size:0.85em; color:#777;">${log.period}</span>
                </div>
                <button class="btn-log-delete" onclick="deleteLog(${course.id}, ${index})" title="Remove Entry">×</button>
            </div>`;
        });

        // 3. We reverse the list of HTML strings so newest is top, then join them
        let logsHtml = logElements.reverse().join('');

        if (logsHtml === '') logsHtml = '<div style="text-align:center; color:#ccc; padding:5px;">No logs yet</div>';

        const card = document.createElement('div');
        card.className = 'card';
        
        card.innerHTML = `
            <h3>${course.name} <span style="font-size:0.8em; color:${color}">${totalAbsent}/${course.maxBunks}</span></h3>
            
            <div class="progress-container">
                <div class="progress-bar" style="width: ${barWidth}%; background-color: ${color};"></div>
            </div>

            <div class="stats">
                You have <strong>${remaining}</strong> bunks remaining.<br>
                <small>(You have <strong>${percentageLeft}%</strong> safe zone left)</small>
            </div>

            <div class="actions">
                <button class="btn-absent" onclick="markAbsent(${course.id})">Mark Absent</button>
                <button class="btn-delete" onclick="deleteCourse(${course.id})">🗑️</button>
            </div>

            <div class="logs">
                <strong>History:</strong>
                ${logsHtml}
            </div>
        `;

        dashboard.appendChild(card);
    });
}