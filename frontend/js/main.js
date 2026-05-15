
// Helper functions
function showToast(message, type = 'info') {
    let toast = document.getElementById('toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'toast';
        toast.className = 'toast';
        document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.className = `toast ${type} show`;
    setTimeout(() => toast.classList.remove('show'), 3000);
}

function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN');
}

function timeAgo(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    const diff = Math.floor((new Date() - date) / 1000);
    if (diff < 60) return 'Vừa xong';
    if (diff < 3600) return `${Math.floor(diff / 60)} phút trước`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} giờ trước`;
    return `${Math.floor(diff / 86400)} ngày trước`;
}

function getJobTypeText(type) {
    const types = {
        'fulltime': 'Full-time',
        'parttime': 'Part-time',
        'internship': 'Thực tập',
        'freelance': 'Freelance',
        'remote': 'Remote'
    };
    return types[type] || type;
}

// Export
window.showToast = showToast;
window.formatDate = formatDate;
window.timeAgo = timeAgo;
window.getJobTypeText = getJobTypeText;

console.log('✅ main.js loaded successfully');