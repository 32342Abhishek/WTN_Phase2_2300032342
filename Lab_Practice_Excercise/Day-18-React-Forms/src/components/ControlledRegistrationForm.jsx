import { useState } from 'react';
import FormField from './FormField.jsx';
import { DEPARTMENTS, validateStudent } from './validation.js';
const EMPTY = { studentName: '', rollNumber: '', email: '', department: '', gender: '' };
export default function ControlledRegistrationForm({ onSubmit }) {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const change = (e) => setValues({ ...values, [e.target.name]: e.target.value });
  const submit = (e) => { e.preventDefault();
    const errs = validateStudent(values); setErrors(errs);
    if (Object.keys(errs).length === 0) { onSubmit({ ...values, source: 'Controlled form' }); setValues(EMPTY); } };
  return (<section className="card"><h2>Student Registration - Controlled components</h2>
    <p className="muted">Every input value is held in React state.</p>
    <form onSubmit={submit} noValidate>
      <FormField label="Student Name" error={errors.studentName}>
        <input name="studentName" value={values.studentName} onChange={change} /></FormField>
      <FormField label="Roll Number" error={errors.rollNumber}>
        <input name="rollNumber" value={values.rollNumber} onChange={change} placeholder="CSE-101" /></FormField>
      <FormField label="Email" error={errors.email}>
        <input name="email" type="email" value={values.email} onChange={change} /></FormField>
      <FormField label="Department" error={errors.department}>
        <select name="department" value={values.department} onChange={change}>
          <option value="">-- Select department --</option>
          {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}</select></FormField>
      <FormField label="Gender" error={errors.gender}>
        <div className="row">{['Male', 'Female', 'Other'].map((g) => (
          <label key={g} style={{ fontWeight: 'normal' }}>
            <input type="radio" name="gender" value={g} style={{ width: 'auto' }}
              checked={values.gender === g} onChange={change} /> {g}</label>))}</div></FormField>
      <button type="submit">Register (controlled)</button>
    </form></section>);
}
