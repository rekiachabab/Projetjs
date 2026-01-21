// State
let currentSection = 'dashboard';
let currentData = [];
let currentEntityConfig = null;

// Entity Configurations
const entities = {
    livres: {
        api: '/api/livres',
        headers: ['ID', 'Conver', 'Title', 'Author', 'Category', 'Stock', 'Actions'],
        fields: ['id', 'image', 'title', 'author', 'category', 'stock'],
        form: [
            { name: 'title', label: 'Title', type: 'text' },
            { name: 'author', label: 'Author', type: 'text' },
            { name: 'category', label: 'Category', type: 'text' },
            { name: 'stock', label: 'Stock', type: 'number' },
            { name: 'image', label: 'Cover Image', type: 'file' },
        ]
    },
    auteurs: {
        api: '/api/auteurs',
        headers: ['ID', 'Name', 'Biography', 'Actions'],
        fields: ['id', 'name', 'biography'],
        form: [
            { name: 'name', label: 'Name', type: 'text' },
            { name: 'biography', label: 'Biography', type: 'text' },
        ]
    },
    adherents: {
        api: '/api/adherents',
        headers: ['ID', 'Name', 'Email', 'Joined', 'Actions'],
        fields: ['id', 'name', 'email', 'membershipDate'],
        form: [
            { name: 'name', label: 'Name', type: 'text' },
            { name: 'email', label: 'Email', type: 'email' },
            { name: 'membershipDate', label: 'Join Date', type: 'date' },
        ]
    },
    emprunts: {
        api: '/api/emprunts',
        headers: ['ID', 'Book ID', 'Member ID', 'Status', 'Return Date', 'Actions'],
        fields: ['id', 'bookId', 'memberId', 'status', 'returnDate'],
        form: [
            { name: 'bookId', label: 'Book ID', type: 'number' },
            { name: 'memberId', label: 'Member ID', type: 'number' },
            { name: 'status', label: 'Status', type: 'text' },
            { name: 'returnDate', label: 'Return Date', type: 'date' },
        ]
    },
    categories: {
        api: '/api/categories',
        headers: ['ID', 'Name', 'Description', 'Actions'],
        fields: ['id', 'name', 'description'],
        form: [
            { name: 'name', label: 'Name', type: 'text' },
            { name: 'description', label: 'Description', type: 'text' },
        ]
    }
};

// Check Auth
if (!localStorage.getItem('token')) {
    window.location.href = '/login.html';
}

function logout() {
    localStorage.removeItem('token');
    window.location.href = '/login.html';
}

// Navigation
function showSection(sectionId) {
    currentSection = sectionId;

    // UI Updates
    document.getElementById('page-title').textContent = sectionId.charAt(0).toUpperCase() + sectionId.slice(1);

    // Hide all sections
    document.querySelectorAll('.content-section').forEach(el => el.classList.add('hidden'));

    // Deselect nav items
    document.querySelectorAll('.nav-item').forEach(el => {
        el.classList.remove('active');
        el.classList.add('text-slate-400', 'hover:bg-white/5');
    });

    // Select current nav item (simple match)
    const activeNav = Array.from(document.querySelectorAll('.nav-item')).find(el => el.getAttribute('onclick').includes(sectionId));
    if (activeNav) {
        activeNav.classList.remove('text-slate-400', 'hover:bg-white/5');
        activeNav.classList.add('active');
    }

    if (sectionId === 'dashboard') {
        document.getElementById('section-dashboard').classList.remove('hidden');
        loadDashboardStats();
    } else {
        document.getElementById('section-crud').classList.remove('hidden');
        loadEntity(sectionId);
    }
}

// Generic CRUD Loader
async function loadEntity(entityName) {
    const config = entities[entityName];
    currentEntityConfig = config;


    try {
        const res = await fetch(config.api);
        currentData = await res.json();
        renderTable(currentData);
    } catch (err) {
        console.error('Error fetching data:', err);
    }
}

function renderTable(data) {
    const tbody = document.querySelector('#crudTable tbody');
    tbody.innerHTML = '';

  
    const thead = document.querySelector('#crudTable thead');
    thead.innerHTML = `
        <tr>
            ${currentEntityConfig.headers.map(h => `
                <th class="px-6 py-5 text-left text-xs font-bold text-slate-400 uppercase tracking-wider bg-white/5">${h}</th>
            `).join('')}
        </tr>`;

    if (data.length === 0) {
        tbody.innerHTML = '<tr><td colspan="100%" class="px-6 py-12 text-center text-slate-500 italic">Aucune donnée disponible</td></tr>';
        return;
    }

    data.forEach(item => {
        const row = document.createElement('tr');
        row.className = 'group hover:bg-white/5 transition-colors duration-200 border-b border-white/5 last:border-none';

        let cells = currentEntityConfig.fields.map((field, idx) => {
           
            if (field === 'image') {
                const imgUrl = item[field];
                return `<td class="px-6 py-5 whitespace-nowrap text-sm">
                    ${imgUrl ? `<img src="${imgUrl}" class="w-12 h-16 object-cover rounded-lg shadow-md border border-white/10" alt="Cover" />` :
                        `<div class="w-12 h-16 bg-white/5 rounded-lg flex items-center justify-center text-slate-500"><i class="fas fa-image"></i></div>`}
                </td>`;
            }

           
            const css = idx === 0 ? "font-bold text-pink-400" : "text-slate-300";
            return `<td class="px-6 py-5 whitespace-nowrap text-sm ${css}">${item[field] || '-'}</td>`;
        }).join('');

        cells += `
            <td class="px-6 py-5 whitespace-nowrap text-sm font-medium">
                <div class="flex items-center gap-3">
                    <button onclick="editItem(${item.id})" class="p-2 text-pink-400 hover:bg-pink-500/10 rounded-lg transition-colors" title="Modifier">
                        <i class="fas fa-pen"></i>
                    </button>
                    <button onclick="deleteItem(${item.id})" class="p-2 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors" title="Supprimer">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        `;

        row.innerHTML = cells;
        tbody.appendChild(row);
    });
}

// Search
document.getElementById('searchInput').addEventListener('input', (e) => {
    const term = e.target.value.toLowerCase();
    const filtered = currentData.filter(item =>
        Object.values(item).some(val => String(val).toLowerCase().includes(term))
    );
    renderTable(filtered);
});


const modal = document.getElementById('crudModal');
const modalBackdrop = document.getElementById('modalBackdrop');
const modalPanel = document.getElementById('modalPanel');

let serverIsEditing = false;
let editingId = null;

function openModal(isEdit = false, item = null) {
    serverIsEditing = isEdit;
    editingId = item ? item.id : null;

    const title = document.getElementById('modalTitle');
    title.textContent = isEdit ? `Éditer ${currentSection}` : `Ajouter ${currentSection}`;

    const form = document.getElementById('crudForm');
    form.innerHTML = '';

    currentEntityConfig.form.forEach(field => {
        const div = document.createElement('div');
        if (field.type === 'file') {
            div.innerHTML = `
                <label class="block text-sm font-bold text-slate-300 capitalize mb-2">${field.label}</label>
                ${isEdit && item[field.name] ? `<div class="mb-2"><img src="${item[field.name]}" class="h-20 w-auto rounded-lg border border-white/10"></div>` : ''}
                <input type="file" name="${field.name}" accept="image/*"
                    class="block w-full text-sm text-slate-400
                    file:mr-4 file:py-2.5 file:px-4
                    file:rounded-xl file:border-0
                    file:text-sm file:font-semibold
                    file:bg-pink-600 file:text-white
                    file:cursor-pointer hover:file:bg-pink-500
                    bg-slate-900/50 border border-white/10 rounded-xl cursor-pointer">
                <input type="hidden" name="existing_${field.name}" value="${isEdit ? (item[field.name] || '') : ''}">
            `;
        } else {
            div.innerHTML = `
                <label class="block text-sm font-bold text-slate-300 capitalize mb-2">${field.label}</label>
                <input type="${field.type}" name="${field.name}" value="${isEdit ? (item[field.name] || '') : ''}" 
                    class="block w-full px-5 py-3 bg-slate-900/50 border border-white/10 rounded-xl text-white text-sm focus:ring-2 focus:ring-pink-500/50 focus:border-transparent transition-all shadow-sm placeholder-slate-600" placeholder="Entrez ${field.label.toLowerCase()}...">
            `;
        }
        form.appendChild(div);
    });

 
    modal.classList.remove('hidden');
 
    void modal.offsetWidth;

    modalBackdrop.classList.remove('opacity-0');
    modalPanel.classList.remove('opacity-0', 'scale-95');
    modalPanel.classList.add('opacity-100', 'scale-100');
}

function closeModal() {
    
    modalBackdrop.classList.add('opacity-0');
    modalPanel.classList.remove('opacity-100', 'scale-100');
    modalPanel.classList.add('opacity-0', 'scale-95');

    setTimeout(() => {
        modal.classList.add('hidden');
    }, 200); 
}

document.getElementById('saveBtn').addEventListener('click', async () => {
    const form = document.getElementById('crudForm');
    const data = {};

    const fileInput = form.querySelector('input[type="file"]');
    let uploadedImageUrl = null;

    if (fileInput && fileInput.files[0]) {
        const formData = new FormData();
        formData.append('image', fileInput.files[0]);

        try {
            const uploadRes = await fetch('/api/upload', {
                method: 'POST',
                body: formData
            });
            const uploadData = await uploadRes.json();
            if (uploadData.success) {
                uploadedImageUrl = uploadData.url;
            }
        } catch (err) {
            console.error("Upload failed", err);
            alert("Upload failed");
            return;
        }
    }

    
    const inputs = form.querySelectorAll('input:not([type="file"])');
    inputs.forEach(input => {
        if (input.name.startsWith('existing_')) return;
        data[input.name] = input.value;
    });

   
    if (uploadedImageUrl) {
        data.image = uploadedImageUrl;
    } else {
       
        const existingInput = form.querySelector('input[name="existing_image"]');
        if (existingInput) {
            data.image = existingInput.value;
        }
    }

    const method = serverIsEditing ? 'PUT' : 'POST';
    const url = serverIsEditing ? `${currentEntityConfig.api}/${editingId}` : currentEntityConfig.api;

    try {
        const res = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        if (res.ok) {
            closeModal();
            loadEntity(currentSection); // Refresh
        }
    } catch (err) {
        console.error('Error saving:', err);
    }
});

async function editItem(id) {
    const item = currentData.find(i => i.id == id);
    if (item) openModal(true, item);
}

async function deleteItem(id) {
    if (confirm('Are you sure you want to delete this item?')) {
        await fetch(`${currentEntityConfig.api}/${id}`, { method: 'DELETE' });
        loadEntity(currentSection);
    }
}

function exportToCSV() {
    if (!currentData.length) return;

    const headers = currentEntityConfig.fields.join(',');
    const rows = currentData.map(item => currentEntityConfig.fields.map(field => item[field]).join(','));
    const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${currentSection}_export.csv`);
    document.body.appendChild(link);
    link.click();
}

// Initial Load
showSection('dashboard');

// I18n
const translations = {
    en: {
        dashboard: 'Dashboard',
        livres: 'Books',
        auteurs: 'Authors',
        adherents: 'Members',
        emprunts: 'Loans',
        categories: 'Categories',
        logout: 'Logout',
        addNew: 'Add New',
        exportCSV: 'Export CSV',
        save: 'Save',
        cancel: 'Cancel',
        totalBooks: 'Total Books',
        totalMembers: 'Total Members',
        activeLoans: 'Active Loans',
        gestion: 'Management',
        alerts: 'Alerts'
    },
    fr: {
        dashboard: 'Tableau de bord',
        livres: 'Livres',
        auteurs: 'Auteurs',
        adherents: 'Adhérents',
        emprunts: 'Emprunts',
        categories: 'Catégories',
        logout: 'Déconnexion',
        addNew: 'Ajouter',
        exportCSV: 'Exporter CSV',
        save: 'Enregistrer',
        cancel: 'Annuler',
        totalBooks: 'Total Livres',
        totalMembers: 'Total Adhérents',
        activeLoans: 'Emprunts Actifs',
        gestion: 'Gestion',
        alerts: 'Alertes'
    },
    ar: {
        dashboard: 'لوحة القيادة',
        livres: 'كتب',
        auteurs: 'مؤلفون',
        adherents: 'أعضاء',
        emprunts: 'إعارات',
        categories: 'فئات',
        logout: 'تسجيل خروج',
        addNew: 'إضافة جديد',
        exportCSV: 'تصدير CSV',
        save: 'حفظ',
        cancel: 'إلغاء',
        totalBooks: 'إجمالي الكتب',
        totalMembers: 'إجمالي الأعضاء',
        activeLoans: 'إعارات نشطة',
        gestion: 'إدارة',
        alerts: 'تنبيهات'
    }
};

document.getElementById('lang-select').addEventListener('change', (e) => {
    const lang = e.target.value;
    updateLanguage(lang);

    // Update direction for Arabic
    if (lang === 'ar') {
        document.body.dir = 'rtl';
    } else {
        document.body.dir = 'ltr';
    }
});

function updateLanguage(lang) {
    const t = translations[lang];
    if (!t) return;

    // I18n Attributes Logic
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (t[key]) {
            el.textContent = t[key];
        }
    });

    console.log(`Language switched to ${lang}`);
}
