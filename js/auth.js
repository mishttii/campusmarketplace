// Authentication functions
class AuthManager {
  constructor() {
    this.users = JSON.parse(localStorage.getItem("users")) || [];
    this.currentUser = JSON.parse(localStorage.getItem("currentUser")) || null;
  }

  // Register new user
  register(email, password, name, role) {
    if (this.users.find(u => u.email === email)) {
      return { success: false, message: "Email already registered" };
    }

    const newUser = {
      id: Date.now(),
      email,
      password, // Note: In production, never store plain passwords
      name,
      role, // 'student' or 'organizer'
      registeredEvents: [],
      createdEvents: [],
      createdAt: new Date().toISOString()
    };

    this.users.push(newUser);
    localStorage.setItem("users", JSON.stringify(this.users));
    return { success: true, message: "Registration successful", user: newUser };
  }

  // Login user
  login(email, password, role) {
    const user = this.users.find(u => u.email === email && u.role === role);
    
    if (!user) {
      return { success: false, message: "Invalid credentials" };
    }

    if (user.password !== password) {
      return { success: false, message: "Invalid password" };
    }

    this.currentUser = user;
    localStorage.setItem("currentUser", JSON.stringify(user));
    localStorage.setItem("userRole", role);
    localStorage.setItem("userEmail", email);
    localStorage.setItem("userId", user.id);

    return { success: true, message: "Login successful", user };
  }

  // Quick login (used from homepage)
  quickLogin(email, role) {
    let user = this.users.find(u => u.email === email && u.role === role);
    
    if (!user) {
      // Auto-create user if doesn't exist
      user = {
        id: Date.now(),
        email,
        name: email.split('@')[0],
        role,
        registeredEvents: [],
        createdEvents: [],
        createdAt: new Date().toISOString()
      };
      this.users.push(user);
      localStorage.setItem("users", JSON.stringify(this.users));
    }

    this.currentUser = user;
    localStorage.setItem("currentUser", JSON.stringify(user));
    localStorage.setItem("userRole", role);
    localStorage.setItem("userEmail", email);
    localStorage.setItem("userId", user.id);

    return { success: true, user };
  }

  // Logout user
  logout() {
    this.currentUser = null;
    localStorage.removeItem("currentUser");
    localStorage.removeItem("userRole");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("userId");
  }

  // Get current user
  getCurrentUser() {
    return this.currentUser || JSON.parse(localStorage.getItem("currentUser"));
  }

  // Check if user is authenticated
  isAuthenticated() {
    return !!this.getCurrentUser();
  }

  // Update user profile
  updateProfile(userId, updates) {
    const userIndex = this.users.findIndex(u => u.id === userId);
    if (userIndex !== -1) {
      this.users[userIndex] = { ...this.users[userIndex], ...updates };
      localStorage.setItem("users", JSON.stringify(this.users));
      
      if (this.currentUser.id === userId) {
        this.currentUser = this.users[userIndex];
        localStorage.setItem("currentUser", JSON.stringify(this.currentUser));
      }
      return true;
    }
    return false;
  }

  // Register user for event
  registerForEvent(userId, eventId) {
    const user = this.users.find(u => u.id === userId);
    if (user && !user.registeredEvents.includes(eventId)) {
      user.registeredEvents.push(eventId);
      localStorage.setItem("users", JSON.stringify(this.users));
      return true;
    }
    return false;
  }

  // Get user's registered events
  getUserRegisteredEvents(userId) {
    const user = this.users.find(u => u.id === userId);
    return user ? user.registeredEvents : [];
  }
}

// Initialize auth manager
const auth = new AuthManager();

// ===== PUBLIC NAVIGATION FUNCTIONS =====

// Navigate to login modal (from homepage)
function goToLogin() {
  showLoginModal();
}

// Navigate to create event (from homepage)
function goToCreateEvent() {
  showLoginModal("organizer");
}

// Browse district and login
function browseDistrict(district) {
  localStorage.setItem("selectedDistrict", district);
  showLoginModal();
}

// Logout user
function logout() {
  auth.logout();
  window.location.href = "index.html";
}

// ===== LEGACY FUNCTIONS FOR COMPATIBILITY =====

// Login from dashboard or other pages
function login() {
  const collegeIdInput = document.getElementById("collegeId");
  const emailInput = document.getElementById("email");
  const roleSelect = document.getElementById("role");
  
  if (collegeIdInput && emailInput && roleSelect) {
    const collegeId = collegeIdInput.value.trim();
    const email = emailInput.value.trim();
    const role = roleSelect.value;
    
    if (!collegeId) {
      alert("Please enter your College ID");
      return;
    }

    if (!email) {
      alert("Please enter your email");
      return;
    }

    const result = auth.quickLogin(collegeId, email, role);
    if (result.success) {
      window.location.href = "dashboard.html";
    } else {
      alert(result.message);
    }
  }
}

// Show login modal
function showLoginModal(forceRole = null) {
  // Remove existing modal if any
  const existingModal = document.getElementById("loginModal");
  if (existingModal) {
    existingModal.remove();
  }

  const modal = document.createElement("div");
  modal.id = "loginModal";
  modal.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
  `;

  const form = document.createElement("div");
  form.style.cssText = `
    background: white;
    padding: 40px;
    border-radius: 12px;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
    max-width: 400px;
    width: 90%;
  `;

  form.innerHTML = `
    <h2 style="margin-top: 0; color: #1a73e8; margin-bottom: 24px; text-align: center;">Sign In</h2>
    <div style="margin-bottom: 16px;">
      <label style="display: block; margin-bottom: 8px; color: #333; font-weight: 500;">College ID</label>
      <input type="text" id="loginCollegeId" placeholder="e.g., 2024CS001" style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 6px; font-size: 14px; box-sizing: border-box;">
    </div>
    <div style="margin-bottom: 16px;">
      <label style="display: block; margin-bottom: 8px; color: #333; font-weight: 500;">College Email</label>
      <input type="email" id="loginEmail" placeholder="your.email@college.edu" style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 6px; font-size: 14px; box-sizing: border-box;">
    </div>
    <div style="margin-bottom: 24px;">
      <label style="display: block; margin-bottom: 8px; color: #333; font-weight: 500;">Role</label>
      <select id="loginRole" style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 6px; font-size: 14px; box-sizing: border-box;" ${forceRole ? 'disabled' : ''}>
        <option value="student" ${forceRole === 'organizer' ? '' : 'selected'}>Student</option>
        <option value="organizer" ${forceRole === 'organizer' ? 'selected' : ''}>Event Organizer</option>
      </select>
    </div>
    <button onclick="handleLoginSubmit()" style="width: 100%; padding: 12px; background: #1a73e8; color: white; border: none; border-radius: 6px; font-size: 16px; font-weight: 600; cursor: pointer; margin-bottom: 12px;">
      Sign In
    </button>
    <button onclick="closeLoginModal()" style="width: 100%; padding: 12px; background: #f0f0f0; color: #333; border: none; border-radius: 6px; font-size: 16px; font-weight: 600; cursor: pointer;">
      Cancel
    </button>
  `;

  modal.appendChild(form);
  modal.onclick = (e) => {
    if (e.target === modal) closeLoginModal();
  };

  document.body.appendChild(modal);

  // Focus on college ID input
  setTimeout(() => {
    document.getElementById("loginCollegeId").focus();
  }, 100);
}

// Handle login form submission
function handleLoginSubmit() {
  const collegeId = document.getElementById("loginCollegeId").value.trim();
  const email = document.getElementById("loginEmail").value.trim();
  const role = document.getElementById("loginRole").value;

  if (!collegeId) {
    alert("Please enter your College ID");
    return;
  }

  if (!email) {
    alert("Please enter your email");
    return;
  }

  const result = auth.quickLogin(collegeId, email, role);
  if (result.success) {
    closeLoginModal();
    window.location.href = "dashboard.html";
  } else {
    alert(result.message);
  }
}

// Close login modal
function closeLoginModal() {
  const modal = document.getElementById("loginModal");
  if (modal) {
    modal.remove();
  }
}

// Register for event
function register() {
  const currentUser = auth.getCurrentUser();
  if (!currentUser) {
    alert("Please login first");
    window.location.href = "index.html";
    return;
  }

  const eventId = parseInt(localStorage.getItem("eventId"));
  if (eventId && events) {
    const event = events.find(e => e.id === eventId);
    if (event) {
      auth.registerForEvent(currentUser.id, eventId);
      alert("🎉 Successfully registered for " + event.title + "!");
    }
  }
}

// Go back to previous page
function goBack() {
  window.history.back();
}

// ===== PAGE INITIALIZATION =====

// Check authentication on page load
function checkAuth() {
  const currentUser = auth.getCurrentUser();
  const currentPath = window.location.pathname.split('/').pop();
  const publicPages = ['index.html', 'index.htm', ''];
  
  // Allow access to public pages without auth
  if (publicPages.includes(currentPath)) {
    return;
  }

  // For protected pages, you can optionally redirect to login
  // if (!currentUser) {
  //   window.location.href = "index.html";
  // }
}

// Initialize on page load
if (document.readyState === 'loading') {
  document.addEventListener("DOMContentLoaded", checkAuth);
} else {
  checkAuth();
}
