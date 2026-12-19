import { label } from '../utils.js';

export default function Badge({ value }) {
  return <span className={`badge ${value}`}>{label(value)}</span>;
}
