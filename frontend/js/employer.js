// ==========================================
// EMPLOYER MODULE - KẾT NỐI BACKEND DJANGO
// ==========================================

let currentEmployerJobs = [];

// ========== LOAD DASHBOARD ==========
async function loadEmployerStats() {
    const user = JSON.parse(sessionStorage.getItem('currentUser'));
    if (!user || user.role !== 'employer') {
        window.location.href = '../index.html';
        return;
    }
    
    try {
        const stats = await employerAPI.getStats();
        
        if (document.getElementById('activeJobs')) {
            document.getElementById('activeJobs').textContent = stats.active_jobs || 0;
        }
        if (document.getElementById('totalApps')) {
            document.getElementById('totalApps').textContent = stats.total_applications || 0;
        }
        if (document.getElementById('totalViews')) {
            document.getElementById('totalViews').textContent = stats.total_views || 0;
        }
        
        // Load recent applications
        if (document.getElementById('recentApps')) {
            const applications = await employerAPI.getApplications();
            displayRecentApplications(applications);
        }
    } catch (error) {
        console.error('Failed to load stats:', error);
        showToast('Không thể tải dữ liệu', 'error');
    }
}

// Hiển thị ứng viên mới nhất
function displayRecentApplications(applications) {
    const container = document.getElementById('recentApps');
    if (!container) return;
    
    const recent = applications.slice(-5).reverse();
    
    if (!recent.length) {
        container.innerHTML = '<p>Chưa có hồ sơ nào</p>';
        return;
    }
    
    container.innerHTML = recent.map(app => `
        <div class="application-card">
            <div>
                <strong>${app.user_name || app.user_id?.full_name || 'Ứng viên'}</strong>
                <br><small>${app.job_title || app.job_id?.title}</small>
                <br><small>${timeAgo(app.applied_at)}</small>
            </div>
            <span class="status-badge ${app.status}">
                ${getStatusText(app.status)}
            </span>
        </div>
    `).join('');
}

// ========== QUẢN LÝ JOBS ==========
async function loadEmployerJobs() {
    const user = JSON.parse(sessionStorage.getItem('currentUser'));
    if (!user || user.role !== 'employer') {
        window.location.href = '../index.html';
        return;
    }
    
    try {
        currentEmployerJobs = await employerAPI.getEmployerJobs();
        displayEmployerJobs(currentEmployerJobs);
    } catch (error) {
        console.error('Failed to load jobs:', error);
        const container = document.getElementById('jobsList');
        if (container) {
            container.innerHTML = '<p>Không thể tải danh sách tin tuyển dụng</p>';
        }
    }
}

function displayEmployerJobs(jobs) {
    const container = document.getElementById('jobsList');
    if (!container) return;
    
    if (!jobs.length) {
        container.innerHTML = '<p>Chưa có tin tuyển dụng nào. <a href="post-job.html">Đăng tin ngay</a>!</p>';
        return;
    }
    
    container.innerHTML = jobs.map(job => `
        <div class="job-item">
            <div>
                <strong>${job.title}</strong>
                <br>📅 ${formatDate(job.created_at)} | 👁️ ${job.views || 0} lượt | 📋 ${job.applications_count || 0} hồ sơ
                <br><span class="status-badge ${job.is_active ? 'active' : 'inactive'}">
                    ${job.is_active ? 'Đang tuyển' : 'Đã đóng'}
                </span>
            </div>
            <div>
                <button class="btn-edit" onclick="editJob('${job._id}')">✏️ Sửa</button>
                <button class="btn-delete" onclick="deleteJob('${job._id}')">🗑️ Xóa</button>
            </div>
        </div>
    `).join('');
}

// ========== POST JOB ==========
async function postJob(event) {
    event.preventDefault();
    
    const user = JSON.parse(sessionStorage.getItem('currentUser'));
    if (!user || user.role !== 'employer') {
        showToast('Vui lòng đăng nhập với tài khoản nhà tuyển dụng', 'warning');
        window.location.href = '../login.html';
        return;
    }
    
    // Lấy dữ liệu từ form
    const jobData = {
        title: document.getElementById('title').value,
        description: document.getElementById('description').value,
        requirements: document.getElementById('requirements').value,
        benefits: document.getElementById('benefits')?.value || '',
        category: document.getElementById('category').value,
        type: document.getElementById('type').value,
        location: document.getElementById('location').value,
        salary_display: document.getElementById('salary').value,
        skills: skills || [],
        is_urgent: document.getElementById('urgent')?.checked || false,
        deadline: document.getElementById('deadline')?.value || null
    };
    
    try {
        await employerAPI.createJob(jobData);
        showToast('Đăng tin thành công!', 'success');
        setTimeout(() => {
            window.location.href = 'manage-jobs.html';
        }, 1500);
    } catch (error) {
        showToast(error.message || 'Đăng tin thất bại', 'error');
    }
}

// ========== EDIT JOB ==========
async function editJob(jobId) {
    const job = currentEmployerJobs.find(j => j._id === jobId);
    if (!job) {
        showToast('Không tìm thấy tin tuyển dụng', 'error');
        return;
    }
    
    // Hiển thị modal chỉnh sửa
    showEditModal(job);
}

function showEditModal(job) {
    // Tạo modal nếu chưa có
    let modal = document.getElementById('editJobModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'editJobModal';
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h2>Sửa tin tuyển dụng</h2>
                    <span class="modal-close" onclick="closeEditModal()">&times;</span>
                </div>
                <form id="editJobForm" onsubmit="updateJob(event)">
                    <input type="hidden" id="editJobId">
                    <div class="form-group">
                        <label>Tiêu đề</label>
                        <input type="text" id="editTitle" required>
                    </div>
                    <div class="form-group">
                        <label>Mô tả</label>
                        <textarea id="editDescription" rows="4" required></textarea>
                    </div>
                    <div class="form-group">
                        <label>Yêu cầu</label>
                        <textarea id="editRequirements" rows="4" required></textarea>
                    </div>
                    <div class="form-group">
                        <label>Địa điểm</label>
                        <input type="text" id="editLocation" required>
                    </div>
                    <div class="form-group">
                        <label>Mức lương</label>
                        <input type="text" id="editSalary">
                    </div>
                    <div class="form-group">
                        <label><input type="checkbox" id="editIsActive"> Đang tuyển</label>
                    </div>
                    <button type="submit" class="btn-submit">Cập nhật</button>
                </form>
            </div>
        `;
        document.body.appendChild(modal);
    }
    
    // Điền dữ liệu vào form
    document.getElementById('editJobId').value = job._id;
    document.getElementById('editTitle').value = job.title;
    document.getElementById('editDescription').value = job.description;
    document.getElementById('editRequirements').value = job.requirements;
    document.getElementById('editLocation').value = job.location;
    document.getElementById('editSalary').value = job.salary_display || '';
    document.getElementById('editIsActive').checked = job.is_active;
    
    modal.style.display = 'flex';
}

async function updateJob(event) {
    event.preventDefault();
    
    const jobId = document.getElementById('editJobId').value;
    const jobData = {
        title: document.getElementById('editTitle').value,
        description: document.getElementById('editDescription').value,
        requirements: document.getElementById('editRequirements').value,
        location: document.getElementById('editLocation').value,
        salary_display: document.getElementById('editSalary').value,
        is_active: document.getElementById('editIsActive').checked
    };
    
    try {
        await apiRequest(`/employer/jobs/${jobId}/`, 'PUT', jobData);
        showToast('Cập nhật thành công!', 'success');
        closeEditModal();
        loadEmployerJobs();
    } catch (error) {
        showToast(error.message || 'Cập nhật thất bại', 'error');
    }
}

function closeEditModal() {
    const modal = document.getElementById('editJobModal');
    if (modal) modal.style.display = 'none';
}

// ========== DELETE JOB ==========
async function deleteJob(jobId) {
    if (!confirm('Bạn có chắc chắn muốn xóa tin tuyển dụng này?')) {
        return;
    }
    
    try {
        await employerAPI.deleteJob(jobId);
        showToast('Đã xóa tin tuyển dụng', 'success');
        loadEmployerJobs();
        loadEmployerStats();
    } catch (error) {
        showToast(error.message || 'Xóa thất bại', 'error');
    }
}

// ========== QUẢN LÝ ỨNG VIÊN ==========
async function loadApplications() {
    const user = JSON.parse(sessionStorage.getItem('currentUser'));
    if (!user || user.role !== 'employer') {
        window.location.href = '../index.html';
        return;
    }
    
    try {
        const applications = await employerAPI.getApplications();
        displayApplications(applications);
    } catch (error) {
        console.error('Failed to load applications:', error);
        const container = document.getElementById('appsList');
        if (container) {
            container.innerHTML = '<p>Không thể tải danh sách hồ sơ</p>';
        }
    }
}

function displayApplications(applications) {
    const container = document.getElementById('appsList');
    if (!container) return;
    
    if (!applications.length) {
        container.innerHTML = '<p>Chưa có hồ sơ ứng tuyển nào</p>';
        return;
    }
    
    container.innerHTML = applications.map(app => `
        <div class="application-card">
            <div>
                <strong>${app.user_name || app.user_id?.full_name || 'Ứng viên'}</strong>
                <br><small>${app.job_title || app.job_id?.title}</small>
                <br><small>📅 ${formatDate(app.applied_at)}</small>
                ${app.cover_letter ? `<br><small><em>"${app.cover_letter.substring(0, 100)}..."</em></small>` : ''}
            </div>
            <div>
                <span class="status-badge ${app.status}">${getStatusText(app.status)}</span>
                <div class="action-buttons">
                    ${app.status === 'pending' ? `
                        <button class="btn-approve" onclick="updateApplicationStatus('${app._id}', 'approved')">✓ Duyệt</button>
                        <button class="btn-reject" onclick="updateApplicationStatus('${app._id}', 'rejected')">✗ Từ chối</button>
                    ` : ''}
                </div>
            </div>
        </div>
    `).join('');
}

async function updateApplicationStatus(appId, status) {
    try {
        await employerAPI.updateApplicationStatus(appId, status);
        showToast(`Đã ${status === 'approved' ? 'duyệt' : 'từ chối'} hồ sơ`, 'success');
        loadApplications();
        loadEmployerStats();
    } catch (error) {
        showToast(error.message || 'Cập nhật thất bại', 'error');
    }
}

// ========== HELPER FUNCTIONS ==========
function getStatusText(status) {
    const statusMap = {
        'pending': '⏳ Chờ xử lý',
        'approved': '✅ Đã duyệt',
        'rejected': '❌ Từ chối',
        'reviewing': '📝 Đang xem xét',
        'shortlisted': '⭐ Đã lọc',
        'hired': '🎉 Đã nhận việc'
    };
    return statusMap[status] || status;
}

function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN');
}

function timeAgo(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    const diff = Math.floor((now - date) / 1000);
    
    if (diff < 60) return 'Vừa xong';
    if (diff < 3600) return `${Math.floor(diff / 60)} phút trước`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} giờ trước`;
    return `${Math.floor(diff / 86400)} ngày trước`;
}

// Khởi tạo trang tương ứng
document.addEventListener('DOMContentLoaded', function() {
    const path = window.location.pathname;
    
    if (path.includes('dashboard.html')) {
        loadEmployerStats();
    } else if (path.includes('manage-jobs.html')) {
        loadEmployerJobs();
    } else if (path.includes('applications.html')) {
        loadApplications();
    }
});

// Export functions
window.postJob = postJob;
window.editJob = editJob;
window.deleteJob = deleteJob;
window.updateJob = updateJob;
window.closeEditModal = closeEditModal;
window.updateApplicationStatus = updateApplicationStatus;