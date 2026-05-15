// ==========================================
// CREATE CV - MAIN LOGIC
// ==========================================

// Apply font
function applyFont(font) {
    document.querySelectorAll('.font-option').forEach(btn => btn.classList.remove('active'));
    document.querySelector(`.font-option[data-font="${font}"]`).classList.add('active');
    document.getElementById('cvPreview').style.fontFamily = `${font}, sans-serif`;
}

// Apply font size
function applyFontSize(size) {
    document.querySelectorAll('.size-option').forEach(btn => btn.classList.remove('active'));
    document.querySelector(`.size-option[data-size="${size}"]`).classList.add('active');
    
    const sizes = { small: '12px', medium: '14px', large: '16px', xlarge: '18px' };
    document.getElementById('cvPreview').style.fontSize = sizes[size];
}

// Apply line height
function applyLineHeight(line) {
    document.querySelectorAll('.line-option').forEach(btn => btn.classList.remove('active'));
    document.querySelector(`.line-option[data-line="${line}"]`).classList.add('active');
    document.getElementById('cvPreview').style.lineHeight = line;
}

// Apply color theme
function applyColor(color) {
    document.querySelectorAll('.color-option').forEach(btn => btn.classList.remove('active'));
    const colorBtn = document.querySelector(`.color-option[data-color="${color}"]`);
    if (colorBtn) colorBtn.classList.add('active');
    
    const elements = document.querySelectorAll('.cv-section h3, .cv-header h1, .cv-header, .cv-item');
    document.querySelectorAll('.cv-section h3').forEach(el => el.style.borderBottomColor = color);
    document.querySelectorAll('.cv-header h1').forEach(el => el.style.color = color);
    document.querySelectorAll('.cv-item').forEach(el => el.style.borderLeftColor = color);
}

// Apply background color
function applyBackground(bgColor) {
    document.querySelectorAll('.bg-option').forEach(btn => btn.classList.remove('active'));
    const bgBtn = document.querySelector(`.bg-option[data-bg="${bgColor}"]`);
    if (bgBtn) bgBtn.classList.add('active');
    document.getElementById('cvPreview').style.backgroundColor = bgColor;
}

// Update personal info to preview
function updatePersonalInfo() {
    document.getElementById('previewName').textContent = document.getElementById('fullName').value || 'Chưa có tên';
    document.getElementById('previewTitle').textContent = document.getElementById('jobTitle').value || 'Vị trí ứng tuyển';
    document.getElementById('previewDob').textContent = formatDate(document.getElementById('dob').value);
    document.getElementById('previewGender').textContent = document.getElementById('gender').value;
    document.getElementById('previewPhone').textContent = document.getElementById('phone').value || 'Chưa có';
    document.getElementById('previewEmail').textContent = document.getElementById('email').value || 'Chưa có';
    document.getElementById('previewWebsite').textContent = document.getElementById('website').value || 'Chưa có';
    document.getElementById('previewAddress').textContent = document.getElementById('address').value || 'Chưa có';
}

function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return `${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`;
}

// Add education
function addEducation() {
    const container = document.getElementById('educationList');
    const newItem = document.createElement('div');
    newItem.className = 'cv-item education-item';
    newItem.innerHTML = `
        <div class="item-header">
            <span class="item-title" contenteditable="true">Tên trường</span>
            <span class="item-date" contenteditable="true">Năm bắt đầu - Năm kết thúc</span>
        </div>
        <div class="item-subtitle" contenteditable="true">Chuyên ngành</div>
        <div class="item-desc" contenteditable="true">Mô tả quá trình học tập hoặc thành tích của bạn</div>
        <button class="btn-remove" onclick="removeItem(this)"><i class="fas fa-trash"></i></button>
    `;
    container.appendChild(newItem);
}

// Add experience
function addExperience() {
    const container = document.getElementById('experienceList');
    const newItem = document.createElement('div');
    newItem.className = 'cv-item experience-item';
    newItem.innerHTML = `
        <div class="item-header">
            <span class="item-title" contenteditable="true">Tên công ty</span>
            <span class="item-date" contenteditable="true">Năm bắt đầu - Năm kết thúc</span>
        </div>
        <div class="item-subtitle" contenteditable="true">Vị trí công việc</div>
        <div class="item-desc" contenteditable="true">Mô tả kinh nghiệm làm việc của bạn</div>
        <button class="btn-remove" onclick="removeItem(this)"><i class="fas fa-trash"></i></button>
    `;
    container.appendChild(newItem);
}

// Add certificate
function addCertificate() {
    const container = document.getElementById('certificateList');
    const newItem = document.createElement('div');
    newItem.className = 'cv-item certificate-item';
    newItem.innerHTML = `
        <div class="item-header">
            <span class="item-title" contenteditable="true">Tên chứng chỉ</span>
            <span class="item-date" contenteditable="true">Năm đạt được</span>
        </div>
        <div class="item-desc" contenteditable="true">Mô tả chứng chỉ</div>
        <button class="btn-remove" onclick="removeItem(this)"><i class="fas fa-trash"></i></button>
    `;
    container.appendChild(newItem);
}

// Add skill
function addSkill() {
    const container = document.getElementById('skillsList');
    const newItem = document.createElement('div');
    newItem.className = 'skill-item';
    newItem.innerHTML = `
        <span class="skill-name" contenteditable="true">Tên kỹ năng</span>
        <div class="skill-bar">
            <div class="skill-level" style="width: 50%"></div>
        </div>
        <button class="btn-remove" onclick="removeSkillItem(this)"><i class="fas fa-trash"></i></button>
    `;
    container.appendChild(newItem);
}

// Remove generic item
function removeItem(btn) {
    btn.closest('.cv-item').remove();
}

// Remove skill item
function removeSkillItem(btn) {
    btn.closest('.skill-item').remove();
}

// Save CV to localStorage
function saveCV() {
    const user = JSON.parse(sessionStorage.getItem('currentUser'));
    if (!user) {
        showToast('Vui lòng đăng nhập để lưu CV!', 'warning');
        setTimeout(() => window.location.href = 'login.html', 1500);
        return;
    }
    
    const cvData = {
        id: Date.now(),
        user_id: user.id,
        title: `CV_${user.username}_${new Date().toISOString().slice(0, 10)}`,
        full_name: document.getElementById('fullName').value,
        job_title: document.getElementById('jobTitle').value,
        dob: document.getElementById('dob').value,
        gender: document.getElementById('gender').value,
        phone: document.getElementById('phone').value,
        email: document.getElementById('email').value,
        website: document.getElementById('website').value,
        address: document.getElementById('address').value,
        career_goal: document.getElementById('careerGoal').innerHTML,
        hobbies: document.getElementById('hobbies').innerHTML,
        font: document.querySelector('.font-option.active').dataset.font,
        font_size: document.querySelector('.size-option.active').dataset.size,
        line_height: document.querySelector('.line-option.active').dataset.line,
        color: document.querySelector('.color-option.active')?.dataset.color || '#1e3c72',
        background: document.querySelector('.bg-option.active')?.dataset.bg || 'white',
        created_at: new Date().toISOString()
    };
    
    const cvs = JSON.parse(localStorage.getItem('cvs')) || [];
    cvs.push(cvData);
    localStorage.setItem('cvs', JSON.stringify(cvs));
    
    showToast('Đã lưu CV thành công!', 'success');
}

// Export PDF
function exportPDF() {
    showToast('Tính năng xuất PDF đang phát triển', 'info');
}

// Show toast
function showToast(message, type) {
    let toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast ${type} show`;
    setTimeout(() => toast.classList.remove('show'), 3000);
}

// Event listeners
document.addEventListener('DOMContentLoaded', function() {
    // Font options
    document.querySelectorAll('.font-option').forEach(btn => {
        btn.addEventListener('click', () => applyFont(btn.dataset.font));
    });
    
    // Font size options
    document.querySelectorAll('.size-option').forEach(btn => {
        btn.addEventListener('click', () => applyFontSize(btn.dataset.size));
    });
    
    // Line height options
    document.querySelectorAll('.line-option').forEach(btn => {
        btn.addEventListener('click', () => applyLineHeight(btn.dataset.line));
    });
    
    // Color options
    document.querySelectorAll('.color-option').forEach(btn => {
        btn.addEventListener('click', () => applyColor(btn.dataset.color));
    });
    
    // Custom color picker
    document.getElementById('customColor').addEventListener('input', (e) => {
        applyColor(e.target.value);
    });
    
    // Background options
    document.querySelectorAll('.bg-option').forEach(btn => {
        btn.addEventListener('click', () => applyBackground(btn.dataset.bg));
    });
    
    // Personal info inputs
    const inputs = ['fullName', 'jobTitle', 'dob', 'gender', 'phone', 'email', 'website', 'address'];
    inputs.forEach(id => {
        document.getElementById(id).addEventListener('input', updatePersonalInfo);
    });
    
    // Initial update
    updatePersonalInfo();
    applyFont('Inter');
    applyFontSize('medium');
    applyLineHeight('1.5');
    applyColor('#1e3c72');
    applyBackground('white');
});

// Export functions
window.addEducation = addEducation;
window.addExperience = addExperience;
window.addCertificate = addCertificate;
window.addSkill = addSkill;
window.removeItem = removeItem;
window.removeSkillItem = removeSkillItem;
window.saveCV = saveCV;
window.exportPDF = exportPDF;