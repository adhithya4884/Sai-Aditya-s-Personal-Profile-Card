import { profileData } from './config.js';

// Photo Lightbox Zoom Modal handlers
window.openPhotoLightbox = function() {
  const modal = document.getElementById('photo-lightbox');
  if (modal) modal.classList.add('active');
};

window.closePhotoLightbox = function() {
  const modal = document.getElementById('photo-lightbox');
  if (modal) modal.classList.remove('active');
};

// Global Terminal Runners
window.runTerminalCmd = function(command) {
  if (!command) return;
  const body = document.getElementById('terminal-body');
  const input = document.getElementById('terminal-input');
  if (!body) return;

  const cmd = command.trim().toLowerCase();
  if (!cmd) return;

  if (cmd === 'clear') {
    body.innerHTML = `
      <div class="terminal-line">
        <span class="terminal-output" style="color: var(--accent-cyan);">Terminal reset. Type a command or click any chip!</span>
      </div>
    `;
    if (input) input.value = '';
    return;
  }

  if (cmd === 'pdf') {
    window.print();
  }

  // Render command line
  const commandLine = document.createElement('div');
  commandLine.className = 'terminal-line';
  commandLine.innerHTML = `<span class="terminal-prompt">aditya@malareddy-univ:~$</span> <span>${cmd}</span>`;
  body.appendChild(commandLine);

  // Render output line
  const outputLine = document.createElement('div');
  outputLine.className = 'terminal-line';
  const outputText = profileData.terminalCommands[cmd] || `command not found: '${cmd}'. Available commands: bio, education, skills, projects, internships, certs, contact, pdf, clear.`;
  outputLine.innerHTML = `<span class="terminal-output">${outputText}</span>`;
  body.appendChild(outputLine);

  body.scrollTop = body.scrollHeight;
  if (input) input.value = '';
};

window.handleTerminalInput = function() {
  const input = document.getElementById('terminal-input');
  if (input && input.value) {
    window.runTerminalCmd(input.value);
  }
};

function safeRun(fn, name) {
  try {
    fn();
  } catch (err) {
    console.error(`Error in ${name}:`, err);
  }
}

function initApp() {
  safeRun(initTheme, 'initTheme');
  safeRun(renderProfile, 'renderProfile');
  safeRun(renderMetrics, 'renderMetrics');
  safeRun(renderExperience, 'renderExperience');
  safeRun(renderEducationAndCertifications, 'renderEducationAndCertifications');
  safeRun(renderSkills, 'renderSkills');
  safeRun(() => renderProjects('all'), 'renderProjects');
  safeRun(setupTerminal, 'setupTerminal');
  safeRun(setupProjectFilters, 'setupProjectFilters');
  safeRun(setupContactModal, 'setupContactModal');
  safeRun(setupProjectModal, 'setupProjectModal');
  safeRun(setupPdfExport, 'setupPdfExport');
  safeRun(setupRichTooltips, 'setupRichTooltips');
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}

/* Theme Switcher */
function initTheme() {
  const themeToggleBtn = document.getElementById('theme-toggle-btn');
  const savedTheme = localStorage.getItem('saas-theme') || 'dark';
  document.documentElement.setAttribute('data-theme', savedTheme);
  updateThemeIcon(savedTheme);

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const currentTheme = document.documentElement.getAttribute('data-theme');
      const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', newTheme);
      localStorage.setItem('saas-theme', newTheme);
      updateThemeIcon(newTheme);
    });
  }
}

function updateThemeIcon(theme) {
  const iconElement = document.getElementById('theme-icon');
  if (iconElement) {
    iconElement.textContent = theme === 'dark' ? '☀️' : '🌙';
  }
}

/* Render Personal Profile Card & Hero Details */
function renderProfile() {
  const heroName = document.getElementById('hero-name');
  const heroBio = document.getElementById('hero-bio');
  const heroStatus = document.getElementById('hero-status');

  if (heroName) heroName.textContent = profileData.name;
  if (heroBio) heroBio.textContent = profileData.objective;
  if (heroStatus) heroStatus.textContent = profileData.status;

  const cardAvatar = document.getElementById('card-avatar');
  const cardName = document.getElementById('card-name');
  const cardHandle = document.getElementById('card-handle');
  const cardLocation = document.getElementById('card-location');
  const cardBio = document.getElementById('card-bio');

  if (cardAvatar) cardAvatar.src = profileData.avatar;
  if (cardName) cardName.textContent = profileData.name;
  if (cardHandle) cardHandle.textContent = profileData.handle;
  if (cardLocation) cardLocation.textContent = profileData.location;
  if (cardBio) cardBio.textContent = profileData.bio;

  // Render Skill Pills with Tooltip Data
  const pillsContainer = document.getElementById('profile-skill-pills-container');
  if (pillsContainer) {
    pillsContainer.innerHTML = profileData.skillPillsData.map(sp => `
      <span class="skill-pill has-tooltip" data-title="${sp.title}" data-body="${sp.desc}">${sp.name}</span>
    `).join('');
  }

  // Render Social Links
  const socialContainer = document.getElementById('social-links-container');
  if (socialContainer) {
    socialContainer.innerHTML = profileData.socials.map(s => `
      <a href="${s.url}" target="_blank" class="social-item has-tooltip" data-title="${s.tooltipTitle}" data-body="${s.tooltipBody}" data-icon="${s.icon}">
        ${getSocialIcon(s.icon)}
        <span>${s.name}</span>
      </a>
    `).join('');

    // Attach click events on email and phone social items
    socialContainer.querySelectorAll('.social-item').forEach(item => {
      item.addEventListener('click', (e) => {
        const iconType = item.getAttribute('data-icon');
        if (iconType === 'mail') {
          navigator.clipboard.writeText(profileData.email);
          showToast(`Email (${profileData.email}) copied to clipboard!`);
        } else if (iconType === 'phone') {
          navigator.clipboard.writeText(profileData.phone);
          showToast(`Phone number (${profileData.phone}) copied to clipboard! Calling...`);
        }
      });
    });
  }

  const emailBtn = document.getElementById('copy-email-btn');
  if (emailBtn) {
    emailBtn.addEventListener('click', () => {
      navigator.clipboard.writeText(profileData.email);
      showToast(`Email (${profileData.email}) copied to clipboard!`);
    });
  }
}

function getSocialIcon(iconType) {
  switch (iconType) {
    case 'github': return `<svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/></svg>`;
    case 'linkedin': return `<svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>`;
    case 'mail': return `<svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>`;
    case 'phone': return `<svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>`;
    default: return `<svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101"/></svg>`;
  }
}

/* Rich Floating Tooltip Popover System */
function setupRichTooltips() {
  const tooltip = document.getElementById('rich-tooltip');
  const tooltipTitle = document.getElementById('tooltip-title');
  const tooltipBody = document.getElementById('tooltip-body');

  if (!tooltip || !tooltipTitle || !tooltipBody) return;

  document.querySelectorAll('.has-tooltip').forEach(el => {
    el.addEventListener('mouseenter', (e) => {
      const title = el.getAttribute('data-title');
      const body = el.getAttribute('data-body');

      if (!title) return;

      tooltipTitle.textContent = title;
      tooltipBody.textContent = body || '';
      tooltip.classList.add('active');
    });

    el.addEventListener('mousemove', (e) => {
      const x = e.clientX + 15;
      const y = e.clientY + 15;
      tooltip.style.left = `${x}px`;
      tooltip.style.top = `${y}px`;
    });

    el.addEventListener('mouseleave', () => {
      tooltip.classList.remove('active');
    });
  });
}

/* Render Metrics */
function renderMetrics() {
  const container = document.getElementById('metrics-container');
  if (container) {
    container.innerHTML = profileData.metrics.map(m => `
      <div class="metric-card">
        <div class="metric-value gradient-text">${m.value}</div>
        <div class="metric-label">${m.label}</div>
        <div class="metric-change">${m.change}</div>
      </div>
    `).join('');
  }
}

/* Render Internships Experience */
function renderExperience() {
  const container = document.getElementById('experience-container');
  if (container) {
    container.innerHTML = profileData.internships.map(exp => `
      <div class="experience-card">
        <span class="exp-badge">${exp.duration}</span>
        <h3 class="exp-role">${exp.role}</h3>
        <div class="exp-company">${exp.company}</div>
        <ul class="exp-list">
          ${exp.details.map(d => `<li>${d}</li>`).join('')}
        </ul>
      </div>
    `).join('');
  }
}

/* Render Education & Certifications */
function renderEducationAndCertifications() {
  const eduContainer = document.getElementById('education-container');
  if (eduContainer) {
    eduContainer.innerHTML = profileData.education.map(edu => `
      <div class="edu-card">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.25rem;">
          <h4 class="edu-degree">${edu.degree}</h4>
          <span style="color: var(--text-muted); font-size: 0.82rem; font-weight: 600;">${edu.duration}</span>
        </div>
        <div class="edu-inst">${edu.institution}</div>
        <div class="edu-score">${edu.score}</div>
      </div>
    `).join('');
  }

  const certContainer = document.getElementById('certifications-container');
  if (certContainer) {
    certContainer.innerHTML = profileData.certifications.map(cert => `
      <div class="cert-card">
        <h4 style="font-size: 1.1rem; margin-bottom: 0.25rem; color: var(--text-primary);">${cert.title}</h4>
        <div style="color: var(--accent-violet); font-weight: 600; font-size: 0.88rem; margin-bottom: 0.4rem;">${cert.issuer}</div>
        <p style="color: var(--text-secondary); font-size: 0.88rem;">${cert.details}</p>
      </div>
    `).join('');
  }
}

/* Render Sidebar Master-Detail Technical Skills Matrix */
function renderSkills(activeCategoryIndex = 0) {
  const sidebarContainer = document.getElementById('skills-sidebar-nav');
  const detailContainer = document.getElementById('skills-detail-display');

  if (!sidebarContainer || !detailContainer) return;

  const categoryIcons = ["💻", "⚙️", "🗄️", "🧠"];

  // Render Sidebar Vertical Navigation List
  sidebarContainer.innerHTML = `
    <div class="skills-sidebar-title">Select Domain Tab</div>
    <button class="skills-sidebar-btn ${activeCategoryIndex === -1 ? 'active' : ''}" data-index="-1">
      <div style="display: flex; align-items: center; gap: 0.65rem;">
        <span>✨</span>
        <span>Complete Matrix Overview</span>
      </div>
      <span class="sidebar-btn-arrow">→</span>
    </button>
    ${profileData.skillsCategories.map((cat, idx) => `
      <button class="skills-sidebar-btn ${activeCategoryIndex === idx ? 'active' : ''}" data-index="${idx}">
        <div style="display: flex; align-items: center; gap: 0.65rem;">
          <span>${categoryIcons[idx] || '⚡'}</span>
          <span>${cat.category}</span>
        </div>
        <span class="sidebar-btn-arrow">→</span>
      </button>
    `).join('')}
  `;

  // Attach click listeners to sidebar buttons
  sidebarContainer.querySelectorAll('.skills-sidebar-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const idx = parseInt(e.currentTarget.getAttribute('data-index'), 10);
      renderSkills(idx);
    });
  });

  // Render Right Detail Panel
  if (activeCategoryIndex === -1) {
    // Complete Matrix Overview in 2x2 Equal Grid Layout
    detailContainer.innerHTML = `
      <div class="skills-complete-2x2-grid">
        ${profileData.skillsCategories.map((cat, catIdx) => `
          <div class="skills-category-card">
            <h4 class="category-title">
              <span style="color: var(--accent-cyan);">${categoryIcons[catIdx] || '⚡'}</span> ${cat.category}
            </h4>
            ${cat.skills.map(s => `
              <div class="skill-item">
                <div class="skill-info">
                  <div class="skill-name-badge">
                    <span>${s.name}</span>
                  </div>
                  <div style="display: flex; align-items: center; gap: 0.5rem;">
                    <span class="skill-exp">${s.experience}</span>
                    <span class="skill-pct-badge">${s.level}%</span>
                  </div>
                </div>
                <div class="skill-bar-bg">
                  <div class="skill-bar-fill" style="width: ${s.level}%;"></div>
                </div>
              </div>
            `).join('')}
          </div>
        `).join('')}
      </div>
    `;
  } else {
    // Single Selected Category Master-Detail View
    const selectedCat = profileData.skillsCategories[activeCategoryIndex] || profileData.skillsCategories[0];
    const avgScore = Math.round(selectedCat.skills.reduce((acc, curr) => acc + curr.level, 0) / selectedCat.skills.length);

    detailContainer.innerHTML = `
      <div class="skills-single-card">
        <div class="skills-single-header">
          <div>
            <h3 class="skills-single-title">
              <span style="color: var(--accent-cyan); font-size: 1.6rem;">${categoryIcons[activeCategoryIndex] || '⚡'}</span>
              <span>${selectedCat.category}</span>
            </h3>
            <p style="color: var(--text-secondary); font-size: 0.9rem; margin-top: 0.25rem;">
              Verified technical proficiency ratings & practical experience applications.
            </p>
          </div>
          <div style="text-align: right;">
            <span style="display: block; font-size: 0.78rem; color: var(--text-muted); font-weight: 600;">Domain Score</span>
            <span style="font-size: 1.5rem; font-weight: 800; color: var(--accent-cyan); font-family: var(--font-mono);">${avgScore}% Avg</span>
          </div>
        </div>

        <div class="skills-single-grid">
          ${selectedCat.skills.map(s => `
            <div class="skill-item" style="margin-bottom: 1.5rem;">
              <div class="skill-info" style="margin-bottom: 0.6rem;">
                <span style="font-weight: 700; font-size: 1rem; color: var(--text-primary);">${s.name}</span>
                <span class="skill-pct-badge" style="font-size: 0.85rem; padding: 0.2rem 0.65rem;">${s.level}%</span>
              </div>
              <div class="skill-bar-bg" style="height: 10px; margin-bottom: 0.4rem;">
                <div class="skill-bar-fill" style="width: ${s.level}%;"></div>
              </div>
              <div style="display: flex; justify-content: space-between; font-size: 0.82rem; color: var(--text-muted);">
                <span>Application Level</span>
                <span style="color: var(--accent-cyan); font-weight: 600;">${s.experience}</span>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }
}

/* Render Projects Grid */
function renderProjects(filter = 'all') {
  const container = document.getElementById('projects-container');
  if (!container) return;

  const filteredProjects = filter === 'all' 
    ? profileData.projects 
    : profileData.projects.filter(p => p.category === filter);

  container.innerHTML = filteredProjects.map(p => `
    <div class="project-card" data-id="${p.id}">
      <div class="project-image-wrapper">
        <img src="${p.image}" alt="${p.title}" class="project-image" />
      </div>
      <div class="project-content">
        <div class="project-header">
          <h3 class="project-title">${p.title}</h3>
          <span class="project-tagline">${p.tagline}</span>
        </div>
        <p class="project-description">${p.description}</p>
        <div class="project-tags">
          ${p.tags.map(t => `<span class="project-tag">${t}</span>`).join('')}
        </div>
        <div class="project-footer">
          <button class="btn-secondary btn-inspect-project" data-id="${p.id}">Inspect Specs</button>
          <div class="project-links">
            <a href="${p.github}" target="_blank" class="social-item" title="View Source"><svg width="14" height="14" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/></svg></a>
          </div>
        </div>
      </div>
    </div>
  `).join('');

  document.querySelectorAll('.btn-inspect-project').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const projectId = e.currentTarget.getAttribute('data-id');
      openProjectModal(projectId);
    });
  });
}

function setupProjectFilters() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      filterBtns.forEach(b => b.classList.remove('active'));
      e.currentTarget.classList.add('active');
      const category = e.currentTarget.getAttribute('data-filter');
      renderProjects(category);
    });
  });
}

function setupTerminal() {
  // Pre-run bio command automatically on startup
  window.runTerminalCmd('bio');
}

/* HTML to PDF Export Handler */
function setupPdfExport() {
  const navPdfBtn = document.getElementById('download-pdf-btn');
  const heroPdfBtn = document.getElementById('hero-download-pdf');

  const triggerPdf = () => {
    showToast("📄 Preparing ATS-friendly Printable PDF Resume...");
    setTimeout(() => {
      window.print();
    }, 500);
  };

  if (navPdfBtn) navPdfBtn.addEventListener('click', triggerPdf);
  if (heroPdfBtn) heroPdfBtn.addEventListener('click', triggerPdf);
}

/* Contact Modal & Toast */
function setupContactModal() {
  const modalBackdrop = document.getElementById('contact-modal');
  const openBtns = document.querySelectorAll('.open-contact-modal');
  const closeBtn = document.getElementById('close-contact-modal');
  const form = document.getElementById('contact-form');

  openBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      if (modalBackdrop) modalBackdrop.classList.add('active');
    });
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      if (modalBackdrop) modalBackdrop.classList.remove('active');
    });
  }

  if (modalBackdrop) {
    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) {
        modalBackdrop.classList.remove('active');
      }
    });
  }

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (modalBackdrop) modalBackdrop.classList.remove('active');
      form.reset();
      showToast("🚀 Message sent to Nagadapally Sai Aditya! Response will be sent shortly.");
    });
  }
}

/* Project Specs Modal */
function setupProjectModal() {
  const modalBackdrop = document.getElementById('project-modal');
  const closeBtn = document.getElementById('close-project-modal');

  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      if (modalBackdrop) modalBackdrop.classList.remove('active');
    });
  }

  if (modalBackdrop) {
    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) {
        modalBackdrop.classList.remove('active');
      }
    });
  }
}

function openProjectModal(projectId) {
  const project = profileData.projects.find(p => p.id === projectId);
  if (!project) return;

  const modalBackdrop = document.getElementById('project-modal');
  const title = document.getElementById('modal-project-title');
  const tagline = document.getElementById('modal-project-tagline');
  const desc = document.getElementById('modal-project-desc');
  const featuresList = document.getElementById('modal-project-features');

  if (title) title.textContent = project.title;
  if (tagline) tagline.textContent = project.tagline;
  if (desc) desc.textContent = project.details.architecture;
  if (featuresList) {
    featuresList.innerHTML = project.details.keyFeatures.map(f => `<li>⚡ ${f}</li>`).join('');
  }

  if (modalBackdrop) modalBackdrop.classList.add('active');
}

function showToast(message) {
  const toast = document.getElementById('toast');
  if (toast) {
    toast.querySelector('.toast-message').textContent = message;
    toast.classList.add('show');
    setTimeout(() => {
      toast.classList.remove('show');
    }, 4000);
  }
}
