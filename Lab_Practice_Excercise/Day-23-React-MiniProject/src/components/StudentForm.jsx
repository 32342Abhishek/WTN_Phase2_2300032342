import { useState } from 'react';
const EMPTY = { studentName: '', department: '', email: '', marks: '' };
export default function StudentForm({ initial, submitLabel, onSubmit, onCancel, saving }) {
  const [values, setValues] = useState(initial
    ? { studentName: initial.studentName ?? '', department: initial.department ?? '',
        email: initial.email ?? '', marks: initial.marks ?? '' } : EMPTY);
  const [errors, setErrors] = useState({});
  const change = (e) => setValues({ ...values, [e.target.name]: e.target.value });
  const submit = (e) => { e.preventDefault(); const errs = {};
    if (!values.studentName.trim()) errs.studentName = 'Student name is required.';
    if (!values.department.trim()) errs.department = 'Department is required.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) errs.email = 'Enter a valid email.';
    const marks = Number(values.marks);
    if (values.marks === '' || Number.isNaN(marks) || marks < 0 || marks > 100)
      errs.marks = 'Marks must be between 0 and 100.';
    setErrors(errs);
    if (Object.keys(errs).length === 0)
      onSubmit({ studentName: values.studentName.trim(), department: values.department.trim(),
        email: values.email.trim(), marks });
  };
  return (<form onSubmit={submit} noValidate>
    <label>Student Name</label>
    <input name="studentName" value={values.studentName} onChange={change} />
    {errors.studentName && <p className="error">{errors.studentName}</p>}
    <label>Department</label>
    <input name="department" value={values.department} onChange={change} placeholder="CSE" />
    {errors.department && <p className="error">{errors.department}</p>}
    <label>Email</label>
    <input name="email" type="email" value={values.email} onChange={change} />
    {errors.email && <p className="error">{errors.email}</p>}
    <label>Marks (0-100)</label>
    <input name="marks" type="number" min="0" max="100" value={values.marks} onChange={change} />
    {errors.marks && <p className="error">{errors.marks}</p>}
    <div className="row"><button type="submit" disabled={saving}>
      {saving ? 'Saving...' : submitLabel}</button>
      {onCancel && <button type="button" className="secondary" onClick={onCancel}>Cancel</button>}</div>
  </form>);
}
