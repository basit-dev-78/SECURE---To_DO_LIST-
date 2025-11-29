 // Authentication System
        let users = JSON.parse(localStorage.getItem('todoUsers')) || {};
        let currentUser = null;
        let userData = JSON.parse(localStorage.getItem('todoUserData')) || {};

        // Edit mode variables
        let isEditMode = false;
        let currentEditIndex = -1;

        // Initialize the app
        function initApp() {
            // Check if user is already logged in
            const savedUser = localStorage.getItem('currentUser');
            if (savedUser) {
                currentUser = savedUser;
                loadUserData();
                showMainApp();
            } else {
                showAuth();
            }
        }

        // Show authentication UI
        function showAuth() {
            document.getElementById('authContainer').style.display = 'block';
            document.getElementById('mainContainer').style.display = 'none';
        }

        // Show main app UI
        function showMainApp() {
            document.getElementById('authContainer').style.display = 'none';
            document.getElementById('mainContainer').style.display = 'block';
            document.getElementById('currentUsername').textContent = currentUser;
            document.getElementById('currentUserId').textContent = generateUserId(currentUser);
            
            // Load user-specific data
            loadUserData();
            renderTasks();
            updateStats();
            renderPayments();
            updateBalance();
        }

        // Switch between login and signup tabs
        function switchAuthTab(tab) {
            document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
            document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
            
            if (tab === 'login') {
                document.querySelector('.auth-tab:nth-child(1)').classList.add('active');
                document.getElementById('loginForm').classList.add('active');
            } else {
                document.querySelector('.auth-tab:nth-child(2)').classList.add('active');
                document.getElementById('signupForm').classList.add('active');
            }
        }

        // Generate a user ID based on username
        function generateUserId(username) {
            let hash = 0;
            for (let i = 0; i < username.length; i++) {
                const char = username.charCodeAt(i);
                hash = ((hash << 5) - hash) + char;
                hash = hash & hash; // Convert to 32bit integer
            }
            return Math.abs(hash).toString().substring(0, 8);
        }

        // Sign up a new user
        function signup() {
            const username = document.getElementById('signupUsername').value.trim();
            const password = document.getElementById('signupPassword').value;
            const confirmPassword = document.getElementById('confirmPassword').value;
            
            if (!username || !password) {
                alert('Please enter both username and password');
                return;
            }
            
            if (password !== confirmPassword) {
                alert('Passwords do not match');
                return;
            }
            
            if (users[username]) {
                alert('Username already exists');
                return;
            }
            
            // Create new user
            users[username] = {
                password: password,
                userId: generateUserId(username),
                createdAt: new Date().toISOString()
            };
            
            // Initialize user data
            userData[username] = {
                tasks: [],
                completedTasks: [],
                payments: [],
                savedData: {}
            };
            
            // Save to localStorage
            localStorage.setItem('todoUsers', JSON.stringify(users));
            localStorage.setItem('todoUserData', JSON.stringify(userData));
            
            alert('Account created successfully! Please login.');
            switchAuthTab('login');
            document.getElementById('signupUsername').value = '';
            document.getElementById('signupPassword').value = '';
            document.getElementById('confirmPassword').value = '';
        }

        // Login user
        function login() {
            const username = document.getElementById('loginUsername').value.trim();
            const password = document.getElementById('loginPassword').value;
            
            if (!username || !password) {
                alert('Please enter both username and password');
                return;
            }
            
            if (!users[username] || users[username].password !== password) {
                alert('Invalid username or password');
                return;
            }
            
            // Set current user
            currentUser = username;
            localStorage.setItem('currentUser', currentUser);
            
            // Show main app
            showMainApp();
            
            document.getElementById('loginUsername').value = '';
            document.getElementById('loginPassword').value = '';
        }

        // Logout user
        function logout() {
            currentUser = null;
            localStorage.removeItem('currentUser');
            showAuth();
        }

        // Load user-specific data
        function loadUserData() {
            if (!currentUser || !userData[currentUser]) {
                // Initialize with empty data if user doesn't have data yet
                userData[currentUser] = {
                    tasks: [],
                    completedTasks: [],
                    payments: [],
                    savedData: {}
                };
                localStorage.setItem('todoUserData', JSON.stringify(userData));
            }
        }

        // Get current user's data
        function getUserData() {
            return userData[currentUser];
        }

        // Update user's data
        function updateUserData() {
            localStorage.setItem('todoUserData', JSON.stringify(userData));
        }

        // Todo List Functionality
        let tasks = [];
        let completedTasks = [];
        let payments = [];

        // Load data for current user
        function loadUserData() {
            if (currentUser && userData[currentUser]) {
                tasks = userData[currentUser].tasks || [];
                completedTasks = userData[currentUser].completedTasks || [];
                payments = userData[currentUser].payments || [];
            } else {
                tasks = [];
                completedTasks = [];
                payments = [];
            }
        }

        // Render tasks
        function renderTasks() {
            const taskList = document.getElementById('taskList');
            const completedList = document.getElementById('completedList');
            
            taskList.innerHTML = '';
            completedList.innerHTML = '';
            
            if (tasks.length === 0) {
                taskList.innerHTML = `
                    <div class="empty-state">
                        <i class="fas fa-clipboard-list"></i>
                        <p>No tasks yet. Add one above!</p>
                    </div>
                `;
            } else {
                tasks.forEach((task, index) => {
                    const taskElement = createTaskElement(task, index, false);
                    taskList.appendChild(taskElement);
                });
            }
            
            if (completedTasks.length === 0) {
                completedList.innerHTML = `
                    <div class="empty-state">
                        <i class="fas fa-check-circle"></i>
                        <p>No completed tasks yet.</p>
                    </div>
                `;
                document.getElementById('completedTotal').style.display = 'none';
            } else {
                completedTasks.forEach((task, index) => {
                    const taskElement = createTaskElement(task, index, true);
                    completedList.appendChild(taskElement);
                });
                
                const completedTotal = completedTasks.reduce((sum, task) => sum + (task.price || 0), 0);
                document.getElementById('completedTotalValue').textContent = completedTotal;
                document.getElementById('completedTotal').style.display = 'block';
            }
        }

        // Create task element
        function createTaskElement(task, index, isCompleted) {
            const taskDiv = document.createElement('div');
            taskDiv.className = 'task';
            
            taskDiv.innerHTML = `
                <div class="task-content">
                    <input type="checkbox" ${isCompleted ? 'checked' : ''} 
                           onchange="toggleTask(${index}, ${isCompleted})" />
                    <div class="task-text ${isCompleted ? 'completed' : ''}">${task.text}</div>
                    ${task.price ? `<div class="task-price">₨${task.price}</div>` : ''}
                </div>
                <div class="actions">
                    ${!isCompleted ? `
                        <button class="edit-btn" onclick="editTask(${index})">
                            <i class="fas fa-edit"></i> Edit
                        </button>
                    ` : `
                        <button class="uncheck-btn" onclick="toggleTask(${index}, true)">
                            <i class="fas fa-undo"></i> Undo
                        </button>
                    `}
                    <button class="delete-btn" onclick="deleteTask(${index}, ${isCompleted})">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            `;
            
            return taskDiv;
        }

        // Add a new task
        function addTask() {
            const taskInput = document.getElementById('taskInput');
            const priceInput = document.getElementById('priceInput');
            
            const text = taskInput.value.trim();
            const price = parseInt(priceInput.value) || 0;
            
            if (!text) {
                alert('Please enter a task');
                return;
            }
            
            const newTask = {
                text,
                price,
                id: Date.now(),
                createdAt: new Date().toISOString()
            };
            
            tasks.push(newTask);
            updateUserData();
            renderTasks();
            updateStats();
            
            taskInput.value = '';
            priceInput.value = '';
            taskInput.focus();
        }

        // Toggle task completion
        function toggleTask(index, isCompleted) {
            if (isCompleted) {
                // Move from completed to active
                const task = completedTasks.splice(index, 1)[0];
                tasks.push(task);
            } else {
                // Move from active to completed
                const task = tasks.splice(index, 1)[0];
                completedTasks.push(task);
            }
            
            updateUserData();
            renderTasks();
            updateStats();
        }

        // Delete a task
        function deleteTask(index, isCompleted) {
            if (isCompleted) {
                completedTasks.splice(index, 1);
            } else {
                tasks.splice(index, 1);
            }
            
            updateUserData();
            renderTasks();
            updateStats();
        }

        // Edit a task - NEW FUNCTIONALITY
        function editTask(index) {
            const task = tasks[index];
            
            // Fill the input fields with task data
            document.getElementById('taskInput').value = task.text;
            document.getElementById('priceInput').value = task.price || 0;
            
            // Switch to edit mode
            isEditMode = true;
            currentEditIndex = index;
            
            // Hide Add button, show Save button
            document.getElementById('addBtn').style.display = 'none';
            document.getElementById('saveBtn').style.display = 'flex';
            
            // Focus on the task input
            document.getElementById('taskInput').focus();
        }

        // Save edited task - NEW FUNCTIONALITY
        function saveEditedTask() {
            const taskInput = document.getElementById('taskInput');
            const priceInput = document.getElementById('priceInput');
            
            const text = taskInput.value.trim();
            const price = parseInt(priceInput.value) || 0;
            
            if (!text) {
                alert('Please enter a task');
                return;
            }
            
            // Update the task
            tasks[currentEditIndex].text = text;
            tasks[currentEditIndex].price = price;
            
            // Exit edit mode
            exitEditMode();
            
            // Update UI
            updateUserData();
            renderTasks();
            updateStats();
        }

        // Exit edit mode - NEW FUNCTIONALITY
        function exitEditMode() {
            isEditMode = false;
            currentEditIndex = -1;
            
            // Clear input fields
            document.getElementById('taskInput').value = '';
            document.getElementById('priceInput').value = '';
            
            // Show Add button, hide Save button
            document.getElementById('addBtn').style.display = 'flex';
            document.getElementById('saveBtn').style.display = 'none';
        }

        // Clear all tasks
        function clearAllTasks() {
            if (confirm('Are you sure you want to clear all tasks?')) {
                tasks = [];
                completedTasks = [];
                updateUserData();
                renderTasks();
                updateStats();
            }
        }

        // Update statistics
        function updateStats() {
            const totalTasks = tasks.length + completedTasks.length;
            const totalPrice = tasks.reduce((sum, task) => sum + (task.price || 0), 0) + 
                              completedTasks.reduce((sum, task) => sum + (task.price || 0), 0);
            
            document.getElementById('totalTasks').textContent = totalTasks;
            document.getElementById('pendingTasks').textContent = tasks.length;
            document.getElementById('completedTasks').textContent = completedTasks.length;
            document.getElementById('totalPrice').textContent = `RS: ${totalPrice}`;
        }

        // Payment tracking
        function renderPayments() {
            const paymentList = document.getElementById('paymentList');
            paymentList.innerHTML = '';
            
            if (payments.length === 0) {
                paymentList.innerHTML = `
                    <div class="empty-state">
                        <i class="fas fa-money-bill-wave"></i>
                        <p>No payments recorded yet.</p>
                    </div>
                `;
            } else {
                payments.forEach((payment, index) => {
                    const paymentElement = document.createElement('div');
                    paymentElement.className = 'payment-item';
                    
                    const date = new Date(payment.date).toLocaleDateString();
                    
                    paymentElement.innerHTML = `
                        <div>
                            <div class="payment-amount">₨${payment.amount}</div>
                            <div class="payment-date">${date}</div>
                        </div>
                        <button class="delete-btn" onclick="deletePayment(${index})">
                            <i class="fas fa-trash"></i>
                        </button>
                    `;
                    
                    paymentList.appendChild(paymentElement);
                });
            }
        }

        // Add a payment
        function addPayment() {
            const paymentAmountInput = document.getElementById('paymentAmount');
            const amount = parseInt(paymentAmountInput.value);
            
            if (!amount || amount <= 0) {
                alert('Please enter a valid payment amount');
                return;
            }
            
            const newPayment = {
                amount,
                date: new Date().toISOString()
            };
            
            payments.push(newPayment);
            updateUserData();
            renderPayments();
            updateBalance();
            
            paymentAmountInput.value = '';
        }

        // Delete a payment
        function deletePayment(index) {
            payments.splice(index, 1);
            updateUserData();
            renderPayments();
            updateBalance();
        }

        // Update balance
        function updateBalance() {
            const balance = payments.reduce((sum, payment) => sum + payment.amount, 0);
            const balanceAmount = document.getElementById('balanceAmount');
            const balanceStatus = document.getElementById('balanceStatus');
            
            balanceAmount.textContent = `₨${balance}`;
            balanceAmount.className = 'balance-amount';
            
            if (balance > 0) {
                balanceAmount.classList.add('positive-balance');
                balanceStatus.textContent = 'Positive balance';
            } else if (balance < 0) {
                balanceAmount.classList.add('negative-balance');
                balanceStatus.textContent = 'Negative balance';
            } else {
                balanceAmount.classList.add('zero-balance');
                balanceStatus.textContent = 'Zero balance';
            }
        }

        // Tab switching
        function switchTab(tabName) {
            document.querySelectorAll('.tab').forEach(tab => tab.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
            
            document.querySelector(`.tab:nth-child(${tabName === 'tasks' ? 1 : tabName === 'advanced' ? 2 : 3})`).classList.add('active');
            document.getElementById(`${tabName}-tab`).classList.add('active');
        }

        // Theme toggle
        function toggleTheme() {
            document.body.classList.toggle('light-theme');
        }

        // Save data functionality
        function showSaveModal() {
            document.getElementById('saveModal').style.display = 'flex';
        }

        function closeSaveModal() {
            document.getElementById('saveModal').style.display = 'none';
            document.getElementById('saveName').value = '';
        }

        function saveData() {
            const saveName = document.getElementById('saveName').value.trim();
            
            if (!saveName) {
                alert('Please enter a name for your save');
                return;
            }
            
            const userData = getUserData();
            userData.savedData[saveName] = {
                tasks: [...tasks],
                completedTasks: [...completedTasks],
                payments: [...payments],
                savedAt: new Date().toISOString()
            };
            
            updateUserData();
            closeSaveModal();
            renderSavedDataList();
            alert('Data saved successfully!');
        }

        function renderSavedDataList() {
            const savedDataList = document.getElementById('savedDataList');
            const userData = getUserData();
            const savedData = userData.savedData || {};
            
            savedDataList.innerHTML = '';
            
            if (Object.keys(savedData).length === 0) {
                savedDataList.innerHTML = `
                    <div class="empty-state">
                        <i class="fas fa-save"></i>
                        <p>No saved data yet.</p>
                    </div>
                `;
            } else {
                Object.keys(savedData).forEach(saveName => {
                    const save = savedData[saveName];
                    const saveElement = document.createElement('div');
                    saveElement.className = 'saved-data-item';
                    
                    const date = new Date(save.savedAt).toLocaleString();
                    const taskCount = (save.tasks?.length || 0) + (save.completedTasks?.length || 0);
                    
                    saveElement.innerHTML = `
                        <div class="saved-data-info">
                            <div class="saved-data-name">${saveName}</div>
                            <div class="saved-data-details">
                                ${taskCount} tasks, ${save.payments?.length || 0} payments • ${date}
                            </div>
                        </div>
                        <div class="saved-data-actions">
                            <button class="load-data-btn" onclick="loadSavedData('${saveName}')">
                                <i class="fas fa-folder-open"></i> Load
                            </button>
                            <button class="delete-data-btn" onclick="deleteSavedData('${saveName}')">
                                <i class="fas fa-trash"></i> Delete
                            </button>
                        </div>
                    `;
                    
                    savedDataList.appendChild(saveElement);
                });
            }
        }

        function loadSavedData(saveName) {
            const userData = getUserData();
            const savedData = userData.savedData[saveName];
            
            if (!savedData) {
                alert('Saved data not found');
                return;
            }
            
            if (confirm(`Load data from "${saveName}"? This will replace your current data.`)) {
                tasks = [...(savedData.tasks || [])];
                completedTasks = [...(savedData.completedTasks || [])];
                payments = [...(savedData.payments || [])];
                
                updateUserData();
                renderTasks();
                updateStats();
                renderPayments();
                updateBalance();
                
                alert('Data loaded successfully!');
            }
        }

        function deleteSavedData(saveName) {
            if (confirm(`Delete saved data "${saveName}"?`)) {
                const userData = getUserData();
                delete userData.savedData[saveName];
                
                updateUserData();
                renderSavedDataList();
            }
        }

        // Initialize the app when the page loads
        window.onload = initApp;