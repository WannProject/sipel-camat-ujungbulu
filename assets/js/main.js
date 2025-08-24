// SIPEL - Sistem Informasi Pelayanan Umum
// Main JavaScript file for common functionality

// DOM Content Loaded
document.addEventListener("DOMContentLoaded", function () {
  // Initialize components
  initializeComponents();

  // Setup event listeners
  setupEventListeners();

  // Initialize tooltips if Bootstrap is available
  if (typeof bootstrap !== "undefined") {
    initializeTooltips();
  }
});

// Initialize common components
function initializeComponents() {
  // Auto-hide alerts after 5 seconds
  const alerts = document.querySelectorAll(".alert");
  alerts.forEach((alert) => {
    if (!alert.classList.contains("alert-permanent")) {
      setTimeout(() => {
        hideAlert(alert);
      }, 5000);
    }
  });

  // Initialize custom select dropdowns
  initializeCustomSelects();

  // Initialize form validation
  initializeFormValidation();

  // Initialize data tables
  initializeDataTables();
}

// Setup global event listeners
function setupEventListeners() {
  // Sidebar toggle for mobile
  const sidebarToggle = document.getElementById("sidebarToggle");
  if (sidebarToggle) {
    sidebarToggle.addEventListener("click", toggleSidebar);
  }

  // Search functionality
  const searchInputs = document.querySelectorAll("[data-search]");
  searchInputs.forEach((input) => {
    input.addEventListener("input", handleSearch);
  });

  // Form submission handling
  const forms = document.querySelectorAll("form[data-submit]");
  forms.forEach((form) => {
    form.addEventListener("submit", handleFormSubmit);
  });

  // Confirmation dialogs
  const confirmButtons = document.querySelectorAll("[data-confirm]");
  confirmButtons.forEach((button) => {
    button.addEventListener("click", handleConfirmAction);
  });

  // Auto-save functionality
  const autoSaveInputs = document.querySelectorAll("[data-autosave]");
  autoSaveInputs.forEach((input) => {
    input.addEventListener("input", debounce(handleAutoSave, 1000));
  });
}

// Initialize Bootstrap tooltips
function initializeTooltips() {
  const tooltips = document.querySelectorAll('[data-bs-toggle="tooltip"]');
  tooltips.forEach((tooltip) => {
    new bootstrap.Tooltip(tooltip);
  });
}

// Initialize custom select dropdowns
function initializeCustomSelects() {
  const customSelects = document.querySelectorAll(".custom-select");
  customSelects.forEach((select) => {
    // Add custom select functionality here
    select.addEventListener("change", function () {
      this.classList.add("has-value");
    });
  });
}

// Initialize form validation
function initializeFormValidation() {
  const forms = document.querySelectorAll(".needs-validation");
  forms.forEach((form) => {
    form.addEventListener("submit", function (event) {
      if (!form.checkValidity()) {
        event.preventDefault();
        event.stopPropagation();
      }
      form.classList.add("was-validated");
    });
  });
}

// Initialize data tables
function initializeDataTables() {
  const tables = document.querySelectorAll(".data-table");
  tables.forEach((table) => {
    // Add sorting functionality
    const headers = table.querySelectorAll("th[data-sort]");
    headers.forEach((header) => {
      header.addEventListener("click", () => sortTable(table, header));
    });
  });
}

// Sidebar toggle function
function toggleSidebar() {
  const sidebar = document.querySelector(".sidebar");
  const mainContent = document.querySelector(".main-content");

  if (sidebar && mainContent) {
    sidebar.classList.toggle("show");
    mainContent.classList.toggle("sidebar-open");
  }
}

// Search functionality
function handleSearch(event) {
  const searchTerm = event.target.value.toLowerCase();
  const targetSelector = event.target.dataset.search;
  const items = document.querySelectorAll(targetSelector);

  items.forEach((item) => {
    const text = item.textContent.toLowerCase();
    if (text.includes(searchTerm)) {
      item.style.display = "";
    } else {
      item.style.display = "none";
    }
  });
}

// Form submission handling
function handleFormSubmit(event) {
  const form = event.target;
  const submitType = form.dataset.submit;

  // Show loading state
  const submitButton = form.querySelector('[type="submit"]');
  if (submitButton) {
    showLoadingState(submitButton);
  }

  // Handle different submit types
  switch (submitType) {
    case "ajax":
      event.preventDefault();
      submitFormAjax(form);
      break;
    case "confirm":
      if (!confirm("Apakah Anda yakin ingin melanjutkan?")) {
        event.preventDefault();
      }
      break;
  }
}

// Confirmation action handling
function handleConfirmAction(event) {
  const message = event.target.dataset.confirm;
  if (!confirm(message || "Apakah Anda yakin?")) {
    event.preventDefault();
  }
}

// Auto-save functionality
function handleAutoSave(event) {
  const input = event.target;
  const form = input.closest("form");

  if (form) {
    const formData = new FormData(form);
    // Save to localStorage or send to server
    localStorage.setItem(
      `autosave_${form.id}`,
      JSON.stringify(Object.fromEntries(formData))
    );
    showNotification("Data tersimpan otomatis", "success");
  }
}

// Submit form via AJAX
function submitFormAjax(form) {
  const formData = new FormData(form);
  const url = form.action || window.location.href;

  fetch(url, {
    method: "POST",
    body: formData,
  })
    .then((response) => response.json())
    .then((data) => {
      if (data.success) {
        showNotification(data.message || "Data berhasil disimpan", "success");
      } else {
        showNotification(data.message || "Terjadi kesalahan", "error");
      }
    })
    .catch((error) => {
      showNotification("Terjadi kesalahan jaringan", "error");
    })
    .finally(() => {
      const submitButton = form.querySelector('[type="submit"]');
      if (submitButton) {
        hideLoadingState(submitButton);
      }
    });
}

// Show loading state on button
function showLoadingState(button) {
  button.disabled = true;
  button.dataset.originalText = button.innerHTML;
  button.innerHTML =
    '<span class="spinner-border spinner-border-sm me-2"></span>Loading...';
}

// Hide loading state on button
function hideLoadingState(button) {
  button.disabled = false;
  button.innerHTML = button.dataset.originalText || "Submit";
}

// Show notification
function showNotification(message, type = "info") {
  const notification = document.createElement("div");
  notification.className = `alert alert-${type} alert-dismissible fade show position-fixed`;
  notification.style.cssText =
    "top: 20px; right: 20px; z-index: 9999; min-width: 300px;";
  notification.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;

  document.body.appendChild(notification);

  // Auto-hide after 5 seconds
  setTimeout(() => {
    hideAlert(notification);
  }, 5000);
}

// Hide alert
function hideAlert(alert) {
  if (alert && typeof bootstrap !== "undefined") {
    const bsAlert = bootstrap.Alert.getOrCreateInstance(alert);
    bsAlert.close();
  } else if (alert) {
    alert.style.opacity = "0";
    setTimeout(() => {
      alert.remove();
    }, 300);
  }
}

// Sort table
function sortTable(table, header) {
  const columnIndex = Array.from(header.parentNode.children).indexOf(header);
  const tbody = table.querySelector("tbody");
  const rows = Array.from(tbody.querySelectorAll("tr"));
  const isAscending = !header.classList.contains("sort-asc");

  // Clear other headers
  table.querySelectorAll("th").forEach((th) => {
    th.classList.remove("sort-asc", "sort-desc");
  });

  // Set current header
  header.classList.add(isAscending ? "sort-asc" : "sort-desc");

  // Sort rows
  rows.sort((a, b) => {
    const aText = a.children[columnIndex].textContent.trim();
    const bText = b.children[columnIndex].textContent.trim();

    // Try to parse as number
    const aNum = parseFloat(aText);
    const bNum = parseFloat(bText);

    if (!isNaN(aNum) && !isNaN(bNum)) {
      return isAscending ? aNum - bNum : bNum - aNum;
    }

    // Sort as string
    return isAscending
      ? aText.localeCompare(bText)
      : bText.localeCompare(aText);
  });

  // Append sorted rows
  rows.forEach((row) => tbody.appendChild(row));
}

// Debounce function
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

// Format currency
function formatCurrency(amount) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
  }).format(amount);
}

// Format date
function formatDate(date, options = {}) {
  const defaultOptions = {
    year: "numeric",
    month: "long",
    day: "numeric",
  };

  return new Intl.DateTimeFormat("id-ID", {
    ...defaultOptions,
    ...options,
  }).format(new Date(date));
}

// Validate NIK (Indonesian ID number)
function validateNIK(nik) {
  // NIK should be 16 digits
  if (!/^\d{16}$/.test(nik)) {
    return false;
  }

  // Additional validation logic can be added here
  return true;
}

// Validate email
function validateEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// Validate phone number (Indonesian format)
function validatePhone(phone) {
  const phoneRegex = /^(\+62|62|0)8[1-9][0-9]{6,9}$/;
  return phoneRegex.test(phone.replace(/\s|-/g, ""));
}

// Export functions for use in other scripts
window.SIPEL = {
  showNotification,
  hideAlert,
  formatCurrency,
  formatDate,
  validateNIK,
  validateEmail,
  validatePhone,
  debounce,
};

// Print functionality
function printDocument() {
  window.print();
}

// Export data functionality
function exportToCSV(tableId, filename = "data.csv") {
  const table = document.getElementById(tableId);
  if (!table) return;

  const rows = table.querySelectorAll("tr");
  const csvData = [];

  rows.forEach((row) => {
    const cols = row.querySelectorAll("td, th");
    const rowData = Array.from(cols).map((col) => col.textContent.trim());
    csvData.push(rowData.join(","));
  });

  const csvContent = csvData.join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");

  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}

// Status update functionality
function updateStatus(id, status, callback) {
  fetch("/api/update-status", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ id, status }),
  })
    .then((response) => response.json())
    .then((data) => {
      if (data.success) {
        showNotification("Status berhasil diperbarui", "success");
        if (callback) callback(data);
      } else {
        showNotification("Gagal memperbarui status", "error");
      }
    })
    .catch((error) => {
      showNotification("Terjadi kesalahan jaringan", "error");
    });
}

// File upload handling
function handleFileUpload(input, options = {}) {
  const files = input.files;
  const maxSize = options.maxSize || 5 * 1024 * 1024; // 5MB default
  const allowedTypes = options.allowedTypes || [
    "image/jpeg",
    "image/png",
    "application/pdf",
  ];

  for (let file of files) {
    if (file.size > maxSize) {
      showNotification(
        `File ${file.name} terlalu besar. Maksimal ${maxSize / 1024 / 1024}MB`,
        "error"
      );
      input.value = "";
      return false;
    }

    if (!allowedTypes.includes(file.type)) {
      showNotification(`Tipe file ${file.name} tidak diizinkan`, "error");
      input.value = "";
      return false;
    }
  }

  return true;
}

// Initialize file upload handlers
document.addEventListener("DOMContentLoaded", function () {
  const fileInputs = document.querySelectorAll('input[type="file"]');
  fileInputs.forEach((input) => {
    input.addEventListener("change", function () {
      handleFileUpload(this);
    });
  });
});
