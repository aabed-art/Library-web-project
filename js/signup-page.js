(function () {
  Auth.redirectIfLoggedIn();
  const form = document.getElementById('signupForm'); if (!form) return;
  Validation.attachPasswordMatch(form); Validation.attachNonWhitespace(form);
  const usernameField = form.elements.username, emailField = form.elements.email;
  const checkUnique = () => { usernameField.setCustomValidity(Validation.uniqueUser('username', usernameField.value)); emailField.setCustomValidity(Validation.uniqueUser('email', emailField.value)); };
  [usernameField, emailField].forEach(field => { field.addEventListener('input', checkUnique); field.addEventListener('change', checkUnique); });
  form.addEventListener('submit', checkUnique);
  form.querySelectorAll('input[name="role"]').forEach(input => input.addEventListener('change', () => {
    document.getElementById('opt-user')?.classList.toggle('selected', input.value === 'user' && input.checked);
    document.getElementById('opt-admin')?.classList.toggle('selected', input.value === 'admin' && input.checked);
  }));
  form.addEventListener('submit', async event => {
    event.preventDefault(); Validation.trimTextFields(form);
    const username = Validation.clean(form.elements.username.value); const email = Validation.clean(form.elements.email.value).toLowerCase();
    const pass = form.elements.password.value; const role = form.querySelector('input[name="role"]:checked')?.value;
    const name = Validation.clean(form.elements.fullname?.value || username);
    checkUnique(); if (!form.reportValidity()) return;
    if (Validation.passwordsMatch(pass, form.elements['confirm-password'].value)) { form.elements['confirm-password'].setCustomValidity('Passwords do not match.'); form.reportValidity(); return; }
    const passwordHash = await hashPassword(pass);
    Storage.insert('users', { username, email, password: passwordHash, role, fullName: name });
    alert('Account created successfully. Please log in.'); location.href = 'loginPage.html';
  });
  async function hashPassword(value) { const bytes = new TextEncoder().encode(value); const digest = await crypto.subtle.digest('SHA-256', bytes); return [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, '0')).join(''); }
})();
