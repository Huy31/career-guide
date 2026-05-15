

async function loadJobs(filters = {}) {
    try {
        const result = await jobsAPI.getJobs(filters);
        
        if (document.getElementById('jobGrid')) {
            displayJobs(result.jobs);
        }
        return result;
    } catch (error) {
        console.error('Load jobs error:', error);
        showToast('Lỗi khi tải danh sách việc làm!', 'error');
        return { jobs: [], total: 0, page: 1, limit: 20, pages: 0 };
    }
}

function displayJobs(jobs) {
    const container = document.getElementById('jobGrid');
    if (!container) return;
    
    if (!jobs.length) {
        container.innerHTML = '<p class="no-results">Không tìm thấy việc làm phù hợp</p>';
        return;
    }
    
    container.innerHTML = jobs.map(job => `
        <div class="job-card" data-job-id="${job._id}" onclick="goToJobDetail('${job._id}')">
            <div class="job-header">
                <div class="company-logo">${(job.company_name || 'C').charAt(0)}</div>
                <div class="job-info">
                    <h3>${job.title}</h3>
                    <p class="job-company">🏢 ${job.company_name}</p>
                </div>
                ${job.is_urgent ? '<span class="urgent-badge">⚡ Gấp</span>' : ''}
            </div>
            <div class="job-details">
                <span>📍 ${job.location}</span>
                <span>💰 ${job.salary_display || 'Thỏa thuận'}</span>
                <span>⏰ ${getJobTypeText(job.type)}</span>
            </div>
            <div class="job-skills">
                ${(job.skills || []).slice(0, 3).map(s => `<span class="skill-tag">${s}</span>`).join('')}
                ${(job.skills || []).length > 3 ? `<span class="skill-tag">+${job.skills.length - 3}</span>` : ''}
            </div>
            <div class="job-footer">
                <span class="job-time">📅 ${timeAgo(job.created_at)}</span>
                <div class="job-actions">
                    <button class="btn-save" onclick="event.stopPropagation(); toggleSaveJob('${job._id}', event)">
                        ${isJobSaved(job._id) ? '❤️' : '🤍'}
                    </button>
                    <button class="btn-apply" onclick="event.stopPropagation(); applyJob('${job._id}')">
                        📝 Ứng tuyển
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

function goToJobDetail(jobId) {
    window.location.href = `job-detail.html?id=${jobId}`;
}

async function getJobById(jobId) {
    try {
        return await jobsAPI.getJobDetail(jobId);
    } catch (error) {
        console.error('Get job detail error:', error);
        return null;
    }
}

async function loadJobDetail() {
    const urlParams = new URLSearchParams(window.location.search);
    const jobId = urlParams.get('id');
    
    if (!jobId) {
        window.location.href = 'jobs.html';
        return;
    }
    
    try {
        const job = await getJobById(jobId);
        if (!job) {
            showToast('Không tìm thấy công việc', 'error');
            setTimeout(() => window.location.href = 'jobs.html', 1500);
            return;
        }
        
        displayJobDetail(job);
    } catch (error) {
        console.error('Load job detail error:', error);
        showToast('Lỗi khi tải chi tiết công việc!', 'error');
        setTimeout(() => window.location.href = 'jobs.html', 1500);
    }
}

function displayJobDetail(job) {
    const container = document.getElementById('jobDetailContainer');
    if (!container) return;
    
    const hasApplied = job.has_applied || false;
    const isSaved = job.is_saved || false;
    
    container.innerHTML = `
        <div class="job-detail-card">
            <div class="job-detail-header">
                <div class="company-logo-large">${(job.company_name || 'C').charAt(0)}</div>
                <div class="job-detail-title">
                    <h1>${job.title}</h1>
                    <p class="company-name">${job.company_name}</p>
                </div>
                ${job.is_urgent ? '<span class="urgent-badge-large">Tuyển gấp</span>' : ''}
            </div>
            <div class="job-meta-grid">
                <div class="meta-item"><span class="meta-icon">📍</span><div><strong>Địa điểm</strong><p>${job.location}</p></div></div>
                <div class="meta-item"><span class="meta-icon">💰</span><div><strong>Mức lương</strong><p>${job.salary_display || 'Thỏa thuận'}</p></div></div>
                <div class="meta-item"><span class="meta-icon">⏰</span><div><strong>Hình thức</strong><p>${getJobTypeText(job.type)}</p></div></div>
                <div class="meta-item"><span class="meta-icon">📅</span><div><strong>Hạn nộp</strong><p>${job.deadline ? formatDate(job.deadline) : 'Không có'}</p></div></div>
                <div class="meta-item"><span class="meta-icon">👁️</span><div><strong>Lượt xem</strong><p>${job.views || 0}</p></div></div>
                <div class="meta-item"><span class="meta-icon">📋</span><div><strong>Đã ứng tuyển</strong><p>${job.applications_count || 0}</p></div></div>
            </div>
            <div class="job-section">
                <h2>📋 Mô tả công việc</h2>
                <div class="job-description">${(job.description || '').replace(/\n/g, '<br>')}</div>
            </div>
            <div class="job-section">
                <h2>📌 Yêu cầu</h2>
                <div class="job-requirements">${(job.requirements || '').replace(/\n/g, '<br>')}</div>
            </div>
            ${job.benefits ? `
            <div class="job-section">
                <h2>🎁 Quyền lợi</h2>
                <div class="job-benefits">${job.benefits.replace(/\n/g, '<br>')}</div>
            </div>` : ''}
            <div class="job-section">
                <h2>💡 Kỹ năng yêu cầu</h2>
                <div class="skills-list">${(job.skills || []).map(s => `<span class="skill-tag-large">${s}</span>`).join('')}</div>
            </div>
            <div class="job-actions-detail">
                <button class="btn-save-large ${isSaved ? 'saved' : ''}" onclick="toggleSaveJob('${job._id}', event)">${isSaved ? '❤️ Đã lưu' : '🤍 Lưu việc làm'}</button>
                ${!hasApplied ? 
                    `<button class="btn-apply-large" onclick="applyJob('${job._id}')">📝 Ứng tuyển ngay</button>` : 
                    `<button class="btn-applied" disabled>✅ Đã ứng tuyển</button>`
                }
            </div>
        </div>
    `;
}

async function applyJob(jobId) {
    const user = checkAuth();
    if (!user) {
        showToast('Vui lòng đăng nhập để ứng tuyển', 'warning');
        setTimeout(() => window.location.href = 'login.html', 1000);
        return;
    }
    
    if (user.role !== 'user') {
        showToast('Chỉ sinh viên mới có thể ứng tuyển', 'warning');
        return;
    }
    
    try {
        await jobsAPI.applyJob(jobId);
        showToast('Ứng tuyển thành công!', 'success');
        if (window.location.pathname.includes('job-detail.html')) loadJobDetail();
    } catch (error) {
        showToast(error.message || 'Lỗi khi ứng tuyển!', 'error');
    }
}

async function toggleSaveJob(jobId, event) {
    if (event) event.stopPropagation();
    
    const user = checkAuth();
    if (!user) {
        showToast('Vui lòng đăng nhập để lưu việc làm', 'warning');
        setTimeout(() => window.location.href = 'login.html', 1000);
        return;
    }
    
    try {
        const isSaved = isJobSaved(jobId);
        if (isSaved) {
            await jobsAPI.unsaveJob(jobId);
            showToast('Đã bỏ lưu việc làm', 'info');
        } else {
            await jobsAPI.saveJob(jobId);
            showToast('Đã lưu việc làm', 'success');
        }
        
        if (window.location.pathname.includes('job-detail.html')) {
            loadJobDetail();
        } else {
            const btn = document.querySelector(`.job-card[data-job-id="${jobId}"] .btn-save`);
            if (btn) btn.innerHTML = isJobSaved(jobId) ? '❤️' : '🤍';
        }
    } catch (error) {
        showToast(error.message || 'Lỗi khi lưu việc làm!', 'error');
    }
}

function isJobSaved(jobId) {
    const user = JSON.parse(sessionStorage.getItem('currentUser'));
    if (!user) return false;
    // This is a simplified check - in real implementation, you'd need to fetch from API
    // For now, we'll check if the job detail has is_saved flag
    return false;
}

async function getUserApplications() {
    const user = JSON.parse(sessionStorage.getItem('currentUser'));
    if (!user) return [];
    // This would need an API endpoint to get user's applications
    // For now, return empty array
    return [];
}

window.loadJobs = loadJobs;
window.loadJobDetail = loadJobDetail;
window.applyJob = applyJob;
window.toggleSaveJob = toggleSaveJob;
window.goToJobDetail = goToJobDetail;
window.getUserApplications = getUserApplications;