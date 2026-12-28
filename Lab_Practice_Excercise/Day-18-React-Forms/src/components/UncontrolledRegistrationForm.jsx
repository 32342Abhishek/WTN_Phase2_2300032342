import { useRef, useState } from 'react';
import FormField from './FormField.jsx';
import { DEPARTMENTS, validateStudent } from './validation.js';
export default function UncontrolledRegistrationForm({ onSubmit }) {
  const formRef = useRef(null);
  const [errors, setErrors] = useState({});
  const submit = (e) => { e.preventDefault();
    const values = Object.fromEntries(new FormData(formRef.current).entries());
    const errs = validateStudent(values); setErrors(errs);
    if (Object.keys(errs).length === 0) { onSubmit({ ...values, source: 'Uncontrolled form' }); formRef.current.reset(); } };
  return (<section className="card"><h2>Student Registration - Uncontrolled components</h2>
    <p className="muted">Values live in the DOM and are read with FormData on submit; no state per keystroke.</p>
    <form ref={formRef} onSubmit={submit} noValidate>
      <FormField label="Student Name" error={errors.studentName}><input name="studentName" /></FormField>
      <FormField label="Roll Number" error={errors.rollNumber}><input name="rollNumber" placeholder="CSE-102" /></FormField>
      <FormField label="Email" error={errors.email}><input name="email" type="email" /></FormField>
      <FormField label="Department" error={errors.department}>
        <select name="department" defaultValue=""><option value="">-- Select department --</option>
          {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}</select></FormField>
      <FormField label="Gender" error={errors.gender}>
        <div className="row">{['Male', 'Female', 'Other'].map((g) => (
          <label key={g} style={{ fontWeight: 'normal' }}>
            <input type="radio" name="gender" value={g} style={{ width: 'auto' }} /> {g}</label>))}</div></FormField>
      <button type="submit">Register (uncontrolled)</button>
    </form></section>);
}
