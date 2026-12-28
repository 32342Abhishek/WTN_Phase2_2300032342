import { Component } from 'react';
export default class ClassLifecycle extends Component {
  constructor(props) { super(props); this.state = { count: 0, log: ['constructor()'] }; }
  addLog = (msg) => this.setState((s) => ({ log: [...s.log, msg] }));
  componentDidMount() { this.addLog('componentDidMount() - component mounted'); }
  componentDidUpdate(prevProps, prevState) {
    if (prevState.count !== this.state.count)
      this.addLog(`componentDidUpdate() - count ${prevState.count} -> ${this.state.count}`);
  }
  componentWillUnmount() { console.log('ClassLifecycle: componentWillUnmount()'); }
  render() { return (<section className="card"><h2>Class component lifecycle</h2>
    <p>Count: {this.state.count}</p>
    <button onClick={() => this.setState((s) => ({ count: s.count + 1 }))}>Update count</button>
    <ul className="log">{this.state.log.map((l, i) => <li key={i}>{l}</li>)}</ul>
    <p className="muted">Unmount this component (button in App) and check the browser console
      for componentWillUnmount().</p></section>); }
}
