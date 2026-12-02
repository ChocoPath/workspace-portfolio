// Builds a mailto: link for the site's message forms (Contact panel, the Mac's Mail app).
export function mailtoHref(to, { name, email, subject, message }) {
  const subj = subject || `Message from ${name}`;
  const body = `${message}\n\n${name} <${email}>`;
  return `mailto:${to}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}`;
}
