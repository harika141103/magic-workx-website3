'use strict';

// Navigation: a progressively enhanced mobile menu and scroll-aware desktop links.
document.documentElement.classList.add('js');

const header = document.querySelector('.site-header');
const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('#site-menu');
const navLinks = [...nav.querySelectorAll('a[href^="#"]'), document.querySelector('.header-cta')];
const mobileQuery = window.matchMedia('(max-width: 900px)');
const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const sections = [...document.querySelectorAll('main section[id]')];
const contactSection = document.querySelector('#contact');

function setMenu(open, restoreFocus = false) {
  nav.classList.toggle('open', open);
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  if (restoreFocus) menuButton.focus();
}

menuButton.addEventListener('click', () => {
  setMenu(menuButton.getAttribute('aria-expanded') !== 'true');
});

nav.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (!link) return;
  if (mobileQuery.matches) {
    setMenu(false);
    const target = document.getElementById(link.hash.slice(1));
    if (target) {
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    }
  }
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) setMenu(false, true);
});
document.addEventListener('click', event => {
  if (!header.contains(event.target) && nav.classList.contains('open')) setMenu(false);
});
nav.addEventListener('focusout', event => {
  if (nav.classList.contains('open') && event.relatedTarget && !header.contains(event.relatedTarget)) setMenu(false);
});
mobileQuery.addEventListener('change', event => setMenu(false, event.matches && nav.contains(document.activeElement)));

let scrollUpdateQueued = false;
function updateNavigation() {
  const headerHeight = header.getBoundingClientRect().height;
  let active = '';
  sections.forEach(section => {
    if (section.getBoundingClientRect().top <= headerHeight + 92) active = '#' + section.id;
  });
  navLinks.forEach(link => {
    if ((link.hash === '#enquiry' ? '#contact' : link.hash) === active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });

  // The fixed chat button would compete with the enquiry form and contact links.
  const contact = contactSection.getBoundingClientRect();
  document.body.classList.toggle('contact-visible', contact.top < window.innerHeight - 100 && contact.bottom > headerHeight);
  const page = document.documentElement;
  const scrollable = Math.max(1, page.scrollHeight - window.innerHeight);
  const progress = Math.min(1, Math.max(0, window.scrollY / scrollable));
  header.style.setProperty('--page-progress', String(progress));
  scrollUpdateQueued = false;
}
function queueNavigationUpdate() {
  if (scrollUpdateQueued) return;
  scrollUpdateQueued = true;
  window.requestAnimationFrame(updateNavigation);
}
window.addEventListener('scroll', queueNavigationUpdate, { passive: true });
window.addEventListener('resize', queueNavigationUpdate, { passive: true });
window.addEventListener('hashchange', queueNavigationUpdate);
updateNavigation();

// Portfolio filters retain the original three concept projects.
const filters = [...document.querySelectorAll('[data-filter]')];
const projects = [...document.querySelectorAll('.project')];
const filterStatus = document.querySelector('#filter-status');
const portfolioGrid = document.querySelector('#portfolio-grid');

filters.forEach(button => button.addEventListener('click', () => {
  const category = button.dataset.filter;
  portfolioGrid.dataset.filtered = String(category !== 'all');
  filters.forEach(item => item.setAttribute('aria-pressed', String(item === button)));

  let count = 0;
  projects.forEach(project => {
    project.hidden = category !== 'all' && project.dataset.category !== category;
    if (!project.hidden) count += 1;
  });
  filterStatus.textContent = count + ' concept' + (count === 1 ? '' : 's') + ' shown.';
  portfolioGrid.dispatchEvent(new CustomEvent('conceptfilter'));
}));

// Concept previews are a native dialog for accessible keyboard and focus handling.
const dialog = document.querySelector('#concept-dialog');
const dialogImage = document.querySelector('#concept-image');
const conceptTitle = document.querySelector('#concept-title');
const conceptCategory = document.querySelector('#concept-category');
const conceptBrief = document.querySelector('#concept-brief');
const conceptDirection = document.querySelector('#concept-direction');
const conceptDeliverables = document.querySelector('#concept-deliverables');
const conceptEnquiry = document.querySelector('#concept-enquiry');
const closeConcept = dialog.querySelector('.dialog-close');
let lastConceptTrigger = null;

function openConcept(project, trigger) {
  const projectCopy = project.querySelector('.project-copy');
  const image = project.querySelector('.project-image');
  const serviceLink = projectCopy.querySelector('[data-service]');
  conceptTitle.textContent = projectCopy.querySelector('h3').textContent;
  conceptCategory.textContent = projectCopy.querySelector('.project-category').textContent;
  conceptBrief.textContent = projectCopy.querySelector('.brief').textContent;
  conceptDirection.textContent = projectCopy.querySelector('.direction').textContent;
  conceptDeliverables.textContent = projectCopy.querySelector('.deliverables').textContent;
  dialogImage.className = 'dialog-image ' + image.className;
  dialogImage.setAttribute('aria-label', image.getAttribute('aria-label'));
  conceptEnquiry.dataset.service = serviceLink.dataset.service;
  lastConceptTrigger = trigger;
  dialog.showModal();
  dialog.scrollTop = 0;
  document.body.classList.add('dialog-open');
  closeConcept.focus({ preventScroll: true });
}

function closeConceptDialog(restoreFocus = true) {
  // Restore focus synchronously for a consistent keyboard/touch experience.
  // The native close event can be deferred when the viewport is resized.
  const trigger = lastConceptTrigger;
  lastConceptTrigger = null;
  if (dialog.open) dialog.close();
  document.body.classList.remove('dialog-open');
  if (restoreFocus && trigger?.isConnected && !trigger.closest('[hidden]')) {
    trigger.focus({ preventScroll: true });
  }
}

if (typeof dialog.showModal === 'function') {
  document.documentElement.classList.add('concept-ready');
  projects.forEach(project => {
    const trigger = project.querySelector('.concept-open');
    trigger.addEventListener('click', () => openConcept(project, trigger));
  });
  closeConcept.addEventListener('click', () => closeConceptDialog());
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    closeConceptDialog();
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) closeConceptDialog();
  });
  dialog.addEventListener('close', () => {
    // An old close event should never affect a newly-opened dialog.
    if (!dialog.open && lastConceptTrigger) closeConceptDialog();
  });
}

// Enquiry: construct a text-only message locally. Never send it automatically.
const form = document.querySelector('#enquiry');
const nameField = form.elements.namedItem('name');
const businessField = form.elements.namedItem('business');
const messageField = form.elements.namedItem('message');
const service = form.elements.namedItem('service');
const preview = document.querySelector('#message-preview');
const previewTitle = document.querySelector('#preview-title');
const previewText = document.querySelector('#preview-text');
const waLink = document.querySelector('#whatsapp-link');
const status = document.querySelector('#form-status');
const prepareButton = document.querySelector('#prepare-enquiry');
const {whatsappBase, serviceHints, build} = MagicWorkxEnquiry;
const serviceContext = document.querySelector('#service-context');
const briefHint = document.querySelector('#brief-hint');
const enquiryTitle = document.querySelector('#enquiry-title');

function updateServiceContext(announce = false) {
  briefHint.textContent = serviceHints[service.value] || 'Share your goals, timeline or questions if you know them.';
  serviceContext.hidden = !service.value || !announce;
  serviceContext.textContent = announce && service.value ? 'Selected service: ' + service.value : '';
}

function resetPreview() {
  preview.hidden = true;
  previewText.textContent = '';
  waLink.href = whatsappBase;
  status.textContent = '';
}

function selectService(value) {
  if (![...service.options].some(option => option.value === value)) return;
  service.value = value;
  service.setCustomValidity('');
  resetPreview();
  updateServiceContext(true);
}

document.addEventListener('click', event => {
  const link = event.target.closest('a[data-service]');
  if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  selectService(link.dataset.service);
  if (link === conceptEnquiry) {
    closeConceptDialog(false);
  }
  // Let the native anchor update the URL and scroll; focus gives keyboard users context.
  enquiryTitle.focus({preventScroll: true});
});

function fieldEdited(event) {
  if (typeof event.target.setCustomValidity === 'function') event.target.setCustomValidity('');
  resetPreview();
  if (event.target === service) updateServiceContext(true);
}
form.addEventListener('input', fieldEdited);
form.addEventListener('change', fieldEdited);

form.addEventListener('submit', event => {
  event.preventDefault();
  const name = nameField.value.trim();
  const business = businessField.value.trim();
  const selection = service.value;
  const message = messageField.value.trim();

  nameField.setCustomValidity(name ? '' : 'Please enter your name.');
  service.setCustomValidity(selection ? '' : 'Please choose a service.');
  messageField.setCustomValidity(message ? '' : 'Please tell us a little about your project.');
  if (!form.reportValidity()) return;

  const prepared = build({name, business, service: selection, message});
  if (!prepared) {
    status.textContent = 'Please check the required fields before continuing.';
    return;
  }

  previewText.textContent = prepared.text;
  waLink.href = prepared.href;
  preview.hidden = false;
  status.textContent = 'Your message is ready to review. Nothing has been sent.';
  previewTitle.focus({ preventScroll: true });
  preview.scrollIntoView({ behavior: motionQuery.matches ? 'instant' : 'smooth', block: 'nearest' });
});
prepareButton.disabled = false;
updateServiceContext();

document.querySelector('#edit-details').addEventListener('click', () => {
  resetPreview();
  messageField.focus({preventScroll: true});
  messageField.scrollIntoView({behavior: motionQuery.matches ? 'instant' : 'smooth', block: 'center'});
});

document.querySelector('#copy-message').addEventListener('click', async () => {
  try {
    if (!navigator.clipboard?.writeText) throw new Error('Clipboard not available');
    await navigator.clipboard.writeText(previewText.textContent);
    status.textContent = 'Message copied.';
  } catch {
    const selection = window.getSelection();
    if (selection) {
      const range = document.createRange();
      range.selectNodeContents(previewText);
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = 'Message selected. Use your device’s Copy command.';
    } else {
      status.textContent = 'Please select and copy the message above.';
    }
  }
});

document.querySelector('#year').textContent = String(new Date().getFullYear());
