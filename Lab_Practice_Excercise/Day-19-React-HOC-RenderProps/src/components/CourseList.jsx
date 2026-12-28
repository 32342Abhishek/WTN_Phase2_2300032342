export default function CourseList({ courses }) {
  return (<section className="card"><h2>Course List</h2>
    <table><thead><tr><th>Course ID</th><th>Course</th><th>Credits</th></tr></thead>
    <tbody>{courses.map((c) => <tr key={c.courseId}><td>{c.courseId}</td>
      <td>{c.courseName}</td><td>{c.credits}</td></tr>)}</tbody></table></section>);
}
