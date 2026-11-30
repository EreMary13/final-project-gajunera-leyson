const sidebar = document.querySelector('#sidebar');
const mainContent = document.querySelector('#mainContent');
const footer = document.querySelector('.sidebar-footer');
const 

const toggleButton = document.querySelector('#toggleSidebar');
toggleButton.addEventListener('click', () => {
  sidebar.classList.toggle('collapsed');
});

const logoutButton = document.querySelector('#logoutButton');
logoutButton.addEventListener('click', () => {
  // Clear the saved login timestamp from localStorage
  localStorage.removeItem('spots_last_login');
});

const currentDate = new Date();
// Save the current timestamp to localStorage
localStorage.setItem('spots_last_login', currentDate.toISOString());    

document.addEventListener('DOMContentLoaded', () => {
  const dateElement = document.getElementById('lastLoginDate');
  const timeElement = document.getElementById('lastLoginTime');

  // Retrieve the saved login timestamp from localStorage
  const savedLastLogin = localStorage.getItem('spots_last_login');

  if (savedLastLogin) {
    const loginDate = new Date(savedLastLogin);

    // Format Date: e.g., "November 13, 2026"
    dateElement.textContent = loginDate.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });

    // Format Time: e.g., "4:00 PM"
    timeElement.textContent = loginDate.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  } else {
    dateElement.textContent = 'First Session';
    timeElement.textContent = '';
  }
});