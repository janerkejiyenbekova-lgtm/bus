import { Link } from 'react-router-dom';
import { Empty } from '../components/States';

export function NotFoundPage() {
  return (
    <Empty title="Sahifa topilmadi">
      <Link to="/">Bosh sahifaga qaytish</Link>
    </Empty>
  );
}
