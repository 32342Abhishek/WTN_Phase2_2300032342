export const DEPARTMENTS = ['CSE', 'ECE', 'IT', 'ME', 'CE'];
export function validateStudent(values) {
  const errors = {};
  if (!values.studentName?.trim()) errors.studentName = 'Student name is required.';
  if (!values.rollNumber?.trim()) errors.rollNumber = 'Roll number is required.';
  else if (!/^[A-Za-z0-9-]{4,12}$/.test(values.rollNumber.trim()))
    errors.rollNumber = 'Roll number must be 4-12 letters, digits or hyphens (e.g. CSE-101).';
  if (!values.email?.trim()) errors.email = 'Email is required.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim()))
    errors.email = 'Enter a valid email address.';
  if (!values.department) errors.department = 'Select a department.';
  if (!values.gender) errors.gender = 'Select a gender.';
  return errors;
}
