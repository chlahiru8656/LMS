const registrationRoles = [
  'student',
  'course_coordinator',
  'instructor',
  'lab_incharge',
  'lab_to',
  'lab_assistant'
];

function requestedRegistrationRole(role) {
  if (role == null || role === '') return 'student';
  return registrationRoles.includes(role) ? role : null;
}

function isStrongPassword(password) {
  return typeof password === 'string' &&
    password.length >= 8 &&
    /[a-z]/.test(password) &&
    /[A-Z]/.test(password) &&
    /\d/.test(password) &&
    /[^A-Za-z0-9\s]/.test(password);
}

module.exports = { requestedRegistrationRole, isStrongPassword };
