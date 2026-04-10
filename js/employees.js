// ==========================================
// EMPLOYEES.JS - WITH MONGODB BACKEND
// ==========================================

let employees = [];
let departments = [];

// Load department names
function getDepartmentNames() {
    return departments.map(d => d.name);
}

// Populate department dropdowns
function populateDepartmentDropdowns() {
    const departmentNames = getDepartmentNames();
    
    // Update filter dropdown
    const filterDropdown = document.getElementById('departmentFilter');
    if (filterDropdown) {
        const currentValue = filterDropdown.value;
        filterDropdown.innerHTML = '<option value="all">All Departments</option>';
        departmentNames.forEach(dept => {
            filterDropdown.innerHTML += `<option value="${dept}">${dept}</option>`;
        });
        if (currentValue) filterDropdown.value = currentValue;
    }
    
    // Update add employee form dropdown
    const addFormSelect = document.querySelector('#addEmployeeForm select[name="department"]');
    if (addFormSelect) {
        const currentValue = addFormSelect.value;
        addFormSelect.innerHTML = '<option value="">Select Department</option>';
        departmentNames.forEach(dept => {
            addFormSelect.innerHTML += `<option value="${dept}">${dept}</option>`;
        });
        if (currentValue) addFormSelect.value = currentValue;
    }
    
    // Update edit employee form dropdown
    const editFormSelect = document.getElementById('editDepartment');
    if (editFormSelect) {
        const currentValue = editFormSelect.value;
        editFormSelect.innerHTML = '';
        departmentNames.forEach(dept => {
            editFormSelect.innerHTML += `<option value="${dept}">${dept}</option>`;
        });
        if (currentValue) editFormSelect.value = currentValue;
    }
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', async function() {
    console.log('Page loaded, fetching data from API...');
    try {
        await fetchInitialData();
        populateDepartmentDropdowns();
        loadEmployees();
        setupEventListeners();
        setupSearch();
    } catch (err) {
        console.error('Error fetching data', err);
    }
});

async function fetchInitialData() {
    const empRes = await fetch('/api/employees');
    employees = await empRes.json();
    
    const deptRes = await fetch('/api/departments');
    departments = await deptRes.json();
}

// Setup All Event Listeners
function setupEventListeners() {
    // Add Employee Button
    const addBtn = document.getElementById('addEmployeeBtn');
    if (addBtn) {
        addBtn.addEventListener('click', function(e) {
            e.preventDefault();
            openAddEmployeeModal();
        });
    }

    // Department Filter
    const departmentFilter = document.getElementById('departmentFilter');
    if (departmentFilter) {
        departmentFilter.addEventListener('change', filterEmployees);
    }
    
    // Status Filter
    const statusFilter = document.getElementById('statusFilter');
    if (statusFilter) {
        statusFilter.addEventListener('change', filterEmployees);
    }

    // Modal Close Buttons
    setupModalCloseButtons();

    // Add Employee Form Submit
    const addForm = document.getElementById('addEmployeeForm');
    if (addForm) {
        addForm.addEventListener('submit', function(e) {
            e.preventDefault();
            addEmployee();
        });
    }

    // Edit Employee Form Submit
    const editForm = document.getElementById('editEmployeeForm');
    if (editForm) {
        editForm.addEventListener('submit', function(e) {
            e.preventDefault();
            updateEmployee();
        });
    }
}

// Setup Modal Close Buttons
function setupModalCloseButtons() {
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        const closeBtn = modal.querySelector('.close-btn');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                modal.style.display = 'none';
            });
        }
    });

    window.addEventListener('click', function(e) {
        modals.forEach(modal => {
            if (e.target === modal) {
                modal.style.display = 'none';
            }
        });
    });
}

// Setup Search Functionality
function setupSearch() {
    const searchInput = document.querySelector('.search-box input');
    if (searchInput) {
        searchInput.addEventListener('input', function(e) {
            const searchTerm = e.target.value.toLowerCase().trim();
            searchEmployees(searchTerm);
        });
    }
}

// Search Employees
function searchEmployees(searchTerm) {
    if (!searchTerm) {
        loadEmployees();
        return;
    }

    const filteredEmployees = employees.filter(emp => {
        return emp.name.toLowerCase().includes(searchTerm) ||
               emp.id.toLowerCase().includes(searchTerm) ||
               emp.email.toLowerCase().includes(searchTerm) ||
               emp.department.toLowerCase().includes(searchTerm) ||
               emp.position.toLowerCase().includes(searchTerm) ||
               (emp.phone && emp.phone.includes(searchTerm));
    });

    renderEmployees(filteredEmployees);
    updateEmployeeCount(filteredEmployees.length);
}

// Load Employees
function loadEmployees() {
    renderEmployees(employees);
    updateEmployeeCount(employees.length);
}

// Filter Employees
function filterEmployees() {
    const departmentFilter = document.getElementById('departmentFilter').value;
    const statusFilter = document.getElementById('statusFilter').value;

    let filteredEmployees = employees;

    if (departmentFilter !== 'all') {
        filteredEmployees = filteredEmployees.filter(emp => emp.department === departmentFilter);
    }

    if (statusFilter !== 'all') {
        filteredEmployees = filteredEmployees.filter(emp => emp.status === statusFilter);
    }

    renderEmployees(filteredEmployees);
    updateEmployeeCount(filteredEmployees.length);
}

// Render Employees Table
function renderEmployees(employeeList) {
    const tbody = document.querySelector('.employee-table tbody');
    if (!tbody) return;

    if (employeeList.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="9" style="text-align: center; padding: 40px;">
                    <i class="fas fa-users" style="font-size: 3rem; color: #cbd5e1; margin-bottom: 10px; display: block;"></i>
                    <p style="color: #64748b;">No employees found</p>
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = employeeList.map(employee => `
        <tr>
            <td>
                <div class="employee-info">
                    <div class="employee-avatar">${employee.name.charAt(0)}</div>
                    <div>
                        <div class="employee-name">${employee.name}</div>
                        <div class="employee-id-badge">${employee.id}</div>
                    </div>
                </div>
            </td>
            <td>${employee.email}</td>
            <td>${employee.phone || ''}</td>
            <td>${employee.department}</td>
            <td>${employee.position}</td>
            <td>₹${employee.salary.toLocaleString('en-IN')}</td>
            <td>${formatDate(employee.joiningDate)}</td>
            <td>
                <span class="status-badge ${employee.status}">
                    ${employee.status === 'active' ? 'Active' : employee.status === 'on-leave' ? 'On Leave' : 'Inactive'}
                </span>
            </td>
            <td>
                <div class="action-buttons">
                    <button class="icon-btn" onclick="viewEmployeeDetails('${employee.id}')" title="View Details">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="icon-btn" onclick="editEmployeeDetails('${employee.id}')" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="icon-btn danger" onclick="deleteEmployeeConfirm('${employee.id}')" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Update Employee Count
function updateEmployeeCount(count) {
    const countElement = document.getElementById('employeeCount');
    if (countElement) {
        countElement.textContent = count;
    }
}

// Open Add Employee Modal
function openAddEmployeeModal() {
    const modal = document.getElementById('addEmployeeModal');
    if (modal) {
        const form = document.getElementById('addEmployeeForm');
        if (form) form.reset();
        populateDepartmentDropdowns();
        modal.style.display = 'block';
    }
}

// Add Employee via API
async function addEmployee() {
    const form = document.getElementById('addEmployeeForm');
    if (!form) return;

    const formData = new FormData(form);
    const newEmployee = {
        id: generateEmployeeId(),
        name: formData.get('name'),
        email: formData.get('email'),
        phone: formData.get('phone'),
        department: formData.get('department'),
        position: formData.get('position'),
        salary: parseFloat(formData.get('salary')),
        joiningDate: formData.get('joiningDate'),
        status: 'active',
        address: formData.get('address') || 'Not provided',
        emergencyContact: formData.get('emergencyContact') || 'Not provided',
        bloodGroup: formData.get('bloodGroup') || 'Not provided',
        education: formData.get('education') || 'Not provided'
    };

    if (!newEmployee.name || !newEmployee.email || !newEmployee.department) {
        alert('Please fill all required fields!');
        return;
    }

    try {
        const res = await fetch('/api/employees', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newEmployee)
        });
        
        if (res.ok) {
            const result = await res.json();
            employees.push(result);
            document.getElementById('addEmployeeModal').style.display = 'none';
            loadEmployees();
            alert('✅ Employee added successfully!');
            form.reset();
        } else {
            alert('Failed to add employee!');
        }
    } catch (err) {
        console.error('API error:', err);
    }
}

function generateEmployeeId() {
    const maxId = employees.reduce((max, emp) => {
        const num = parseInt(emp.id.replace('EMP', ''));
        return num > max ? num : max;
    }, 0);
    return 'EMP' + String(maxId + 1).padStart(3, '0');
}

// View Employee Details
function viewEmployeeDetails(id) {
    const employee = employees.find(emp => emp.id === id);
    if (!employee) return;

    const modal = document.getElementById('viewEmployeeModal');
    if (!modal) return;

    document.getElementById('viewEmployeeId').textContent = employee.id;
    document.getElementById('viewEmployeeName').textContent = employee.name;
    document.getElementById('viewEmployeeEmail').textContent = employee.email;
    document.getElementById('viewEmployeePhone').textContent = employee.phone;
    document.getElementById('viewEmployeeDepartment').textContent = employee.department;
    document.getElementById('viewEmployeePosition').textContent = employee.position;
    document.getElementById('viewEmployeeSalary').textContent = '₹' + employee.salary.toLocaleString('en-IN');
    document.getElementById('viewEmployeeJoining').textContent = formatDate(employee.joiningDate);
    document.getElementById('viewEmployeeStatus').innerHTML = `<span class="status-badge ${employee.status}">${employee.status === 'active' ? 'Active' : employee.status === 'on-leave' ? 'On Leave' : 'Inactive'}</span>`;
    document.getElementById('viewEmployeeAddress').textContent = employee.address;
    document.getElementById('viewEmployeeEmergency').textContent = employee.emergencyContact;
    document.getElementById('viewEmployeeBlood').textContent = employee.bloodGroup;
    document.getElementById('viewEmployeeEducation').textContent = employee.education;

    modal.style.display = 'block';
}

// Edit Employee
function editEmployeeDetails(id) {
    const employee = employees.find(emp => emp.id === id);
    if (!employee) return;

    const modal = document.getElementById('editEmployeeModal');
    if (!modal) return;

    populateDepartmentDropdowns();

    document.getElementById('editEmployeeId').value = employee.id;
    document.getElementById('editName').value = employee.name;
    document.getElementById('editEmail').value = employee.email;
    document.getElementById('editPhone').value = employee.phone;
    document.getElementById('editDepartment').value = employee.department;
    document.getElementById('editPosition').value = employee.position;
    document.getElementById('editSalary').value = employee.salary;
    
    // Check if joiningDate exists to render it in yyyy-mm-dd
    const jdDate = new Date(employee.joiningDate);
    const jdDateString = !isNaN(jdDate.getTime()) ? jdDate.toISOString().split('T')[0] : employee.joiningDate;
    document.getElementById('editJoiningDate').value = jdDateString;

    document.getElementById('editStatus').value = employee.status;
    document.getElementById('editAddress').value = employee.address;
    document.getElementById('editEmergencyContact').value = employee.emergencyContact;
    document.getElementById('editBloodGroup').value = employee.bloodGroup;
    document.getElementById('editEducation').value = employee.education;

    modal.style.display = 'block';
}

// Update Employee via API
async function updateEmployee() {
    const form = document.getElementById('editEmployeeForm');
    if (!form) return;

    const id = document.getElementById('editEmployeeId').value;
    const index = employees.findIndex(emp => emp.id === id);
    if (index === -1) return;

    const formData = new FormData(form);
    const updatedEmployee = {
        name: formData.get('name'),
        email: formData.get('email'),
        phone: formData.get('phone'),
        department: formData.get('department'),
        position: formData.get('position'),
        salary: parseFloat(formData.get('salary')),
        joiningDate: formData.get('joiningDate'),
        status: formData.get('status'),
        address: formData.get('address'),
        emergencyContact: formData.get('emergencyContact'),
        bloodGroup: formData.get('bloodGroup'),
        education: formData.get('education')
    };

    try {
        const res = await fetch('/api/employees/' + id, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedEmployee)
        });
        
        if (res.ok) {
            const apiResult = await res.json();
            employees[index] = apiResult;
            document.getElementById('editEmployeeModal').style.display = 'none';
            loadEmployees();
            alert('✅ Employee updated successfully!');
        } else {
            alert('Failed to update employee!');
        }
    } catch (err) {
        console.error('API error:', err);
    }
}

// Delete Employee via API
async function deleteEmployeeConfirm(id) {
    if (confirm('Are you sure you want to delete this employee?')) {
        try {
            const res = await fetch('/api/employees/' + id, { method: 'DELETE' });
            if (res.ok) {
                employees = employees.filter(emp => emp.id !== id);
                loadEmployees();
                alert('✅ Employee deleted successfully!');
            } else {
                alert('Failed to delete employee!');
            }
        } catch (err) {
            console.error('API error:', err);
        }
    }
}

function formatDate(dateString) {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString;
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return d.toLocaleDateString('en-IN', options);
}

window.viewEmployeeDetails = viewEmployeeDetails;
window.editEmployeeDetails = editEmployeeDetails;
window.deleteEmployeeConfirm = deleteEmployeeConfirm;
