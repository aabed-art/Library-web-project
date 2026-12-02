const Validation = (() => {
  const clean = value => String(value ?? '').trim();
  function uniqueUser(field, value) {
    const key = field === 'username' ? 'username' : 'email';
    const normalized = clean(value).toLowerCase();
    const exists = Storage.find('users', user => String(user[key] || '').trim().toLowerCase() === normalized).length > 0;
    return exists ? `${field === 'username' ? 'Username' : 'Email'} is already registered.` : '';
  }
  function passwordsMatch(password, confirmation) { return clean(password) === clean(confirmation) ? '' : 'Passwords do not match.'; }
  function attachPasswordMatch(form) {
    const pass = form.querySelector('[name="password"]'); const confirm = form.querySelector('[name="confirm-password"]');
    if (!pass || !confirm) return;
    const check = () => confirm.setCustomValidity(passwordsMatch(pass.value, confirm.value));
    pass.addEventListener('input', check); pass.addEventListener('change', check); confirm.addEventListener('input', check); confirm.addEventListener('change', check); form.addEventListener('submit', check);
  }
  function attachNonWhitespace(form) {
    const fields = [...form.querySelectorAll('input[type="text"], input[type="email"], textarea')];
    const check = field => {
      const hasValue = field.value.length > 0;
      field.setCustomValidity(hasValue && !clean(field.value) ? 'This field cannot contain only spaces.' : '');
    };
    fields.forEach(field => { field.addEventListener('input', () => check(field)); field.addEventListener('change', () => check(field)); });
    form.addEventListener('submit', () => fields.forEach(check));
  }
  function trimTextFields(form) { form.querySelectorAll('input[type="text"], input[type="email"], textarea').forEach(field => { field.value = clean(field.value); }); }
  return { clean, uniqueUser, passwordsMatch, attachPasswordMatch, attachNonWhitespace, trimTextFields };
})();
