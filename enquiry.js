'use strict';

// Pure helpers, shared by the browser flow and automated regression tests.
const MagicWorkxEnquiry = (() => {
  const whatsappBase = 'https://wa.me/917093432005';
  const services = Object.freeze([
    'Digital Marketing', 'Design & Branding', 'Websites & Technology',
    'Career Development', 'Staffing for Companies', 'Surprise Events & Gifts',
    'Other / Not sure yet'
  ]);
  const serviceHints = Object.freeze({
    'Digital Marketing': 'Which channels, audience or campaign goals do you have in mind?',
    'Design & Branding': 'Tell us about your brand and the design materials you need.',
    'Websites & Technology': 'What should your website do? Share the pages or features you need.',
    'Career Development': 'Tell us about your experience and the next career step you have in mind.',
    'Staffing for Companies': 'What roles, skills or hiring requirements are you looking for?',
    'Surprise Events & Gifts': 'Tell us the occasion, date and kind of surprise you have in mind.',
    'Other / Not sure yet': 'Share your goals, timeline or questions if you know them.'
  });
  function build({name, business = '', service, message}) {
    const clean = {name: name.trim(), business: business.trim(), service, message: message.trim()};
    if (!clean.name || !services.includes(service) || !clean.message) return null;
    const text = [
      'Hi Magic Workx! I would like to make an enquiry.',
      'Name: ' + clean.name,
      clean.business ? 'Business: ' + clean.business : '',
      'Service: ' + clean.service,
      'Details: ' + clean.message,
    ].filter(Boolean).join('\n');
    return {text, href: whatsappBase + '?text=' + encodeURIComponent(text)};
  }
  return Object.freeze({whatsappBase, services, serviceHints, build});
})();
if (typeof module === 'object' && module.exports) module.exports = MagicWorkxEnquiry;
